/** Invented lists in memory, with the same behaviour as the contract. */
import {
  ListError,
  type ItemDraft,
  type ListInfo,
  type Lists,
  type Place,
  type Snapshot,
  type Undo,
} from "../../src/data/types";
import type { ImportedRow, ImportingList } from "../../src/transfer/needs";
import { planImport, type StoredRow } from "../../src/transfer/plan";
import type { Collection } from "../../src/transfer/schema";

const uuid = (number: number) =>
  `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;

type Refused = "disconnected" | "refused" | null;

export class FakeList extends EventTarget {
  rows = new Map<string, StoredRow>();
  photos: Partial<Record<Place, Blob>> = {};
  isOnline = true;
  pending = 0;
  lost = null;
  now = 2_000_000_000_000;
  refuse: Refused = null;
  writes = 0;
  private next = 1;

  constructor(
    readonly info: ListInfo = {
      id: "main",
      name: null,
      isRestricted: false,
      canWrite: true,
      canManage: true,
    },
  ) {
    super();
  }

  start = () => Promise.resolve();
  stop = () => undefined;

  private active(collection: Collection): [string, StoredRow][] {
    return [...this.rows]
      .filter(
        ([key, row]) =>
          key.startsWith(`${collection} `) && row.deletedAt === null,
      )
      .map(([key, row]) => [key.slice(collection.length + 1), row]);
  }

  get snapshot(): Snapshot {
    const items = new Set(this.active("items").map(([id]) => id));
    const named = (collection: Collection) =>
      this.active(collection).map(([id, row]) => ({
        ...row,
        id,
        name: String(row["name"]),
      }));
    const persons = named("persons").map((p) => ({
      id: p.id,
      name: p.name,
      colorKey: null,
    }));
    const suitcases = named("suitcases")
      .filter(({ id }) => !items.has(id))
      .map(({ id, name }) => ({ id, name, location: null }));
    const links = this.active("itemSuitcases");
    return {
      persons,
      suitcases,
      items: this.active("items").map(([id, row]) => {
        const packed = links.flatMap(([key, link]) => {
          const [item, suitcaseId] = key.split("_");
          const suitcase = suitcases.find((one) => one.id === suitcaseId);
          return item === id && suitcase
            ? [{ suitcase, quantity: Number(link["quantity"]) }]
            : [];
        });
        const packedQuantity = packed.reduce(
          (total, one) => total + one.quantity,
          0,
        );
        const plannedQuantity = Number(row["plannedQuantity"]);
        return {
          id,
          name: String(row["name"]),
          nameIsCustom: true,
          catalogKey: null,
          categoryKey: String(row["categoryKey"]),
          owner: persons.find((one) => one.id === row["ownerId"]) ?? null,
          plannedQuantity,
          plannedSuitcase:
            suitcases.find((one) => one.id === row["plannedSuitcaseId"]) ??
            null,
          packed,
          packedQuantity,
          remaining: Math.max(plannedQuantity - packedQuantity, 0),
        };
      }),
      reminders: [],
      placements: [],
      photos: Object.fromEntries(
        Object.keys(this.photos).map((place) => [place, { id: place }]),
      ),
      departure: null,
    };
  }

  private write(
    collection: Collection,
    id: string,
    fields: Record<string, unknown> | null,
  ): Undo {
    const key = `${collection} ${id}`;
    const before = this.rows.get(key);
    this.now += 1;
    this.writes++;
    this.rows.set(key, {
      createdAt: before?.createdAt ?? this.now,
      ...before,
      ...fields,
      updatedAt: this.now,
      deletedAt: fields ? null : this.now,
    });
    this.dispatchEvent(new Event("change"));
    return () => {
      this.write(
        collection,
        id,
        before && before.deletedAt === null ? before : null,
      );
    };
  }

  savePerson = ({
    id = uuid(this.next++),
    ...draft
  }: {
    id?: string;
    name: string;
  }) => {
    this.write("persons", id, draft);
    return id;
  };
  saveSuitcase = ({
    id = uuid(this.next++),
    ...draft
  }: {
    id?: string;
    name: string;
  }) => {
    this.write("suitcases", id, { location: null, ...draft });
    return id;
  };
  saveItem = ({
    id = uuid(this.next++),
    ...draft
  }: ItemDraft & { id?: string }) => {
    this.write("items", id, { ...draft });
    return id;
  };
  deletePerson = (id: string) => this.write("persons", id, null);
  deleteSuitcase = (id: string) => this.write("suitcases", id, null);
  deleteItem = (id: string) => this.write("items", id, null);
  pack = (itemId: string, suitcaseId: string, quantity: number) =>
    this.write(
      "itemSuitcases",
      `${itemId}_${suitcaseId}`,
      quantity ? { quantity } : null,
    );
  setPhoto = (place: Place, image: Blob) => {
    this.photos[place] = image;
    return Promise.resolve();
  };

  importRows = (
    rows: readonly ImportedRow[],
    exportedAt: number,
    dryRun = false,
  ) => {
    if (this.refuse) return Promise.reject(new ListError(this.refuse));
    const plan = planImport(
      rows,
      exportedAt,
      (collection, id) => this.rows.get(`${collection} ${id}`),
      this.now,
    );
    if (!dryRun) {
      for (const { collection, id, data } of plan.rows)
        this.rows.set(`${collection} ${id}`, data);
      this.dispatchEvent(new Event("change"));
    }
    return Promise.resolve(plan.summary);
  };

  /** Only what the screens of this feature use. */
  get asList(): ImportingList {
    return this as unknown as ImportingList;
  }

  item(name: string) {
    return this.snapshot.items.find((item) => item.name === name);
  }
}

export class FakeLists extends EventTarget {
  all: ListInfo[] | null;
  canCreate = true;
  refuse: Refused = null;
  calls: unknown[][] = [];
  /** As the integration, which keeps them for who manages the list. */
  access: Record<string, { editors: string[]; viewers: string[] }> = {};
  constructor(all: ListInfo[]) {
    super();
    this.all = all;
  }
  private done(...call: unknown[]): Promise<void> {
    this.calls.push(call);
    if (this.refuse) return Promise.reject(new ListError(this.refuse));
    return Promise.resolve();
  }
  private change(all: ListInfo[]): void {
    this.all = all;
    this.dispatchEvent(new Event("change"));
  }
  async create(name: string, isRestricted: boolean): Promise<string> {
    await this.done("create", name, isRestricted);
    const id = `list${String(this.calls.length)}`;
    this.change([
      ...(this.all ?? []),
      { id, name, isRestricted, canWrite: true, canManage: true },
    ]);
    return id;
  }
  async rename(id: string, name: string): Promise<void> {
    await this.done("rename", id, name);
    this.change(
      (this.all ?? []).map((one) => (one.id === id ? { ...one, name } : one)),
    );
  }
  async remove(id: string): Promise<void> {
    await this.done("remove", id);
    this.change((this.all ?? []).filter((one) => one.id !== id));
  }
  async users(id: string): Promise<unknown> {
    await this.done("users", id);
    return {
      users: [
        { id: "lea", name: "Léa", can_write: true },
        { id: "nina", name: "Nina", can_write: false },
        { id: "tom", name: "Tom", can_write: true },
      ],
    };
  }
  async setAccess(
    id: string,
    isRestricted: boolean,
    editors: string[],
    viewers: string[],
  ) {
    await this.done("setAccess", id, isRestricted, editors, viewers);
    this.access[id] = { editors, viewers };
    this.change(
      (this.all ?? []).map((one) =>
        one.id === id ? { ...one, isRestricted } : one,
      ),
    );
  }
  get asLists(): Lists {
    return this as unknown as Lists;
  }
}
