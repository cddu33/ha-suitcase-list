// Contract between the data (src/data) and the screens (src/ui).
// Rows are exactly those of custom_components/suitcase_list/schema.py (camelCase, epoch ms).
import type { Collection } from "./rows";

export type Place = "trunk" | "roofBox" | "car";
export interface Stamp {
  createdAt: number;
  updatedAt: number;
  deviceId: string;
  deletedAt: number | null;
}
export interface Person {
  id: string;
  name: string;
  colorKey: string | null;
}
export interface Suitcase {
  id: string;
  name: string;
  location: string | null;
}
export interface Item {
  id: string;
  name: string;
  nameIsCustom: boolean;
  catalogKey: string | null;
  categoryKey: string;
  owner: Person | null;
  plannedQuantity: number;
  plannedSuitcase: Suitcase | null;
  packed: { suitcase: Suitcase; quantity: number }[]; // without deleted suitcases
  packedQuantity: number;
  remaining: number; // never below 0
  /**
   * Goes in the car on its own, such as a stroller. It is then also a suitcase
   * with the same id: `pack(id, id, n)` loads it, `place(id, ...)` numbers it.
   */
  isLoose?: boolean;
}
export interface Reminder {
  id: string;
  label: string;
  scheduledAt: string | null;
  minutesBeforeDeparture: number | null;
  isDone: boolean;
  onlyIfMissing: boolean;
  items: Item[];
  /** Users of Home Assistant to remind; empty: everybody. */
  userIds: string[];
}
export interface Placement {
  suitcase: Suitcase;
  number: number;
  x: number;
  y: number;
  place: Place;
}
/** Immutable; a new object after each change. Sorted for display in the user's language. */
export interface Snapshot {
  persons: Person[];
  suitcases: Suitcase[];
  items: Item[];
  reminders: Reminder[];
  placements: Placement[];
  photos: Partial<Record<Place, { id: string }>>;
  departure: string | null;
  /** The loose items as suitcases, to place them; `suitcases` is without them. */
  loose?: Suitcase[];
}
export interface ListInfo {
  id: string;
  name: string | null;
  isRestricted: boolean;
  canWrite: boolean;
  canManage: boolean;
}
/**
 * disconnected: no answer, try later. refused: not allowed, or somebody deleted it.
 * access_lost: this user cannot open the list any more, or it was deleted.
 * too_many: a limit of the server is reached. invalid: a wrong value or image.
 */
export type ErrorCode =
  | "disconnected"
  | "refused"
  | "access_lost"
  | "too_many"
  | "invalid"
  | "unknown";
export class ListError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}
/* eslint-disable @typescript-eslint/no-explicit-any -- objects of Home Assistant, which has no public types */
/** Only what is used of the `hass` object. */
export interface Hass {
  connection: any;
  user: { id: string; is_admin: boolean };
  language: string;
  locale: any;
  config: { time_zone: string };
  dockedSidebar: string;
  /** The entities. The page only reads the persons. */
  states?: Record<
    string,
    {
      attributes: {
        friendly_name?: string;
        entity_picture?: string;
        user_id?: string;
      };
    }
  >;
  localize: (key: string, args?: any) => string;
}
export interface ItemDraft {
  name: string;
  nameIsCustom: boolean;
  catalogKey: string | null;
  categoryKey: string;
  ownerId: string | null;
  plannedQuantity: number;
  plannedSuitcaseId: string | null;
  /** Missing: as it was, or false for a new item. */
  isLoose?: boolean;
}
export interface ReminderDraft {
  label: string;
  scheduledAt: string | null;
  minutesBeforeDeparture: number | null;
  onlyIfMissing: boolean;
  itemIds: string[];
  /** As in `Reminder`. */
  userIds: string[];
}
/**
 * One open list. Extends EventTarget: event "change" after each new snapshot, "status" when isOnline / pending / lost changes.
 * Every write shows at once in `snapshot`, is queued, and is sent as soon as possible; the server's version wins if newer.
 *
 * Event "error", a CustomEvent<ListError>: the server refused changes, which were taken back.
 * The writes throw a ListError if the value is wrong, or if nothing can be written now.
 */
export interface OpenList extends EventTarget {
  readonly info: ListInfo;
  readonly snapshot: Snapshot | null; // null until first load
  readonly isOnline: boolean;
  readonly pending: number;
  readonly lost: ErrorCode | null;
  /** Ends after the first try, even without an answer; it never fails: look at `snapshot` and `lost`. */
  start(): Promise<void>;
  /** The changes already made are still sent. The same list can start again. */
  stop(): void;
  savePerson(draft: {
    id?: string;
    name: string;
    colorKey: string | null;
  }): string;
  deletePerson(id: string): Undo;
  saveSuitcase(draft: {
    id?: string;
    name: string;
    location: string | null;
  }): string;
  deleteSuitcase(id: string): Undo;
  saveItem(draft: ItemDraft & { id?: string }): string;
  deleteItem(id: string): Undo;
  /** Absolute quantity of an item in a suitcase; 0 takes it out. */
  pack(itemId: string, suitcaseId: string, quantity: number): Undo;
  /** Returns another id than the one given if `onlyIfMissing` changed: the id says it. */
  saveReminder(draft: ReminderDraft & { id?: string }): string;
  setReminderDone(id: string, done: boolean): void;
  deleteReminder(id: string): Undo;
  setDeparture(leavesAt: string | null): void;
  place(suitcaseId: string, place: Place, x: number, y: number): void;
  unplace(suitcaseId: string): void;
  /**
   * Writes the rows of an exported file, all or none, as if they had been changed at
   * that date (milliseconds): what changed here since then stays. See `planImport`.
   * With `dryRun`, only tells what would change. Fails with "too_many", without
   * writing anything, if the file is too large to wait in this browser.
   */
  importRows(
    rows: readonly ImportedRow[],
    exportedAt: number,
    dryRun?: boolean,
  ): Promise<ImportSummary>;
  /** Null if the server does not have it. Fails without connection. */
  photo(id: string): Promise<Blob | null>;
  /** Reduces the image, sends it, then shows it. Fails without connection. */
  setPhoto(place: Place, image: Blob, keepPlacements: boolean): Promise<void>;
  deletePhoto(place: Place): Promise<void>;
}
/** A row of a file, as in schema.py but without its version. Already checked. */
export interface ImportedRow {
  /** The photos go through `setPhoto`; a file does not know the users. */
  collection: Exclude<Collection, "trunkPhotos" | "reminderUsers">;
  id: string;
  fields: Record<string, unknown>;
}
export interface ImportSummary {
  /** Rows that are not here yet, or that were deleted here. */
  added: number;
  /** Rows that become as in the file. */
  changed: number;
  /** Of `added`: suitcases, items, persons and reminders, which the user knows. */
  newThings: number;
}
/** Puts back what changed, except what somebody changed since. Throws like the other writes. */
export type Undo = () => void;
/** Who can be chosen in `setAccess`, and who is now. Administrators and the owner always have access. */
export interface ListUsers {
  /** `canWrite`: false if the options only let this user read, even as an editor. */
  users: { id: string; name: string; canWrite: boolean }[];
  editors: string[];
  viewers: string[];
}
/** The lists of the user. Event "change". */
export interface Lists extends EventTarget {
  readonly all: ListInfo[] | null;
  readonly canCreate: boolean;
  start(): Promise<void>;
  stop(): void;
  open(id: string): OpenList;
  create(name: string, isRestricted: boolean): Promise<string>;
  rename(id: string, name: string): Promise<void>;
  /** Empties the list for everybody; its name and its access stay. */
  reset(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  /** Only for who can manage the list. */
  users(id: string): Promise<ListUsers>;
  setAccess(
    id: string,
    isRestricted: boolean,
    editors: string[],
    viewers: string[],
  ): Promise<void>;
}
