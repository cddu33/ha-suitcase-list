// The integration, as its Python tests describe it: versions, limits, events and
// errors. Each page has its own connection. Home Assistant answers with errors that
// are plain objects, hence these exceptions:
/* eslint-disable @typescript-eslint/only-throw-error, @typescript-eslint/prefer-promise-reject-errors */
import type { Connection } from "../../src/data/remote";
import type { Pending } from "../../src/data/replica";
import type { Collection, Row } from "../../src/data/rows";
import { COLLECTIONS, isNewer, newId } from "../../src/data/rows";
import type { Hass } from "../../src/data/types";

type Message = Record<string, unknown> & { type: string };
type Listener = () => void;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LOCAL_TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/;
const PLACES = ["trunk", "roofBox", "car"];

const isUuid = (v: unknown) => typeof v === "string" && UUID.test(v);
const isInt = (v: unknown, low: number, high = 1e9) =>
  Number.isInteger(v) && (v as number) >= low && (v as number) <= high;
const isKey = (v: unknown) =>
  typeof v === "string" && v.length >= 1 && v.length <= 64;
const isFraction = (v: unknown) => typeof v === "number" && v >= 0 && v <= 1;
const isPlace = (v: unknown) => PLACES.includes(v as string);
const isTime = (v: unknown) => typeof v === "string" && LOCAL_TIME.test(v);
const orNull = (check: (v: unknown) => boolean) => (v: unknown) =>
  v === null || check(v);
const name =
  (max = 80, canBeEmpty = false) =>
  (v: unknown, isDeleted: boolean) => {
    if (typeof v !== "string") return false;
    if (isDeleted) return v === "";
    if (v === "") return canBeEmpty;
    return v.length <= max && v === v.trim();
  };

const FIELDS: Record<
  Collection,
  Record<string, (v: unknown, isDeleted: boolean) => boolean>
> = {
  persons: { name: name(40), colorKey: orNull(isKey) },
  suitcases: {
    name: name(),
    location: (v, isDeleted) => v === null || (!isDeleted && name()(v, false)),
  },
  items: {
    name: name(),
    nameIsCustom: (v) => typeof v === "boolean",
    ownerId: orNull(isUuid),
    catalogKey: orNull(isKey),
    categoryKey: isKey,
    plannedQuantity: (v) => isInt(v, 1),
    plannedSuitcaseId: orNull(isUuid),
  },
  itemSuitcases: { quantity: (v) => isInt(v, 1) },
  trunkPhotos: { place: isPlace },
  trunkPlacements: {
    number: (v) => isInt(v, 1),
    x: isFraction,
    y: isFraction,
    place: isPlace,
  },
  departures: {
    leavesAt: (v, isDeleted) => (isDeleted ? v === null : isTime(v)),
  },
  reminders: {
    label: name(120, true),
    scheduledAt: orNull(isTime),
    minutesBeforeDeparture: orNull((v) => isInt(v, 0, 43200)),
    isDone: (v) => typeof v === "boolean",
  },
  reminderItems: {},
  reminderUsers: {},
};

const STAMP = ["createdAt", "updatedAt", "deviceId", "deletedAt"];

function refuse(message: string): never {
  throw { code: "refused", message };
}

function checkRow(collection: Collection, id: string, row: Row): void {
  const parts = id.split("_");
  const count = ["itemSuitcases", "reminderItems", "reminderUsers"].includes(
    collection,
  )
    ? 2
    : 1;
  const isId =
    collection === "departures"
      ? id === "departure"
      : parts.length === count && parts.every(isUuid);
  if (!isId) refuse(`${collection}: invalid identifier`);
  const fields = FIELDS[collection];
  const values = { ...row } as Record<string, unknown>;
  const names = [...Object.keys(fields), ...STAMP].sort();
  if (Object.keys(values).sort().join() !== names.join()) {
    refuse(`${collection}: missing or unknown field`);
  }
  if (
    !isInt(row.updatedAt, 1, 253402300799999) ||
    !isInt(row.createdAt, 0, row.updatedAt) ||
    !(row.deletedAt === null || isInt(row.deletedAt, 0, row.updatedAt)) ||
    !isUuid(row.deviceId)
  ) {
    refuse(`${collection}: invalid version`);
  }
  for (const [field, check] of Object.entries(fields)) {
    if (!check(values[field], row.deletedAt !== null)) {
      refuse(`${collection}: invalid ${field}`);
    }
  }
  if (collection === "items" && !values.nameIsCustom && !values.catalogKey) {
    refuse("items: a name of the catalog needs its key");
  }
  if (
    collection === "reminders" &&
    (values.scheduledAt === null) === (values.minutesBeforeDeparture === null)
  ) {
    refuse("reminders: exactly one moment is needed");
  }
}

interface FakeList {
  id: string;
  name: string | null;
  isRestricted: boolean;
  editors: string[];
  viewers: string[];
  canRead: boolean;
  canWrite: boolean;
  spaceId: string;
  instanceId: string;
  changes: Partial<Record<Collection, number>>;
  rows: Record<Collection, Map<string, { at: number; data: Row }>>;
  photos: Map<string, string>;
  listeners: Set<Listener>;
}

export const FIRST = "default";

export class FakeServer {
  readonly lists = new Map<string, FakeList>();
  readonly listeners = new Set<Listener>();
  /** What the pages asked, in order. */
  readonly log: Message[] = [];
  isLoaded = true;
  protocol = 1;
  maxRows = 20_000;
  /** The clock of the server compared with the one of the pages. */
  advance = 0;
  #clock = 0;

  constructor() {
    this.addList(FIRST, null);
  }

  get first(): FakeList {
    return this.lists.get(FIRST)!;
  }

  addList(id: string, listName: string | null): FakeList {
    const list: FakeList = {
      id,
      name: listName,
      isRestricted: false,
      editors: [],
      viewers: [],
      canRead: true,
      canWrite: true,
      spaceId: newId(),
      instanceId: newId(),
      changes: {},
      rows: Object.fromEntries(
        COLLECTIONS.map((collection) => [collection, new Map()]),
      ) as unknown as FakeList["rows"],
      photos: new Map(),
      listeners: new Set(),
    };
    this.lists.set(id, list);
    return list;
  }

  now(): number {
    return Date.now() + this.advance;
  }

  notify(list = this.first): void {
    for (const listener of [...list.listeners, ...this.listeners]) listener();
  }

  /** Another start: the old subscriptions stay silent. */
  reload(list = this.first): void {
    list.instanceId = newId();
    list.listeners.clear();
    this.listeners.clear();
  }

  row<C extends Collection>(collection: C, id: string): Row<C> | undefined {
    return this.first.rows[collection].get(id)?.data as Row<C> | undefined;
  }

  sent(command: string): Message[] {
    return this.log.filter(({ type }) => type === `suitcase_list/${command}`);
  }

  state(list: FakeList) {
    return {
      space_id: list.spaceId,
      instance_id: list.instanceId,
      server_time: this.now() * 1000,
      changes: { ...list.changes },
      can_read: list.canRead && this.lists.has(list.id),
      can_write: list.canWrite,
    };
  }

  push(list: FakeList, records: Pick<Pending, "collection" | "id" | "data">[]) {
    if (records.length < 1 || records.length > 200) {
      throw { code: "invalid_format", message: "length" };
    }
    for (const { collection, id, data } of records) {
      checkRow(collection, id, data);
      if (data.updatedAt > this.now() + 600_000) refuse("date in the future");
    }
    const known = COLLECTIONS.reduce((n, c) => n + list.rows[c].size, 0);
    const added = records.filter((r) => !list.rows[r.collection].has(r.id));
    if (known + added.length > this.maxRows) refuse("too many rows");
    const at = (this.#clock = Math.max(this.now() * 1000, this.#clock + 1));
    const touched = new Set<Collection>();
    const kept = records.map(({ collection, id, data }) => {
      const old = list.rows[collection].get(id)?.data;
      if (old && !isNewer(data, old)) return structuredClone(old);
      list.rows[collection].set(id, { at, data: structuredClone(data) });
      touched.add(collection);
      if (collection === "trunkPhotos" && data.deletedAt !== null) {
        list.photos.delete(id);
      }
      return null;
    });
    for (const collection of touched) {
      list.changes[collection] = (list.changes[collection] ?? 0) + 1;
    }
    if (touched.size > 0) this.notify(list);
    return { kept };
  }
}

const denied = { code: "unauthorized", message: "No access" };

/** The connection of one page. */
export class FakeConnection implements Connection {
  connected = true;
  readonly #listeners = {
    ready: new Set<Listener>(),
    disconnected: new Set<Listener>(),
  };
  readonly #ends = new Set<Listener>();
  readonly #waiting = new Set<(error: unknown) => void>();
  /** Holds the answers, until the test lets them go. */
  gate: Promise<void> = Promise.resolve();
  /** The next command is received, but its answer is lost with the connection. */
  losesNextAnswer: string | null = null;

  constructor(readonly server: FakeServer) {}

  hass(userId = "user"): Hass {
    return {
      connection: this,
      user: { id: userId, is_admin: false },
      language: "fr",
      locale: {},
      config: { time_zone: "Europe/Paris" },
      dockedSidebar: "auto",
      localize: (key) => key,
    };
  }

  addEventListener(event: "ready" | "disconnected", listener: Listener): void {
    this.#listeners[event].add(listener);
  }

  removeEventListener(
    event: "ready" | "disconnected",
    listener: Listener,
  ): void {
    this.#listeners[event].delete(listener);
  }

  drop(): void {
    this.connected = false;
    for (const end of this.#ends) end();
    this.#ends.clear();
    for (const fail of this.#waiting) fail({ error: { code: 3 } });
    this.#waiting.clear();
    for (const listener of [...this.#listeners.disconnected]) listener();
  }

  restore(): void {
    this.connected = true;
    for (const listener of [...this.#listeners.ready]) listener();
  }

  sendMessagePromise(message: Message): Promise<unknown> {
    return new Promise((resolve, reject) => {
      if (!this.connected) return reject(3);
      this.#waiting.add(reject);
      void this.gate.then(() => {
        if (!this.connected) return;
        try {
          const answer = this.#answer(structuredClone(message));
          if (message.type === `suitcase_list/${this.losesNextAnswer}`) {
            this.losesNextAnswer = null;
            this.drop();
          }
          resolve(answer);
        } catch (error) {
          reject(error);
        }
        this.#waiting.delete(reject);
      });
    });
  }

  #answer(message: Message): unknown {
    const { server } = this;
    server.log.push(message);
    if (!server.isLoaded) throw { code: "not_loaded", message: "" };
    const command = message.type.replace("suitcase_list/", "");
    if (command === "create_list") {
      const listName = String(message.name).trim();
      if (listName === "") refuse("wrong name");
      const created = server.addList(newId(), listName);
      created.isRestricted = message.is_restricted === true;
      server.notify(created);
      return describe(created);
    }
    const list = server.lists.get(message.list_id as string);
    if (!list?.canRead) throw denied;
    const mustWrite = [
      "push",
      "put_photo",
      "rename_list",
      "reset_list",
      "delete_list",
    ];
    if (mustWrite.includes(command) && !list.canWrite) throw denied;
    switch (command) {
      case "info":
        return {
          version: "1",
          protocol: server.protocol,
          ...server.state(list),
        };
      case "fetch": {
        const after = (message.after as number | null) ?? -1;
        const found = [...list.rows[message.collection as Collection]].filter(
          ([, { at }]) => at > after,
        );
        return structuredClone({
          rows: Object.fromEntries(found.map(([id, { data }]) => [id, data])),
          latest:
            found.length > 0
              ? Math.max(...found.map(([, { at }]) => at))
              : null,
        });
      }
      case "push":
        return server.push(list, message.records as Pending[]);
      case "put_photo":
        list.photos.set(message.photo_id as string, message.data as string);
        return {};
      case "get_photo": {
        const id = message.photo_id as string;
        const isActive = list.rows.trunkPhotos.get(id)?.data.deletedAt === null;
        return { data: isActive ? (list.photos.get(id) ?? null) : null };
      }
      case "rename_list":
        list.name = message.name as string;
        server.notify(list);
        return {};
      case "reset_list":
        list.spaceId = newId();
        list.changes = {};
        for (const rows of Object.values(list.rows)) rows.clear();
        list.photos.clear();
        server.notify(list);
        return {};
      case "delete_list":
        if (server.lists.size === 1) refuse("last list");
        server.lists.delete(list.id);
        server.notify(list);
        return {};
      case "list_users":
        return { users: [{ id: "nina", name: "Nina", can_write: true }] };
      case "set_list_access":
        list.isRestricted = message.is_restricted as boolean;
        list.editors = message.editors as string[];
        list.viewers = message.viewers as string[];
        server.notify(list);
        return {};
      default:
        throw { code: "unknown_command", message: "" };
    }
  }

  async subscribeMessage(
    callback: (event: unknown) => void,
    message: Message,
  ): Promise<() => Promise<unknown>> {
    const { server } = this;
    if (!this.connected) throw 3;
    await this.gate;
    server.log.push(message);
    if (!server.isLoaded) throw { code: "not_loaded", message: "" };
    let listeners = server.listeners;
    let read = (): unknown => ({
      lists: [...server.lists.values()].filter((l) => l.canRead).map(describe),
      can_create: true,
    });
    if (message.type === "suitcase_list/subscribe") {
      const list = server.lists.get(message.list_id as string);
      if (!list?.canRead) throw denied;
      listeners = list.listeners;
      read = () => server.state(list);
    }
    const send = (): void => {
      const event = read();
      queueMicrotask(() => callback(event));
    };
    listeners.add(send);
    const end = (): void => void listeners.delete(send);
    this.#ends.add(end);
    // After the answer, as the real one.
    queueMicrotask(send);
    return () => {
      end();
      return this.connected
        ? Promise.resolve()
        : Promise.reject(new Error("closed"));
    };
  }
}

function describe(list: FakeList) {
  return {
    id: list.id,
    name: list.name,
    is_restricted: list.isRestricted,
    can_write: list.canWrite,
    can_manage: true,
    editors: list.editors,
    viewers: list.viewers,
  };
}

/** Same as the one of a browser. */
export class FakeStorage {
  readonly #values = new Map<string, string>();
  get length(): number {
    return this.#values.size;
  }
  key(index: number): string | null {
    return [...this.#values.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.#values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.#values.set(key, value);
  }
  removeItem(key: string): void {
    this.#values.delete(key);
  }
  /** The names of what waits to be sent. */
  get pending(): string[] {
    return [...this.#values.keys()].filter((key) => key.includes("pending"));
  }
}
