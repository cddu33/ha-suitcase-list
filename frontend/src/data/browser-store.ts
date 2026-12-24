// What this browser remembers between two visits.
import type { Pending } from "./replica";
import { isCollection, newId } from "./rows";

type Kept = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key"> & {
  readonly length: number;
};

const PREFIX = "suitcase_list/";
const DEVICE = `${PREFIX}device`;

/** About 3000 rows: far above an offline day, and far below the 5 MB that all of Home Assistant shares. */
const MAX_LENGTH = 1_000_000;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Everything still works without storage, until the page is closed. */
export class BrowserStore {
  /** Two tabs must not erase the changes of each other. */
  readonly #tab = newId();
  #deviceId: string | null = null;

  constructor(private readonly storage: Kept | null) {}

  /** Tells apart two changes of the same millisecond. */
  get deviceId(): string {
    if (this.#deviceId === null) {
      const known = this.#read(DEVICE);
      this.#deviceId = known && UUID.test(known) ? known : newId();
      if (known !== this.#deviceId) this.#write(DEVICE, this.#deviceId);
    }
    return this.#deviceId;
  }

  /** Returns false if something could not be kept. */
  savePending(
    userId: string,
    listId: string,
    spaceId: string,
    changes: readonly Pending[],
  ): boolean {
    const key = `${prefixOf(userId, listId)}${this.#tab}`;
    const kept = [...changes];
    let text = "";
    while (kept.length > 0) {
      text = JSON.stringify({ spaceId, changes: kept });
      if (text.length <= MAX_LENGTH) break;
      // The oldest ones: the others were built on them.
      kept.length = Math.floor(kept.length / 2);
    }
    if (kept.length === 0) {
      this.#remove(key);
      return changes.length === 0;
    }
    return this.#write(key, text) && kept.length === changes.length;
  }

  /** The changes left by this tab or by a closed one, for the same data. */
  takePending(userId: string, listId: string, spaceId: string): Pending[] {
    const found: Pending[] = [];
    // Two tabs number their changes in the same way.
    let first = 0;
    for (const key of this.#keys(prefixOf(userId, listId))) {
      const changes = parse(this.#read(key), spaceId);
      this.#remove(key);
      let last = first;
      for (const change of changes) {
        const group = first + change.group;
        last = Math.max(last, group + 1);
        found.push({ ...change, group });
      }
      first = last;
    }
    return found;
  }

  forgetPending(userId: string, listId: string): void {
    for (const key of this.#keys(prefixOf(userId, listId))) this.#remove(key);
  }

  /** For the lists that this user can no longer open. */
  forgetOtherLists(userId: string, listIds: ReadonlySet<string>): void {
    const prefix = prefixOf(userId);
    for (const key of this.#keys(prefix)) {
      const [listId = ""] = key.slice(prefix.length).split("/");
      if (!listIds.has(listId)) this.#remove(key);
    }
  }

  // The storage can be full, or forbidden by the browser.

  #keys(prefix: string): string[] {
    try {
      const { storage } = this;
      if (!storage) return [];
      return Array.from({ length: storage.length }, (_, i) => storage.key(i))
        .filter((key) => key !== null)
        .filter((key) => key.startsWith(prefix));
    } catch {
      return [];
    }
  }

  #read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  #write(key: string, value: string): boolean {
    try {
      this.storage?.setItem(key, value);
      return true;
    } catch {
      // The changes are still in memory.
      return false;
    }
  }

  #remove(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // Sent again later, which changes nothing.
    }
  }
}

function prefixOf(userId: string, listId?: string): string {
  const user = `${PREFIX}pending/${userId}/`;
  return listId === undefined ? user : `${user}${listId}/`;
}

function parse(text: string | null, spaceId: string): Pending[] {
  try {
    const kept = JSON.parse(text ?? "null") as {
      spaceId?: unknown;
      changes?: unknown;
    } | null;
    if (kept?.spaceId !== spaceId || !Array.isArray(kept.changes)) return [];
    return (kept.changes as Partial<Pending>[]).filter(isPending);
  } catch {
    return [];
  }
}

function isPending(change: Partial<Pending> | null): change is Pending {
  return (
    change !== null &&
    isCollection(change.collection) &&
    typeof change.id === "string" &&
    typeof change.group === "number" &&
    typeof change.data?.updatedAt === "number"
  );
}

/** Reading the property itself fails when the browser forbids the storage. */
export function openBrowserStore(): BrowserStore {
  try {
    return new BrowserStore(globalThis.localStorage ?? null);
  } catch {
    return new BrowserStore(null);
  }
}
