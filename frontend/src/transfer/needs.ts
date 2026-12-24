import type { OpenList } from "../data/types";
import type { Collection, Fields } from "./schema";

/**
 * What the import of an exported file needs, besides the contract of the data.
 *
 * Everything else goes through the contract: the photos through `setPhoto`, and the
 * import of a text through `saveItem` and `pack`.
 */

/** A row as in schema.py, without its version. Already checked. */
export interface ImportedRow {
  collection: Collection;
  id: string;
  fields: Fields;
}

export interface ImportSummary {
  /** Rows that are not here yet, or that were deleted here. */
  added: number;
  /** Rows that become as in the file. */
  changed: number;
  /** Of `added`: suitcases, items, persons and reminders, which the user knows. */
  newThings: number;
}

/**
 * The one extra method of an open list. To write it, `planImport` in `plan.ts` has
 * all the rules; only the storage remains:
 *
 *     async importRows(rows, exportedAt, dryRun = false) {
 *       const plan = planImport(rows, exportedAt, id => stored row or undefined, serverNow);
 *       if (!dryRun) write plan.rows, with the deviceId of this page, in this order;
 *       return plan.summary;
 *     }
 *
 * - The stored rows include the deleted ones, and the changes not sent yet.
 * - The rows keep the `createdAt` and `updatedAt` of the plan: unlike every other
 *   write, they are NOT dated now.
 * - All of them are written in the local copy or none, with a single "change" event,
 *   then sent like the others, in batches of 200 at most. They are sorted so that a
 *   batch only refers to itself and to the previous ones.
 * - With `dryRun`, nothing is written.
 * - Rejects with a ListError, such as "refused" if the user can only read.
 */
export interface CanImportRows {
  importRows(
    rows: readonly ImportedRow[],
    exportedAt: number,
    dryRun?: boolean,
  ): Promise<ImportSummary>;
}

export type ImportingList = OpenList & CanImportRows;
