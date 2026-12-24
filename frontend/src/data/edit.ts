import { lowestFree } from "./numbers";
import type { Replica } from "./replica";
import type { Collection, Fields, Row } from "./rows";
import {
  cleanCount,
  cleanFraction,
  cleanKey,
  cleanLocalTime,
  cleanMinutes,
  cleanText,
  DEPARTURE,
  erased,
  isOnlyIfMissing,
  linkId,
  newId,
  newReminderId,
  uuidOfUser,
  partsOf,
} from "./rows";
import type { ItemDraft, Place, ReminderDraft } from "./types";
import { ListError } from "./types";

export interface Change {
  collection: Collection;
  id: string;
  before: Row | undefined;
  after: Row;
}

/**
 * One gesture of the user, written as rows. Each method checks everything before
 * its first row: it does all or nothing.
 */
export class Edit {
  readonly changes: Change[] = [];

  constructor(
    private readonly replica: Replica,
    /** The time of the server. */
    private readonly now: number,
    private readonly deviceId: string,
    private readonly group: number,
  ) {}

  // Rows

  private write<C extends Collection>(
    collection: C,
    id: string,
    fields: Fields[C],
    isDeleted = false,
  ): void {
    const before = this.replica.get(collection, id);
    // Always after the known version, even if a clock went back.
    const version = Math.max(this.now, (before?.updatedAt ?? 0) + 1);
    const after: Row<C> = {
      ...fields,
      createdAt: before?.createdAt ?? version,
      updatedAt: version,
      deviceId: this.deviceId,
      deletedAt: isDeleted ? version : null,
    };
    this.replica.put({ collection, id, data: after, group: this.group });
    this.changes.push({ collection, id, before, after });
  }

  private save<C extends Collection>(
    collection: C,
    id: string,
    fields: Fields[C],
  ): void {
    const known = this.replica.getActive(collection, id);
    if (!known || !hasFields(known, fields)) this.write(collection, id, fields);
  }

  private patch<C extends Collection>(
    collection: C,
    id: string,
    fields: Partial<Fields[C]>,
  ): void {
    const known = this.replica.getActive(collection, id);
    if (known) this.save(collection, id, { ...known, ...fields });
  }

  private remove(collection: Collection, id: string): void {
    const known = this.replica.getActive(collection, id);
    if (known) this.write(collection, id, erased(collection, known), true);
  }

  private removeLinks(
    collection: "itemSuitcases" | "reminderItems" | "reminderUsers",
    side: 0 | 1,
    id: string,
  ): void {
    for (const link of this.replica.active(collection).keys()) {
      if (partsOf(link)[side] === id) this.remove(collection, link);
    }
  }

  /** Makes the links of a reminder exactly these. */
  private setLinks(
    collection: "reminderItems" | "reminderUsers",
    id: string,
    others: Set<string>,
  ): void {
    for (const link of this.replica.active(collection).keys()) {
      const [owner, other] = partsOf(link);
      if (owner === id && !others.has(other)) this.remove(collection, link);
    }
    for (const other of others) this.save(collection, linkId(id, other), {});
  }

  private require<C extends Collection>(collection: C, id: string): Row<C> {
    const row = this.replica.getActive(collection, id);
    if (!row) throw new ListError("refused");
    return row;
  }

  /** The reference, or null if somebody deleted it while the user was typing. */
  private known(
    collection: "persons" | "suitcases",
    id: string | null,
  ): string | null {
    return this.replica.getActive(collection, id) ? id : null;
  }

  // Persons and suitcases

  savePerson(draft: {
    id?: string;
    name: string;
    colorKey: string | null;
  }): string {
    const fields = {
      name: cleanText(draft.name, { max: 40 }),
      colorKey: draft.colorKey ? cleanKey(draft.colorKey) : null,
    };
    if (draft.id !== undefined) this.require("persons", draft.id);
    const id = draft.id ?? newId();
    this.save("persons", id, fields);
    return id;
  }

  deletePerson(id: string): void {
    for (const [itemId, item] of this.replica.active("items")) {
      if (item.ownerId === id) this.patch("items", itemId, { ownerId: null });
    }
    this.remove("persons", id);
  }

  saveSuitcase(draft: {
    id?: string;
    name: string;
    location: string | null;
  }): string {
    const fields = {
      name: cleanText(draft.name),
      location: cleanText(draft.location ?? "", { canBeEmpty: true }) || null,
    };
    if (draft.id !== undefined) this.require("suitcases", draft.id);
    const id = draft.id ?? newId();
    this.save("suitcases", id, fields);
    return id;
  }

  deleteSuitcase(id: string): void {
    this.removeLinks("itemSuitcases", 1, id);
    for (const [itemId, item] of this.replica.active("items")) {
      if (item.plannedSuitcaseId === id) {
        this.patch("items", itemId, { plannedSuitcaseId: null });
      }
    }
    this.remove("trunkPlacements", id);
    this.remove("suitcases", id);
  }

  // Items

  saveItem(draft: ItemDraft & { id?: string }): string {
    const catalogKey = draft.catalogKey ? cleanKey(draft.catalogKey) : null;
    if (!draft.nameIsCustom && catalogKey === null) {
      throw new ListError("invalid");
    }
    const wasLoose =
      draft.id !== undefined && this.known("suitcases", draft.id) !== null;
    const isLoose = draft.isLoose ?? wasLoose;
    const fields = {
      name: cleanText(draft.name),
      nameIsCustom: draft.nameIsCustom,
      ownerId: this.known("persons", draft.ownerId),
      catalogKey,
      categoryKey: cleanKey(draft.categoryKey),
      plannedQuantity: cleanCount(draft.plannedQuantity),
      plannedSuitcaseId: isLoose
        ? null
        : this.known("suitcases", draft.plannedSuitcaseId),
    };
    if (draft.id !== undefined) this.require("items", draft.id);
    const id = draft.id ?? newId();
    if (isLoose) {
      this.save("suitcases", id, { name: fields.name, location: null });
      if (!wasLoose) this.unpackInto(id);
    } else if (wasLoose) {
      this.remove("itemSuitcases", linkId(id, id));
      this.remove("trunkPlacements", id);
      this.remove("suitcases", id);
    }
    this.save("items", id, fields);
    return id;
  }

  /** What was in the suitcases is still taken, but on its own. */
  private unpackInto(id: string): void {
    let quantity = 0;
    for (const [link, row] of this.replica.active("itemSuitcases")) {
      const [itemId, suitcaseId] = partsOf(link);
      if (itemId !== id) continue;
      if (this.known("suitcases", suitcaseId)) quantity += row.quantity;
      this.remove("itemSuitcases", link);
    }
    if (quantity > 0) this.save("itemSuitcases", linkId(id, id), { quantity });
  }

  deleteItem(id: string): void {
    this.removeLinks("itemSuitcases", 0, id);
    this.removeLinks("reminderItems", 1, id);
    if (this.replica.getActive("items", id)) {
      // Of a loose item.
      this.remove("trunkPlacements", id);
      this.remove("suitcases", id);
    }
    this.remove("items", id);
  }

  pack(itemId: string, suitcaseId: string, quantity: number): void {
    const link = linkId(itemId, suitcaseId);
    if (cleanCount(quantity, 0) === 0) {
      this.remove("itemSuitcases", link);
      return;
    }
    this.require("items", itemId);
    this.require("suitcases", suitcaseId);
    this.save("itemSuitcases", link, { quantity });
  }

  // Reminders

  saveReminder(draft: ReminderDraft & { id?: string }): string {
    const { scheduledAt, minutesBeforeDeparture, onlyIfMissing } = draft;
    if ((scheduledAt === null) === (minutesBeforeDeparture === null)) {
      throw new ListError("invalid");
    }
    const itemIds = new Set(
      draft.itemIds.filter((id) => this.replica.getActive("items", id)),
    );
    const moment = {
      scheduledAt: scheduledAt === null ? null : cleanLocalTime(scheduledAt),
      minutesBeforeDeparture:
        minutesBeforeDeparture === null
          ? null
          : cleanMinutes(minutesBeforeDeparture),
    };
    const label = cleanText(draft.label, {
      max: 120,
      // Something else then says what it is about.
      canBeEmpty: onlyIfMissing || draft.itemIds.length > 0,
    });
    const known =
      draft.id === undefined ? undefined : this.require("reminders", draft.id);
    // Another moment: it has to ring again.
    const isDone = known !== undefined && known.isDone && has(known, moment);

    let id = draft.id;
    if (id === undefined || isOnlyIfMissing(id) !== onlyIfMissing) {
      if (id !== undefined) this.deleteReminder(id);
      id = newReminderId(onlyIfMissing);
    }
    this.save("reminders", id, { label, ...moment, isDone });
    this.setLinks("reminderItems", id, itemIds);
    this.setLinks("reminderUsers", id, new Set(draft.userIds.map(uuidOfUser)));
    return id;
  }

  setReminderDone(id: string, isDone: boolean): void {
    this.require("reminders", id);
    this.patch("reminders", id, { isDone });
  }

  deleteReminder(id: string): void {
    this.removeLinks("reminderItems", 0, id);
    this.removeLinks("reminderUsers", 0, id);
    this.remove("reminders", id);
  }

  setDeparture(leavesAt: string | null): void {
    if (leavesAt === null) {
      this.remove("departures", DEPARTURE);
    } else {
      this.save("departures", DEPARTURE, {
        leavesAt: cleanLocalTime(leavesAt),
      });
    }
  }

  // Car

  place(suitcaseId: string, place: Place, x: number, y: number): void {
    const position = { x: cleanFraction(x), y: cleanFraction(y) };
    this.require("suitcases", suitcaseId);
    const known = this.replica.getActive("trunkPlacements", suitcaseId);
    const number =
      known?.place === place
        ? known.number
        : this.freeNumber(place, suitcaseId);
    this.save("trunkPlacements", suitcaseId, { number, ...position, place });
  }

  private usedNumbers(place: Place, except: string): Set<number> {
    const used = new Set<number>();
    for (const [id, row] of this.replica.active("trunkPlacements")) {
      // The suitcase can have been deleted by another device.
      if (id !== except && row.place === place && this.known("suitcases", id)) {
        used.add(row.number);
      }
    }
    return used;
  }

  private freeNumber(place: Place, suitcaseId: string): number {
    return lowestFree(this.usedNumbers(place, suitcaseId));
  }

  unplace(suitcaseId: string): void {
    this.remove("trunkPlacements", suitcaseId);
  }

  /** Its image must already be on the server. */
  setPhoto(id: string, place: Place, keepPlacements: boolean): void {
    this.deletePhoto(place);
    if (!keepPlacements) {
      for (const [suitcaseId, row] of this.replica.active("trunkPlacements")) {
        if (row.place === place) this.unplace(suitcaseId);
      }
    }
    this.save("trunkPhotos", id, { place });
  }

  /** All those of the place: otherwise an older one would come back. */
  deletePhoto(place: Place): void {
    for (const [id, row] of this.replica.active("trunkPhotos")) {
      if (row.place === place) this.remove("trunkPhotos", id);
    }
  }

  // Undo

  /** Puts back what these changes replaced, but not what changed since. */
  revert(changes: readonly Change[]): void {
    // What the others refer to comes first, and the links last.
    const ordered = [...changes].sort(
      (a, b) => rankOf(a.collection) - rankOf(b.collection),
    );
    for (const change of ordered) this.revertRow(change);
  }

  private revertRow({ collection, id, before, after }: Change): void {
    const current = this.replica.get(collection, id);
    if (!current) return;
    if (after.deletedAt !== null) {
      if (current.deletedAt !== null && before)
        this.restore(collection, id, before);
    } else if (before?.deletedAt !== null) {
      // It did not exist before (or was deleted).
      if (current.deletedAt === null && hasFields(current, fieldsOf(after))) {
        this.remove(collection, id);
      }
    } else if (current.deletedAt === null) {
      const fields: Record<string, unknown> = {};
      const [old, mine, now] = [before, after, current].map(
        (row) => fieldsOf(row) as Record<string, unknown>,
      ) as [Record<string, unknown>, Record<string, unknown>, typeof fields];
      for (const name of Object.keys(old)) {
        if (old[name] !== mine[name] && now[name] === mine[name]) {
          fields[name] = old[name];
        }
      }
      this.restore(collection, id, { ...current, ...fields });
    }
  }

  private restore(collection: Collection, id: string, row: Row): void {
    switch (collection) {
      case "items": {
        const fields = fieldsOf(row as Row<"items">);
        this.save(collection, id, {
          ...fields,
          ownerId: this.known("persons", fields.ownerId),
          plannedSuitcaseId: this.known("suitcases", fields.plannedSuitcaseId),
        });
        return;
      }
      case "itemSuitcases": {
        const [itemId, suitcaseId] = partsOf(id);
        if (!this.replica.getActive("items", itemId)) return;
        if (!this.known("suitcases", suitcaseId)) return;
        break;
      }
      case "reminderItems": {
        const [reminderId, itemId] = partsOf(id);
        if (!this.replica.getActive("reminders", reminderId)) return;
        if (!this.replica.getActive("items", itemId)) return;
        break;
      }
      case "reminderUsers":
        if (!this.replica.getActive("reminders", partsOf(id)[0])) return;
        break;
      case "trunkPlacements": {
        if (!this.known("suitcases", id)) return;
        const fields = fieldsOf(row as Row<"trunkPlacements">);
        // Somebody may have taken the number in the meantime.
        const isTaken = this.usedNumbers(fields.place, id).has(fields.number);
        const number = isTaken
          ? this.freeNumber(fields.place, id)
          : fields.number;
        this.save(collection, id, { ...fields, number });
        return;
      }
    }
    this.save(collection, id, fieldsOf(row));
  }
}

function rankOf(collection: Collection): number {
  switch (collection) {
    case "persons":
    case "suitcases":
      return 0;
    case "itemSuitcases":
    case "reminderItems":
    case "reminderUsers":
    case "trunkPlacements":
      return 2;
    default:
      return 1;
  }
}

function fieldsOf<C extends Collection>(row: Row<C>): Fields[C] {
  const { createdAt, updatedAt, deviceId, deletedAt, ...fields } = row;
  void [createdAt, updatedAt, deviceId, deletedAt];
  return fields as unknown as Fields[C];
}

function has(row: object, fields: object): boolean {
  return Object.entries(fields).every(
    ([name, value]) => (row as Record<string, unknown>)[name] === value,
  );
}

/** Whether a row already says this. */
function hasFields<C extends Collection>(
  row: Row<C>,
  fields: Fields[C],
): boolean {
  return has(row, fieldsOf(fields as Row<C>));
}
