import type { StoredRow } from "../transfer/plan";
import { planImport } from "../transfer/plan";
import type { BrowserStore } from "./browser-store";
import { openBrowserStore } from "./browser-store";
import type { Change } from "./edit";
import { Edit } from "./edit";
import { fromBase64, reducePhoto, toBase64 } from "./photo";
import type { Connection } from "./remote";
import { Remote, toListError } from "./remote";
import { withFreeNumbers } from "./numbers";
import type { Pending, Rows } from "./replica";
import { emptyRows, Replica } from "./replica";
import type { Collection, Row } from "./rows";
import { COLLECTIONS, newId } from "./rows";
import { buildSnapshot, comparerOf } from "./snapshot";
import type {
  ErrorCode,
  Hass,
  ImportedRow,
  ImportSummary,
  ItemDraft,
  ListInfo,
  OpenList,
  Place,
  ReminderDraft,
  Snapshot,
  Undo,
} from "./types";
import { ListError } from "./types";

/** Same as in the integration. */
const PROTOCOL = 1;
const MAX_BATCH = 200;

const FIRST_RETRY = 1_000;
const LAST_RETRY = 30_000;
/** Reloading the integration ends the subscriptions without a word. */
const CHECK_DELAY = 5 * 60_000;
/** About 1.2 MB, sometimes from a phone far from everything. */
const PHOTO_LIMIT = 120_000;
/** One for each place, and those that were just replaced. */
const MAX_KEPT_PHOTOS = 6;

interface State {
  space_id: string;
  instance_id: string;
  /** In microseconds. */
  server_time: number;
  /** How many times each collection changed. */
  changes: Partial<Record<Collection, number>>;
  can_read: boolean;
  can_write: boolean;
}

interface Info extends State {
  protocol: number;
}

export interface Tools {
  store: BrowserStore;
  /** Replaced in the tests, which have no canvas. */
  reduce: (image: Blob) => Promise<Uint8Array>;
}

export class SyncedList extends EventTarget implements OpenList {
  readonly #userId: string;
  readonly #remote: Remote;
  readonly #replica = new Replica();
  readonly #compare: (a: string, b: string) => number;
  readonly #photos = new Map<string, Blob>();

  #info: ListInfo;
  #snapshot: Snapshot | null = null;
  #isOnline = false;
  #lost: ErrorCode | null = null;
  #canWrite: boolean | null = null;
  #sentStatus = "";

  /** What the server said when the rows were read; null before. */
  #known: State | null = null;
  /** The last thing it said. */
  #latest: State | null = null;
  #cursors = new Map<Collection, number>();
  #clockOffset = 0;
  #lastGroup = 0;

  #isStarted = false;
  #unsubscribe: (() => void) | null = null;
  /** The start of the integration that answers to the subscription. */
  #subscribedTo: string | null = null;
  #isStale = true;
  #isRunning = false;
  #runsAgain = false;
  /** The connection came back since the last try. */
  #isBack = false;
  #run: Promise<void> = Promise.resolve();
  #failures = 0;
  #retry: ReturnType<typeof setTimeout> | undefined;
  #check: ReturnType<typeof setInterval> | undefined;

  constructor(
    hass: Hass,
    info: ListInfo,
    private readonly tools: Tools = {
      store: openBrowserStore(),
      reduce: reducePhoto,
    },
  ) {
    super();
    this.#info = info;
    this.#userId = hass.user.id;
    this.#compare = comparerOf(hass.language);
    this.#remote = new Remote(
      hass.connection as Connection,
      () => this.#onReady(),
      () => this.#onDrop(),
    );
  }

  get info(): ListInfo {
    return this.#info;
  }
  get snapshot(): Snapshot | null {
    return this.#snapshot;
  }
  get isOnline(): boolean {
    return this.#isOnline;
  }
  /** The gestures of the user, not the rows. */
  get pending(): number {
    return new Set(this.#replica.pending.map((change) => change.group)).size;
  }
  get lost(): ErrorCode | null {
    return this.#lost;
  }

  /** The name and the rights, as the list of lists says them. */
  setInfo(info: ListInfo): void {
    // The state of the open list is more recent, or will soon be.
    this.#info = { ...info, canWrite: this.#canWrite ?? info.canWrite };
    this.#emitStatus();
    // It is there again.
    if (this.#lost && this.#isStarted) this.#refresh();
  }

  // Life

  start(): Promise<void> {
    if (!this.#isStarted) {
      this.#isStarted = true;
      this.#remote.open();
      this.#check = setInterval(() => this.#refresh(), CHECK_DELAY);
      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", this.#onVisible);
      }
      this.#refresh();
    }
    return this.#run;
  }

  stop(): void {
    if (!this.#isStarted) return;
    this.#isStarted = false;
    clearTimeout(this.#retry);
    clearInterval(this.#check);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.#onVisible);
    }
    this.#endSubscription();
    this.#remote.close();
    this.#isOnline = false;
    this.#emitStatus();
  }

  #onVisible = (): void => {
    if (document.visibilityState === "visible") this.#refresh();
  };

  #onReady(): void {
    this.#failures = 0;
    this.#isBack = true;
    this.#refresh();
  }

  #onDrop(): void {
    this.#endSubscription();
    this.#isOnline = false;
    this.#emitStatus();
  }

  #endSubscription(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.#subscribedTo = null;
  }

  // Exchange with the server: one thing at a time

  #refresh(): void {
    this.#isStale = true;
    this.#exchange();
  }

  #exchange(): void {
    this.#runsAgain = true;
    if (this.#isRunning) return;
    this.#isRunning = true;
    this.#run = this.#exchangeAll();
  }

  async #exchangeAll(): Promise<void> {
    clearTimeout(this.#retry);
    while (this.#runsAgain) {
      this.#runsAgain = this.#isBack = false;
      try {
        if (this.#isStale && this.#isStarted) await this.#pull();
        await this.#push();
        this.#failures = 0;
        if (this.#isStarted) this.#isOnline = this.#remote.isUp;
        if (this.#isOutdated()) this.#isStale = this.#runsAgain = true;
      } catch (error) {
        this.#fail(toListError(error).code);
      }
      this.#emitStatus();
    }
    this.#isRunning = false;
  }

  #fail(code: ErrorCode): void {
    // What was read is perhaps no longer true.
    this.#isStale = true;
    this.#isOnline = false;
    // The failure is then the one of the previous connection.
    if (!this.#isStarted || !this.#remote.isUp || this.#isBack) return;
    if (code === "access_lost" && this.#failures === 0) {
      // `info` tells at once whether it is lost, or only the right to write.
      this.#failures++;
      this.#runsAgain = true;
      return;
    }
    const delay = Math.min(FIRST_RETRY * 2 ** this.#failures++, LAST_RETRY);
    clearTimeout(this.#retry);
    this.#retry = setTimeout(() => this.#exchange(), delay);
    this.#runsAgain = false;
  }

  #call<T>(
    command: string,
    payload: Record<string, unknown> = {},
    limit?: number,
  ): Promise<T> {
    const list_id = this.#info.id;
    return this.#remote.call<T>(command, { list_id, ...payload }, limit);
  }

  async #pull(): Promise<void> {
    this.#isStale = false;
    let info: Info;
    try {
      // First: nothing can then change without being noticed.
      if (!this.#unsubscribe) await this.#subscribe();
      info = await this.#call<Info>("info");
    } catch (error) {
      if (toListError(error).code !== "access_lost") throw error;
      this.#lose("access_lost");
      return;
    }
    if (info.protocol !== PROTOCOL) {
      // The page has to be loaded again. The changes stay in the browser.
      this.#setLost("unknown");
      this.#known = null;
      return;
    }
    if (this.#subscribedTo && this.#subscribedTo !== info.instance_id) {
      // The integration was loaded again: that subscription is silent for ever.
      this.#endSubscription();
      this.#isStale = this.#runsAgain = true;
      return;
    }
    this.#latest = info;
    if (!info.can_read) {
      this.#lose("access_lost");
      return;
    }
    this.#clockOffset = Math.round(info.server_time / 1000) - Date.now();
    this.#lost = null;

    const isSame =
      this.#known?.space_id === info.space_id &&
      this.#known.instance_id === info.instance_id;
    this.#canWrite = info.can_write;
    if (this.#info.canWrite !== info.can_write) {
      this.#info = { ...this.#info, canWrite: info.can_write };
    }
    if (isSame) await this.#fetchChanges(info);
    else await this.#fetchAll(info);
    this.#known = info;
    if (!info.can_write) this.#takeBackAll();
  }

  async #subscribe(): Promise<void> {
    this.#unsubscribe = await this.#remote.subscribe(
      "subscribe",
      { list_id: this.#info.id },
      (event) => {
        this.#latest = event as State;
        this.#subscribedTo = this.#latest.instance_id;
        if (this.#isOutdated()) this.#refresh();
      },
    );
    // Stopped, or the connection was lost, just after the answer.
    if (!this.#isStarted || !this.#remote.isUp) this.#endSubscription();
  }

  /** Whether the server said something else since the rows were read. */
  #isOutdated(): boolean {
    const [latest, known] = [this.#latest, this.#known];
    if (!latest || !this.#isStarted) return false;
    // Without access, only its return matters.
    if (!known) return latest.can_read && this.#lost === "access_lost";
    return (
      latest.can_read !== known.can_read ||
      latest.can_write !== known.can_write ||
      latest.instance_id !== known.instance_id ||
      latest.space_id !== known.space_id ||
      COLLECTIONS.some((name) => latest.changes[name] !== known.changes[name])
    );
  }

  async #fetchChanges(info: State): Promise<void> {
    let hasChanged = false;
    try {
      for (const collection of COLLECTIONS) {
        if (info.changes[collection] === this.#known?.changes[collection]) {
          continue;
        }
        const after = this.#cursors.get(collection) ?? null;
        const rows = await this.#fetch(collection, after);
        for (const [id, row] of Object.entries(rows)) {
          if (this.#replica.receive(collection, id, row)) hasChanged = true;
        }
      }
    } finally {
      // Also if the connection was lost in the middle.
      if (hasChanged) {
        this.#savePending();
        this.#showRows();
      }
    }
  }

  /** The file of the server can come from a backup: nothing known is certain. */
  async #fetchAll(info: State): Promise<void> {
    const isSameSpace = this.#known?.space_id === info.space_id;
    this.#cursors.clear();
    const all: Rows = emptyRows();
    for (const collection of COLLECTIONS) {
      // Empty; or not known yet by a server that was updated but not restarted.
      if (info.changes[collection] === undefined) continue;
      const rows = await this.#fetch(collection, null);
      const found = all[collection] as Map<string, Row>;
      for (const [id, row] of Object.entries(rows)) found.set(id, row);
    }
    // Changes made to other data make no sense here.
    if (this.#known && !isSameSpace) this.#replica.clear();
    this.#replica.reset(all);
    const { store } = this.tools;
    const kept = store.takePending(this.#userId, this.#info.id, info.space_id);
    for (const change of kept) {
      const group = this.#lastGroup + 1 + change.group;
      this.#replica.put({ ...change, group });
    }
    this.#lastGroup += 1 + Math.max(0, ...kept.map((change) => change.group));
    this.#known = info;
    this.#savePending();
    this.#showRows();
  }

  async #fetch(
    collection: Collection,
    after: number | null,
  ): Promise<Record<string, Row>> {
    const { rows, latest } = await this.#call<{
      rows: Record<string, Row>;
      latest: number | null;
    }>("fetch", { collection, after });
    if (latest !== null) this.#cursors.set(collection, latest);
    return rows;
  }

  async #push(): Promise<void> {
    while (this.#known && this.#canWrite && this.#replica.pending.length > 0) {
      this.#replica.fixFutureDates(this.#now());
      await this.#send(this.#replica.pending.slice(0, MAX_BATCH));
    }
  }

  async #send(changes: Pending[]): Promise<void> {
    let kept: (Row | null)[];
    try {
      ({ kept } = await this.#call<{ kept: (Row | null)[] }>("push", {
        records: changes.map(({ collection, id, data }) => ({
          collection,
          id,
          data,
        })),
      }));
    } catch (caught) {
      const error = toListError(caught);
      if (!["refused", "too_many", "invalid"].includes(error.code)) throw error;
      await this.#sendApart(changes, error);
      return;
    }
    changes.forEach((change, i) => {
      this.#replica.confirm(change, kept[i] ?? null);
    });
    this.#savePending();
    this.#emitStatus();
    // Somebody was faster: their version is shown.
    if (kept.some((row) => row !== null)) this.#showRows();
  }

  /** The server refuses everything for a single row: finds which gesture it is. */
  async #sendApart(changes: Pending[], error: ListError): Promise<void> {
    const groups = new Set(changes.map((change) => change.group));
    if (groups.size > 1) {
      for (const group of groups) {
        await this.#send(changes.filter((change) => change.group === group));
      }
      return;
    }
    // What follows was built on it: a long import is in several batches.
    const [group] = groups;
    this.#replica.drop(
      this.#replica.pending.filter((change) => change.group === group),
    );
    this.#savePending();
    this.#showRows();
    this.#emitStatus();
    this.#report(error);
  }

  // State

  #now(): number {
    return Date.now() + this.#clockOffset;
  }

  /** This user can no longer write: what was not sent never will be. */
  #takeBackAll(): void {
    const { pending } = this.#replica;
    if (pending.length === 0) return;
    this.#replica.drop(pending);
    this.#savePending();
    this.#showRows();
    this.#report(new ListError("refused"));
  }

  /** Nothing of this list may stay in the browser. */
  #lose(code: ErrorCode): void {
    this.#known = this.#latest = null;
    this.#replica.clear();
    this.#photos.clear();
    this.tools.store.forgetPending(this.#userId, this.#info.id);
    if (this.#snapshot) {
      this.#snapshot = null;
      this.dispatchEvent(new Event("change"));
    }
    this.#setLost(code);
  }

  #setLost(code: ErrorCode): void {
    this.#lost = code;
    this.#emitStatus();
  }

  /** Returns false if a page closed now would lose something. */
  #savePending(changes = this.#replica.pending): boolean {
    if (!this.#known) return false;
    return this.tools.store.savePending(
      this.#userId,
      this.#info.id,
      this.#known.space_id,
      changes,
    );
  }

  #showRows(): void {
    this.#snapshot = buildSnapshot(this.#replica, this.#compare);
    this.dispatchEvent(new Event("change"));
  }

  #emitStatus(): void {
    const { isOnline, pending, lost } = this;
    const status = JSON.stringify([isOnline, pending, lost, this.#info]);
    if (status === this.#sentStatus) return;
    this.#sentStatus = status;
    this.dispatchEvent(new Event("status"));
  }

  #report(error: ListError): void {
    this.dispatchEvent(new CustomEvent("error", { detail: error }));
  }

  // Changes

  #requireWrite(): void {
    if (this.#lost) throw new ListError(this.#lost);
    if (!this.#snapshot) throw new ListError("disconnected");
    if (!this.#canWrite) throw new ListError("refused");
  }

  #edit<T>(action: (edit: Edit) => T): { result: T; changes: Change[] } {
    this.#requireWrite();
    const edit = new Edit(
      this.#replica,
      this.#now(),
      this.tools.store.deviceId,
      ++this.#lastGroup,
    );
    const result = action(edit);
    if (edit.changes.length > 0) {
      this.#savePending();
      this.#showRows();
      this.#emitStatus();
      this.#exchange();
    }
    return { result, changes: edit.changes };
  }

  #editWithUndo(action: (edit: Edit) => void): Undo {
    const { changes } = this.#edit(action);
    let isDone = false;
    return () => {
      if (isDone) return;
      this.#edit((edit) => edit.revert(changes));
      isDone = true;
    };
  }

  savePerson(draft: {
    id?: string;
    name: string;
    colorKey: string | null;
  }): string {
    return this.#edit((edit) => edit.savePerson(draft)).result;
  }

  deletePerson(id: string): Undo {
    return this.#editWithUndo((edit) => edit.deletePerson(id));
  }

  saveSuitcase(draft: {
    id?: string;
    name: string;
    location: string | null;
  }): string {
    return this.#edit((edit) => edit.saveSuitcase(draft)).result;
  }

  deleteSuitcase(id: string): Undo {
    return this.#editWithUndo((edit) => edit.deleteSuitcase(id));
  }

  saveItem(draft: ItemDraft & { id?: string }): string {
    return this.#edit((edit) => edit.saveItem(draft)).result;
  }

  deleteItem(id: string): Undo {
    return this.#editWithUndo((edit) => edit.deleteItem(id));
  }

  pack(itemId: string, suitcaseId: string, quantity: number): Undo {
    return this.#editWithUndo((edit) =>
      edit.pack(itemId, suitcaseId, quantity),
    );
  }

  saveReminder(draft: ReminderDraft & { id?: string }): string {
    return this.#edit((edit) => edit.saveReminder(draft)).result;
  }

  setReminderDone(id: string, done: boolean): void {
    this.#edit((edit) => edit.setReminderDone(id, done));
  }

  deleteReminder(id: string): Undo {
    return this.#editWithUndo((edit) => edit.deleteReminder(id));
  }

  setDeparture(leavesAt: string | null): void {
    this.#edit((edit) => edit.setDeparture(leavesAt));
  }

  place(suitcaseId: string, place: Place, x: number, y: number): void {
    this.#edit((edit) => edit.place(suitcaseId, place, x, y));
  }

  unplace(suitcaseId: string): void {
    this.#edit((edit) => edit.unplace(suitcaseId));
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- an error must be a rejection
  async importRows(
    rows: readonly ImportedRow[],
    exportedAt: number,
    dryRun = false,
  ): Promise<ImportSummary> {
    this.#requireWrite();
    const plan = planImport(
      rows,
      exportedAt,
      // Rows of any kind, read by the names of their fields.
      (collection, id) =>
        this.#replica.get(collection, id) as unknown as StoredRow | undefined,
      this.#now(),
    );
    if (dryRun || plan.rows.length === 0) return plan.summary;

    const group = ++this.#lastGroup;
    const { deviceId } = this.tools.store;
    const changes = withFreeNumbers(plan.rows, this.#replica).map(
      ({ collection, id, data }): Pending => ({
        collection,
        id,
        data: { ...data, deviceId },
        group,
      }),
    );
    // First: half of a file must not disappear with the page.
    if (!this.#savePending([...this.#replica.pending, ...changes])) {
      this.#savePending();
      throw new ListError("too_many");
    }
    for (const change of changes) this.#replica.put(change);
    this.#showRows();
    this.#emitStatus();
    this.#exchange();
    return plan.summary;
  }

  // Photos

  async photo(id: string): Promise<Blob | null> {
    const kept = this.#photos.get(id);
    if (kept) {
      this.#keepPhoto(id, kept);
      return kept;
    }
    const { data } = await this.#call<{ data: string | null }>(
      "get_photo",
      { photo_id: id },
      PHOTO_LIMIT,
    );
    if (data === null) return null;
    const photo = new Blob([fromBase64(data)], { type: "image/jpeg" });
    if (this.#snapshot) this.#keepPhoto(id, photo);
    return photo;
  }

  /** The last ones used, because an image never changes. */
  #keepPhoto(id: string, photo: Blob): void {
    this.#photos.delete(id);
    this.#photos.set(id, photo);
    for (const oldest of this.#photos.keys()) {
      if (this.#photos.size <= MAX_KEPT_PHOTOS) break;
      this.#photos.delete(oldest);
    }
  }

  async setPhoto(
    place: Place,
    image: Blob,
    keepPlacements: boolean,
  ): Promise<void> {
    this.#requireWrite();
    const jpeg = await this.tools.reduce(image);
    const id = newId();
    // Before its row: the others would look for an image that is not there.
    await this.#call(
      "put_photo",
      { photo_id: id, data: toBase64(jpeg) },
      PHOTO_LIMIT,
    );
    this.#requireWrite();
    this.#keepPhoto(id, new Blob([jpeg.slice()], { type: "image/jpeg" }));
    this.#edit((edit) => edit.setPhoto(id, place, keepPlacements));
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- an error must be a rejection
  async deletePhoto(place: Place): Promise<void> {
    this.#edit((edit) => edit.deletePhoto(place));
  }
}
