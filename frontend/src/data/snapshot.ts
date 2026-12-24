import type { Replica } from "./replica";
import {
  DEPARTURE,
  isOnlyIfMissing,
  partsOf,
  userOfUuid,
  PLACES,
} from "./rows";
import type {
  Item,
  Person,
  Placement,
  Reminder,
  Snapshot,
  Suitcase,
} from "./types";

type Compare = (a: string, b: string) => number;

/** Numbers in the order of numbers, and no difference for accents and capitals. */
export function comparerOf(language: string): Compare {
  const options = { numeric: true, sensitivity: "base" } as const;
  try {
    return new Intl.Collator(language, options).compare;
  } catch {
    // Not a code that this browser accepts.
    return new Intl.Collator(undefined, options).compare;
  }
}

/** The same order on every device for two equal names. */
function byName(compare: Compare) {
  return (a: { id: string; name: string }, b: { id: string; name: string }) =>
    compare(a.name, b.name) || (a.id < b.id ? -1 : 1);
}

/** What a list contains, without what was deleted, even by another device. */
export function buildSnapshot(replica: Replica, compare: Compare): Snapshot {
  const persons = new Map<string, Person>();
  for (const [id, { name, colorKey }] of replica.active("persons")) {
    persons.set(id, { id, name, colorKey });
  }

  const itemRows = replica.active("items");
  const suitcases: Suitcase[] = [];
  const loose: Suitcase[] = [];
  const places = new Map<string, Suitcase>();
  for (const [id, { name, location }] of replica.active("suitcases")) {
    const isLoose = itemRows.has(id);
    // The item of a loose one was deleted by another device.
    if (!isLoose && replica.get("items", id)) continue;
    const suitcase = { id, name, location };
    places.set(id, suitcase);
    (isLoose ? loose : suitcases).push(suitcase);
  }

  const packed = new Map<string, Item["packed"]>();
  for (const [link, { quantity }] of replica.active("itemSuitcases")) {
    const [itemId, suitcaseId] = partsOf(link);
    const suitcase = places.get(suitcaseId);
    if (!suitcase) continue;
    const found = packed.get(itemId) ?? [];
    found.push({ suitcase, quantity });
    packed.set(itemId, found);
  }

  const order = byName(compare);
  const items = [...itemRows].map(([id, row]): Item => {
    const contents = (packed.get(id) ?? []).sort((a, b) =>
      order(a.suitcase, b.suitcase),
    );
    const packedQuantity = contents.reduce((sum, one) => sum + one.quantity, 0);
    return {
      id,
      name: row.name,
      nameIsCustom: row.nameIsCustom,
      catalogKey: row.catalogKey,
      categoryKey: row.categoryKey,
      owner: persons.get(row.ownerId ?? "") ?? null,
      plannedQuantity: row.plannedQuantity,
      plannedSuitcase: places.get(row.plannedSuitcaseId ?? "") ?? null,
      packed: contents,
      packedQuantity,
      remaining: Math.max(0, row.plannedQuantity - packedQuantity),
      isLoose: places.has(id),
    };
  });
  items.sort(order);

  const departure =
    replica.getActive("departures", DEPARTURE)?.leavesAt ?? null;
  return {
    persons: [...persons.values()].sort(order),
    suitcases: suitcases.sort(order),
    loose: loose.sort(order),
    items,
    reminders: remindersOf(replica, items, departure, compare),
    placements: placementsOf(replica, places),
    photos: photosOf(replica),
    departure,
  };
}

function remindersOf(
  replica: Replica,
  items: Item[],
  departure: string | null,
  compare: Compare,
): Reminder[] {
  const linked = linksOf(replica, "reminderItems");
  const users = linksOf(replica, "reminderUsers");
  const reminders = [...replica.active("reminders")].map(
    ([id, row]): Reminder => ({
      id,
      label: row.label,
      scheduledAt: row.scheduledAt,
      minutesBeforeDeparture: row.minutesBeforeDeparture,
      isDone: row.isDone,
      onlyIfMissing: isOnlyIfMissing(id),
      items: items.filter((item) => linked.get(id)?.has(item.id)),
      userIds: [...(users.get(id) ?? [])].map(userOfUuid),
    }),
  );
  // The order in which they ring; without departure, the earliest ones first too.
  const times = new Map(
    reminders.map((reminder) => [reminder.id, timeOf(reminder, departure)]),
  );
  return reminders.sort(
    (a, b) =>
      times.get(a.id)! - times.get(b.id)! ||
      compare(a.label, b.label) ||
      (a.id < b.id ? -1 : 1),
  );
}

/** Only to sort: ignores the changes of the clocks. */
function linksOf(
  replica: Replica,
  collection: "reminderItems" | "reminderUsers",
): Map<string, Set<string>> {
  const links = new Map<string, Set<string>>();
  for (const link of replica.active(collection).keys()) {
    const [id, other] = partsOf(link);
    links.set(id, (links.get(id) ?? new Set()).add(other));
  }
  return links;
}

function timeOf(reminder: Reminder, departure: string | null): number {
  if (reminder.scheduledAt !== null) {
    return Date.parse(`${reminder.scheduledAt}Z`);
  }
  // After all the known dates.
  const leavesAt = departure === null ? 8.64e15 : Date.parse(`${departure}Z`);
  return leavesAt - (reminder.minutesBeforeDeparture ?? 0) * 60_000;
}

function placementsOf(
  replica: Replica,
  suitcases: Map<string, Suitcase>,
): Placement[] {
  const placements: Placement[] = [];
  for (const [id, row] of replica.active("trunkPlacements")) {
    const { number, x, y, place } = row;
    const suitcase = suitcases.get(id);
    if (suitcase) placements.push({ suitcase, number, x, y, place });
  }
  return placements.sort(
    (a, b) =>
      PLACES.indexOf(a.place) - PLACES.indexOf(b.place) ||
      a.number - b.number ||
      (a.suitcase.id < b.suitcase.id ? -1 : 1),
  );
}

/** Two devices can add one at the same time: everybody shows the same. */
function photosOf(replica: Replica): Snapshot["photos"] {
  const rows = [...replica.active("trunkPhotos")].sort(
    ([idA, a], [idB, b]) => a.createdAt - b.createdAt || (idA < idB ? -1 : 1),
  );
  const photos: Snapshot["photos"] = {};
  for (const [id, { place }] of rows) photos[place] = { id };
  return photos;
}
