import type { PlannedRow } from "../transfer/plan";
import type { Replica } from "./replica";

/** The first number that nobody has. */
export function lowestFree(used: ReadonlySet<unknown>): number {
  let number = 1;
  while (used.has(number)) number++;
  return number;
}

/**
 * Gives another number to an imported suitcase when one of the same place already
 * has it: the numbers of a file know nothing about those chosen since.
 */
export function withFreeNumbers(
  rows: readonly PlannedRow[],
  replica: Replica,
): PlannedRow[] {
  const isPlacement = (row: PlannedRow) => row.collection === "trunkPlacements";
  const isPresent = new Set(
    rows.filter((row) => row.collection === "suitcases").map((row) => row.id),
  );
  const moved = new Set(rows.filter(isPlacement).map((row) => row.id));
  const used = new Map<unknown, Set<unknown>>();
  const usedIn = (place: unknown): Set<unknown> => {
    const found = used.get(place) ?? new Set();
    used.set(place, found);
    return found;
  };
  for (const [id, { place, number }] of replica.active("trunkPlacements")) {
    if (moved.has(id)) continue;
    if (isPresent.has(id) || replica.getActive("suitcases", id)) {
      usedIn(place).add(number);
    }
  }

  // Those that can keep their number first, or a new one could take it.
  const taken = new Set<PlannedRow>();
  for (const row of rows) {
    if (!isPlacement(row)) continue;
    const numbers = usedIn(row.data["place"]);
    if (numbers.has(row.data["number"])) taken.add(row);
    else numbers.add(row.data["number"]);
  }
  return rows.map((row) => {
    if (!taken.has(row)) return row;
    const numbers = usedIn(row.data["place"]);
    const number = lowestFree(numbers);
    numbers.add(number);
    return { ...row, data: { ...row.data, number } };
  });
}
