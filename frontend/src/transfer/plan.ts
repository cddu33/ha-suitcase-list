import type { ImportedRow, ImportSummary } from "../data/types";
import type { Collection, Fields } from "./schema";

/** What must be known of a stored row, deleted or not: its fields are in it. */
export interface StoredRow extends Fields {
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

/** A row to write: everything of schema.py, except `deviceId`. */
export interface PlannedRow {
  collection: Collection;
  id: string;
  data: StoredRow;
}

export interface ImportPlan {
  rows: PlannedRow[];
  summary: ImportSummary;
}

const REFERENCES: Partial<Record<Collection, Record<string, Collection>>> = {
  items: { ownerId: "persons", plannedSuitcaseId: "suitcases" },
};

/** What each part of the identifier names: such a row means nothing without them. */
const PARENTS: Partial<Record<Collection, Collection[]>> = {
  itemSuitcases: ["items", "suitcases"],
  trunkPlacements: ["suitcases"],
  reminderItems: ["reminders", "items"],
};

const THINGS: readonly Collection[] = [
  "suitcases",
  "items",
  "persons",
  "reminders",
];

/**
 * Compares the rows of a file with the stored ones, in their order.
 *
 * The newer version wins, and the file has the date of its export: what changed here
 * since then stays. Two rows with the same fields are the same, so a second import
 * writes nothing.
 *
 * Importing a file asks for what it contains: a suitcase, an item, a person or a
 * reminder deleted here comes back, with what belongs to it. But what was only taken
 * out of a suitcase after the export does not go back into it.
 */
export function planImport(
  rows: readonly ImportedRow[],
  exportedAt: number,
  stored: (collection: Collection, id: string) => StoredRow | undefined,
  now: number,
): ImportPlan {
  // Home Assistant refuses a date in the future, from a clock that was wrong.
  const date = Math.min(exportedAt, now);
  const planned = new Map<string, PlannedRow>();
  const restored = new Set<string>();
  // An item that goes in no suitcase has one with its own identifier: it counts once.
  const newThings = new Set<string>();
  let added = 0;
  let changed = 0;
  const exists = (collection: Collection, id: string) =>
    planned.has(`${collection} ${id}`) ||
    stored(collection, id)?.deletedAt === null;

  for (const { collection, id, fields } of rows) {
    const known = stored(collection, id);
    const parents = (PARENTS[collection] ?? []).map(
      (parent, index) => [parent, id.split("_")[index] ?? ""] as const,
    );
    if (!parents.every(([parent, parentId]) => exists(parent, parentId)))
      continue;
    const complete = { ...fields };
    for (const [field, target] of Object.entries(
      REFERENCES[collection] ?? {},
    )) {
      const reference = complete[field];
      if (typeof reference === "string" && !exists(target, reference))
        complete[field] = null;
    }

    const isDeleted = known !== undefined && known.deletedAt !== null;
    if (
      known &&
      !isDeleted &&
      Object.keys(complete).every((key) => known[key] === complete[key])
    ) {
      continue;
    }
    const comesBack =
      isDeleted &&
      (THINGS.includes(collection) ||
        parents.some(([parent, parentId]) =>
          restored.has(`${parent} ${parentId}`),
        ));
    if (known && known.updatedAt >= date && !comesBack) continue;

    const updatedAt = known ? Math.max(date, known.updatedAt + 1) : date;
    planned.set(`${collection} ${id}`, {
      collection,
      id,
      data: {
        ...complete,
        createdAt: Math.min(known?.createdAt ?? updatedAt, updatedAt),
        updatedAt,
        deletedAt: null,
      },
    });
    if (isDeleted) restored.add(`${collection} ${id}`);
    if (known && !isDeleted) changed++;
    else {
      added++;
      if (THINGS.includes(collection)) newThings.add(id);
    }
  }
  return {
    rows: [...planned.values()],
    summary: { added, changed, newThings: newThings.size },
  };
}
