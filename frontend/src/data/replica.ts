import type { Collection, Row } from "./rows";
import { isNewer } from "./rows";

export type Rows = { [C in Collection]: Map<string, Row<C>> };

/** A change of this page that the server does not have yet. */
export interface Pending {
  readonly collection: Collection;
  readonly id: string;
  readonly data: Row;
  /** The changes made by the same gesture are refused together. */
  readonly group: number;
}

export function emptyRows(): Rows {
  return {
    persons: new Map(),
    suitcases: new Map(),
    items: new Map(),
    itemSuitcases: new Map(),
    trunkPhotos: new Map(),
    trunkPlacements: new Map(),
    departures: new Map(),
    reminders: new Map(),
    reminderItems: new Map(),
    reminderUsers: new Map(),
  };
}

/** A date this far ahead comes from a wrong clock; the server refuses 10 minutes. */
const MAX_ADVANCE = 5 * 60 * 1000;

/**
 * The rows of the server, and above them the changes that wait to be sent.
 *
 * A change stays only while it is the newest version: taking it away is enough to
 * show again what the server has.
 */
export class Replica {
  #server = emptyRows();
  readonly #pending = new Map<string, Pending>();

  get pending(): Pending[] {
    return [...this.#pending.values()];
  }

  get<C extends Collection>(collection: C, id: string): Row<C> | undefined {
    const pending = this.#pending.get(keyOf(collection, id));
    return (
      (pending?.data as Row<C> | undefined) ?? this.#server[collection].get(id)
    );
  }

  getActive<C extends Collection>(
    collection: C,
    id: string | null,
  ): Row<C> | undefined {
    const row = id === null ? undefined : this.get(collection, id);
    return row?.deletedAt === null ? row : undefined;
  }

  /** The rows that are not deleted. */
  active<C extends Collection>(collection: C): Map<string, Row<C>> {
    const rows = new Map<string, Row<C>>(this.#server[collection]);
    for (const { collection: other, id, data } of this.#pending.values()) {
      if (other === collection) rows.set(id, data as Row<C>);
    }
    for (const [id, row] of rows) {
      if (row.deletedAt !== null) rows.delete(id);
    }
    return rows;
  }

  // Changes of this page

  /** Does nothing if the known version is newer. */
  put(change: Pending): void {
    const key = keyOf(change.collection, change.id);
    const known = this.get(change.collection, change.id);
    if (known && !isNewer(change.data, known)) return;
    // At the end: the order is the one of the last changes.
    this.#pending.delete(key);
    this.#pending.set(key, change);
  }

  /** The server answered; it gives its own version if that one is newer. */
  confirm(sent: Pending, kept: Row | null): void {
    this.receive(sent.collection, sent.id, kept ?? sent.data);
  }

  /** The server will never accept these changes. */
  drop(changes: Iterable<Pending>): void {
    for (const change of changes) {
      const key = keyOf(change.collection, change.id);
      // Unless it changed again in the meantime.
      if (this.#pending.get(key) === change) this.#pending.delete(key);
    }
  }

  /** Corrects the dates written while the clock of this device was wrong. */
  fixFutureDates(now: number): void {
    for (const [key, change] of this.#pending) {
      const { collection, id, data } = change;
      const known = this.#server[collection].get(id)?.updatedAt ?? 0;
      if (data.updatedAt <= Math.max(now + MAX_ADVANCE, known + 1)) continue;
      const updatedAt = Math.max(now, known + 1);
      this.#pending.set(key, {
        ...change,
        data: {
          ...data,
          updatedAt,
          createdAt: Math.min(data.createdAt, updatedAt),
          deletedAt: data.deletedAt === null ? null : updatedAt,
        },
      });
    }
  }

  // Rows of the server

  /** Whether something changed for the user. */
  receive(collection: Collection, id: string, row: Row): boolean {
    const rows = this.#server[collection] as Map<string, Row>;
    const known = rows.get(id);
    if (!known || isNewer(row, known)) rows.set(id, row);
    const key = keyOf(collection, id);
    const pending = this.#pending.get(key);
    if (pending) {
      if (isNewer(pending.data, row)) return false;
      this.#pending.delete(key);
      return true;
    }
    return !known || isNewer(row, known);
  }

  /** Forgets the rows of the server for these ones, but not the changes. */
  reset(rows: Rows): void {
    this.#server = rows;
    for (const [key, { collection, id, data }] of this.#pending) {
      const known = rows[collection].get(id);
      if (known && !isNewer(data, known)) this.#pending.delete(key);
    }
  }

  clear(): void {
    this.#server = emptyRows();
    this.#pending.clear();
  }
}

function keyOf(collection: Collection, id: string): string {
  return `${collection}/${id}`;
}
