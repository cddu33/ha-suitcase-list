// The rows as the server keeps them, with its limits (see schema.py).
import {
  isLocalTime,
  MAX_COUNT,
  MAX_MINUTES_BEFORE_DEPARTURE,
} from "../transfer/schema";
import type { Place, Stamp } from "./types";
import { ListError } from "./types";

export interface Fields {
  persons: { name: string; colorKey: string | null };
  suitcases: { name: string; location: string | null };
  items: {
    name: string;
    nameIsCustom: boolean;
    ownerId: string | null;
    catalogKey: string | null;
    categoryKey: string;
    plannedQuantity: number;
    plannedSuitcaseId: string | null;
  };
  itemSuitcases: { quantity: number };
  trunkPhotos: { place: Place };
  trunkPlacements: { number: number; x: number; y: number; place: Place };
  departures: { leavesAt: string | null };
  reminders: {
    label: string;
    scheduledAt: string | null;
    minutesBeforeDeparture: number | null;
    isDone: boolean;
  };
  reminderItems: object;
  /** Users of Home Assistant to remind; none: everybody. */
  reminderUsers: object;
}

export type Collection = keyof Fields;
export type Row<C extends Collection = Collection> = Fields[C] & Stamp;

export const COLLECTIONS = [
  "persons",
  "suitcases",
  "items",
  "itemSuitcases",
  "trunkPhotos",
  "trunkPlacements",
  "departures",
  "reminders",
  "reminderItems",
  "reminderUsers",
] as const satisfies readonly Collection[];

export function isCollection(name: unknown): name is Collection {
  return (COLLECTIONS as readonly unknown[]).includes(name);
}

export const PLACES: readonly Place[] = ["trunk", "roofBox", "car"];

/** The same row for everybody. */
export const DEPARTURE = "departure";

/** Which of two versions wins; the server compares in the same way. */
export function isNewer(a: Stamp, b: Stamp): boolean {
  return a.updatedAt === b.updatedAt
    ? a.deviceId > b.deviceId
    : a.updatedAt > b.updatedAt;
}

/** What a deleted row must no longer say: names, and which place it was in. */
const ERASED: { [C in Collection]: Partial<Fields[C]> } = {
  persons: { name: "" },
  suitcases: { name: "", location: null },
  items: { name: "" },
  itemSuitcases: {},
  trunkPhotos: { place: "trunk" },
  trunkPlacements: { place: "trunk" },
  departures: { leavesAt: null },
  reminders: { label: "" },
  reminderItems: {},
  reminderUsers: {},
};

export function erased<C extends Collection>(
  collection: C,
  row: Row<C>,
): Row<C> {
  return { ...row, ...ERASED[collection] };
}

export function linkId(first: string, second: string): string {
  return `${first}_${second}`;
}

export function partsOf(link: string): [string, string] {
  const [first = "", second = ""] = link.split("_");
  return [first, second];
}

// Identifiers

/** Home Assistant writes the identifiers of its users without dashes. */
export function uuidOfUser(userId: string): string {
  return userId.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

export function userOfUuid(uuid: string): string {
  return uuid.replaceAll("-", "");
}

/** `crypto.randomUUID` does not exist on the many pages opened with http. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(""))
    .join("-");
}

/** The version of its UUID says that a reminder only rings if items are missing. */
export function isOnlyIfMissing(reminderId: string): boolean {
  return reminderId[14] === "8";
}

export function newReminderId(onlyIfMissing: boolean): string {
  const id = newId();
  return onlyIfMissing ? `${id.slice(0, 14)}8${id.slice(15)}` : id;
}

// Values. Checked here because the server refuses a whole batch for one of them.

function check(isValid: boolean): void {
  if (!isValid) throw new ListError("invalid");
}

export function cleanText(
  text: string,
  { max = 80, canBeEmpty = false } = {},
): string {
  // eslint-disable-next-line no-control-regex -- the server trims these too
  const clean = text.replace(/[\u0000-\u001f\u007f-\u009f]+/g, " ").trim();
  // Like the server: an emoji counts once.
  check(Array.from(clean).length <= max && (canBeEmpty || clean !== ""));
  return clean;
}

/** A key of the catalog, a category or a color. */
export function cleanKey(key: string): string {
  check(key.length >= 1 && key.length <= 64 && !key.includes("\0"));
  return key;
}

export function cleanCount(count: number, min = 1): number {
  check(Number.isInteger(count) && count >= min && count <= MAX_COUNT);
  return count;
}

export function cleanMinutes(minutes: number): number {
  check(
    Number.isInteger(minutes) &&
      minutes >= 0 &&
      minutes <= MAX_MINUTES_BEFORE_DEPARTURE,
  );
  return minutes;
}

export function cleanLocalTime(time: string): string {
  // Some browsers add the seconds.
  const minutes = time.slice(0, 16);
  check(isLocalTime(minutes) && /^(:[\d.]+)?$/.test(time.slice(16)));
  return minutes;
}

export function cleanFraction(value: number): number {
  check(Number.isFinite(value));
  return Math.min(1, Math.max(0, value));
}
