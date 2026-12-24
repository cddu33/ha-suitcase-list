// Contract between the data (src/data) and the screens (src/ui).
// Rows are exactly those of custom_components/suitcase_list/schema.py (camelCase, epoch ms).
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
}
export interface Reminder {
  id: string;
  label: string;
  scheduledAt: string | null;
  minutesBeforeDeparture: number | null;
  isDone: boolean;
  onlyIfMissing: boolean;
  items: Item[];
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
}
export interface ListInfo {
  id: string;
  name: string | null;
  isRestricted: boolean;
  canWrite: boolean;
  canManage: boolean;
}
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
}
export interface ReminderDraft {
  label: string;
  scheduledAt: string | null;
  minutesBeforeDeparture: number | null;
  onlyIfMissing: boolean;
  itemIds: string[];
}
/**
 * One open list. Extends EventTarget: event "change" after each new snapshot, "status" when isOnline / pending / lost changes.
 * Every write shows at once in `snapshot`, is queued, and is sent as soon as possible; the server's version wins if newer.
 */
export interface OpenList extends EventTarget {
  readonly info: ListInfo;
  readonly snapshot: Snapshot | null; // null until first load
  readonly isOnline: boolean;
  readonly pending: number;
  readonly lost: ErrorCode | null;
  start(): Promise<void>;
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
  saveReminder(draft: ReminderDraft & { id?: string }): string;
  setReminderDone(id: string, done: boolean): void;
  deleteReminder(id: string): Undo;
  setDeparture(leavesAt: string | null): void;
  place(suitcaseId: string, place: Place, x: number, y: number): void;
  unplace(suitcaseId: string): void;
  photo(id: string): Promise<Blob | null>;
  setPhoto(place: Place, image: Blob, keepPlacements: boolean): Promise<void>;
  deletePhoto(place: Place): Promise<void>;
}
export type Undo = () => void;
/** The lists of the user. Event "change". */
export interface Lists extends EventTarget {
  readonly all: ListInfo[] | null;
  readonly canCreate: boolean;
  start(): Promise<void>;
  stop(): void;
  open(id: string): OpenList;
  create(name: string, isRestricted: boolean): Promise<string>;
  rename(id: string, name: string): Promise<void>;
  remove(id: string): Promise<void>;
  users(id: string): Promise<any>;
  setAccess(
    id: string,
    isRestricted: boolean,
    editors: string[],
    viewers: string[],
  ): Promise<void>;
}
