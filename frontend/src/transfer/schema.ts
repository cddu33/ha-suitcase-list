/** The same limits as custom_components/suitcase_list/schema.py: change both together. */

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const LOCAL_TIME = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/;
const MAX_COUNT = 1_000_000_000;
const MAX_MINUTES_BEFORE_DEPARTURE = 30 * 24 * 60;

export type Check = (value: unknown) => boolean;

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID.test(value);

const isInt = (value: unknown, low: number, high: number): boolean =>
  Number.isInteger(value) &&
  (value as number) >= low &&
  (value as number) <= high;

// What Python removes at both ends of a text, which is not what `trim` does.
const EDGE = String.raw`[\s\x1c-\x1f\x85]`;
const UNTRIMMED = new RegExp(`^${EDGE}|${EDGE}$`, "u");

const name =
  (max = 80, canBeEmpty = false): Check =>
  (value) =>
    typeof value === "string" &&
    (value === ""
      ? canBeEmpty
      : [...value].length <= max && !UNTRIMMED.test(value));

const optional =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);

const text: Check = (value) =>
  typeof value === "string" &&
  value !== "" &&
  [...value].length <= 64 &&
  !value.includes("\0");

const boolean: Check = (value) => typeof value === "boolean";
const reference = optional(isUuid);
const count =
  (low = 1, high = MAX_COUNT): Check =>
  (value) =>
    isInt(value, low, high);
const fraction: Check = (value) =>
  typeof value === "number" && value >= 0 && value <= 1;

export const isPlace: Check = (value) =>
  value === "trunk" || value === "roofBox" || value === "car";

export const isLocalTime: Check = (value) => {
  const match = typeof value === "string" ? LOCAL_TIME.exec(value) : null;
  if (!match) return false;
  const [year, month, day, hour, minute] = match.slice(1).map(Number) as [
    number,
    number,
    number,
    number,
    number,
  ];
  if (year < 1 || month < 1 || month > 12 || hour > 23 || minute > 59)
    return false;
  const date = new Date(0);
  date.setUTCFullYear(year, month, 0);
  return day >= 1 && day <= date.getUTCDate();
};

/** The rows that an exported file can bring. The photos are apart. */
export const FIELDS = {
  persons: { name: name(40), colorKey: optional(text) },
  suitcases: { name: name(), location: optional(name()) },
  items: {
    name: name(),
    nameIsCustom: boolean,
    ownerId: reference,
    catalogKey: optional(text),
    categoryKey: text,
    plannedQuantity: count(),
    plannedSuitcaseId: reference,
  },
  itemSuitcases: { quantity: count() },
  trunkPlacements: {
    number: count(),
    x: fraction,
    y: fraction,
    place: isPlace,
  },
  departures: { leavesAt: isLocalTime },
  reminders: {
    label: name(120, true),
    scheduledAt: optional(isLocalTime),
    minutesBeforeDeparture: optional(count(0, MAX_MINUTES_BEFORE_DEPARTURE)),
    isDone: boolean,
  },
  reminderItems: {},
} satisfies Record<string, Record<string, Check>>;

export type Collection = keyof typeof FIELDS;
export type Fields = Record<string, unknown>;

/** Whether Home Assistant would accept these fields. */
export function areValid(
  collection: Collection,
  id: string,
  fields: Fields,
): boolean {
  const parts = id.split("_");
  const size =
    collection === "itemSuitcases" || collection === "reminderItems" ? 2 : 1;
  const isId =
    collection === "departures"
      ? id === "departure"
      : parts.length === size && parts.every(isUuid);
  if (!isId) return false;
  const checks: Record<string, Check> = FIELDS[collection];
  if (!Object.entries(checks).every(([key, check]) => check(fields[key])))
    return false;
  if (collection === "items")
    return fields["nameIsCustom"] === true || fields["catalogKey"] !== null;
  if (collection === "reminders") {
    return (
      (fields["scheduledAt"] === null) !==
      (fields["minutesBeforeDeparture"] === null)
    );
  }
  return true;
}
