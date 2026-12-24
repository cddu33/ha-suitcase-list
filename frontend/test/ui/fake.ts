// Lists that live only in the page, with an invented family, to try the screens
// without a server. `createLists` has the same signature as the real one.
import type {
  Hass,
  Item,
  ItemDraft,
  ListInfo,
  Lists,
  OpenList,
  Person,
  Reminder,
  Snapshot,
  Suitcase,
  Undo,
} from "../../src/data/types";

const newId = (): string => crypto.randomUUID();

/** Tomorrow at 8, on the clock of this computer. */
function tomorrow(): string {
  const day = new Date(Date.now() + 24 * 3600_000);
  return `${day.toLocaleDateString("sv-SE")}T08:00`;
}

function example(): Snapshot {
  const [lea, tom, nina] = ["Léa", "Tom", "Nina"].map((name): Person => ({
    id: newId(),
    name,
    colorKey: null,
  })) as [Person, Person, Person];
  const suitcase = (name: string, location: string | null): Suitcase => ({
    id: newId(),
    name,
    location,
  });
  const beach = suitcase("Sac de plage", "Coffre");
  const wash = suitcase("Trousse de toilette", null);
  const blue = suitcase("Valise bleue", "Coffre");
  const red = suitcase("Valise rouge", "Coffre de toit");
  const stroller = suitcase("Poussette", null);

  const item = (
    name: string,
    categoryKey: string,
    owner: Person | null,
    planned: number,
    packed: [Suitcase, number][] = [],
    plannedSuitcase: Suitcase | null = null,
  ): Item => ({
    id: newId(),
    name,
    nameIsCustom: true,
    catalogKey: null,
    categoryKey,
    owner,
    plannedQuantity: planned,
    plannedSuitcase,
    packed: packed.map(([one, quantity]) => ({ suitcase: one, quantity })),
    packedQuantity: 0,
    remaining: 0,
  });
  const teddy = item("Doudou", "kids", nina, 1, [], red);
  const towels = item(
    "Serviette de plage",
    "beach",
    null,
    3,
    [[beach, 1]],
    beach,
  );
  const items = [
    item("Brosse à dents", "toiletries", null, 3, [[wash, 3]]),
    item("Dentifrice", "toiletries", null, 1, [[wash, 1]]),
    teddy,
    item("Jean", "clothing", tom, 2, [[red, 2]]),
    item("Livre", "games", null, 3, [[beach, 3]]),
    item("Maillot de bain", "beach", lea, 1, [[beach, 1]]),
    item("Pull", "clothing", tom, 2, [[blue, 1]], blue),
    item("Robe", "clothing", lea, 2, [[blue, 2]]),
    towels,
    item("Chargeur", "electronics", null, 1),
    item("T-shirt", "clothing", nina, 5, [[red, 4]], red),
    { ...item("Poussette", "baby", nina, 1), id: stroller.id, isLoose: true },
  ];
  const reminder = (
    label: string,
    minutes: number,
    more: Partial<Reminder> = {},
  ): Reminder => ({
    id: newId(),
    label,
    scheduledAt: null,
    userIds: [],
    minutesBeforeDeparture: minutes,
    isDone: false,
    onlyIfMissing: false,
    items: [],
    ...more,
  });
  return settle({
    persons: [lea, nina, tom],
    suitcases: [beach, wash, blue, red],
    loose: [stroller],
    items,
    reminders: [
      reminder("", 14 * 60, { items: [teddy, towels] }),
      reminder("", 30, { onlyIfMissing: true }),
      reminder("Remplir la glacière", 15),
    ],
    placements: [
      { suitcase: blue, number: 1, x: 0.3, y: 0.5, place: "trunk" },
      { suitcase: beach, number: 2, x: 0.7, y: 0.5, place: "trunk" },
    ],
    photos: {},
    departure: tomorrow(),
  });
}

/** Sorts, counts, and gives everything the last version of what it refers to. */
function settle(data: Snapshot): Snapshot {
  const byName = <T extends { name: string }>(rows: readonly T[]): T[] =>
    [...rows].sort((a, b) => a.name.localeCompare(b.name));
  const places = [...data.suitcases, ...(data.loose ?? [])];
  const suitcaseOf = (old: Suitcase | null) =>
    places.find((one) => one.id === old?.id) ?? null;
  const items = byName(data.items).map((item): Item => {
    const packed = item.packed.flatMap(({ suitcase, quantity }) => {
      const found = suitcaseOf(suitcase);
      return found && quantity > 0 ? [{ suitcase: found, quantity }] : [];
    });
    const count = packed.reduce((sum, one) => sum + one.quantity, 0);
    return {
      ...item,
      owner: data.persons.find((one) => one.id === item.owner?.id) ?? null,
      plannedSuitcase: suitcaseOf(item.plannedSuitcase),
      packed,
      packedQuantity: count,
      remaining: Math.max(0, item.plannedQuantity - count),
    };
  });
  return {
    ...data,
    items,
    persons: byName(data.persons),
    suitcases: byName(data.suitcases),
    placements: data.placements.filter((one) => suitcaseOf(one.suitcase)),
    reminders: data.reminders.map((one) => ({
      ...one,
      items: items.filter((item) =>
        one.items.some((old) => old.id === item.id),
      ),
    })),
  };
}

class FakeList extends EventTarget implements OpenList {
  snapshot: Snapshot | null = null;
  readonly isOnline = true;
  readonly pending = 0;
  readonly lost = null;

  constructor(readonly info: ListInfo) {
    super();
  }

  async start(): Promise<void> {
    await Promise.resolve();
    this.change(this.snapshot ?? example());
  }
  stop(): void {}

  private change(next: Snapshot): Undo {
    const before = this.snapshot;
    this.snapshot = settle(next);
    this.dispatchEvent(new Event("change"));
    return () => {
      if (before) this.change(before);
    };
  }

  private put<K extends "persons" | "suitcases" | "items" | "reminders">(
    kind: K,
    row: Snapshot[K][number],
  ): string {
    const rows = this.snapshot![kind] as { id: string }[];
    const isKnown = rows.some((one) => one.id === row.id);
    this.change({
      ...this.snapshot!,
      [kind]: isKnown
        ? rows.map((one) => (one.id === row.id ? row : one))
        : [...rows, row],
    });
    return row.id;
  }

  private drop(
    kind: "persons" | "suitcases" | "items" | "reminders",
    id: string,
  ): Undo {
    const rows = this.snapshot![kind] as { id: string }[];
    return this.change({
      ...this.snapshot!,
      [kind]: rows.filter((one) => one.id !== id),
    });
  }

  savePerson(draft: { id?: string; name: string; colorKey: string | null }) {
    return this.put("persons", { ...draft, id: draft.id ?? newId() });
  }
  deletePerson(id: string): Undo {
    return this.drop("persons", id);
  }
  saveSuitcase(draft: { id?: string; name: string; location: string | null }) {
    return this.put("suitcases", { ...draft, id: draft.id ?? newId() });
  }
  deleteSuitcase(id: string): Undo {
    return this.drop("suitcases", id);
  }

  saveItem(draft: ItemDraft & { id?: string }): string {
    const { ownerId, plannedSuitcaseId, id = newId(), ...fields } = draft;
    const data = this.snapshot!;
    const known = data.items.find((one) => one.id === id);
    const isLoose = draft.isLoose ?? known?.isLoose ?? false;
    const loose = (data.loose ?? []).filter((one) => one.id !== id);
    if (isLoose) loose.push({ id, name: draft.name, location: null });
    this.snapshot = { ...data, loose };
    return this.put("items", {
      packed: [],
      packedQuantity: 0,
      remaining: 0,
      ...known,
      ...fields,
      id,
      isLoose,
      owner: data.persons.find((one) => one.id === ownerId) ?? null,
      plannedSuitcase:
        data.suitcases.find((one) => one.id === plannedSuitcaseId) ?? null,
    });
  }
  deleteItem(id: string): Undo {
    return this.drop("items", id);
  }

  pack(itemId: string, suitcaseId: string, quantity: number): Undo {
    const data = this.snapshot!;
    const suitcase = [...data.suitcases, ...(data.loose ?? [])].find(
      (one) => one.id === suitcaseId,
    )!;
    return this.change({
      ...data,
      items: data.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              packed: [
                ...item.packed.filter((one) => one.suitcase.id !== suitcaseId),
                { suitcase, quantity },
              ],
            }
          : item,
      ),
    });
  }

  saveReminder(draft: Parameters<OpenList["saveReminder"]>[0]): string {
    const { itemIds, id = newId(), ...fields } = draft;
    const items = this.snapshot!.items.filter((one) =>
      itemIds.includes(one.id),
    );
    return this.put("reminders", { ...fields, id, items, isDone: false });
  }
  setReminderDone(id: string, isDone: boolean): void {
    const known = this.snapshot!.reminders.find((one) => one.id === id)!;
    this.put("reminders", { ...known, isDone });
  }
  deleteReminder(id: string): Undo {
    return this.drop("reminders", id);
  }
  setDeparture(departure: string | null): void {
    this.change({ ...this.snapshot!, departure });
  }

  place(): void {}
  unplace(): void {}
  importRows() {
    return Promise.resolve({ added: 0, changed: 0, newThings: 0 });
  }
  photo(): Promise<null> {
    return Promise.resolve(null);
  }
  setPhoto(): Promise<void> {
    return Promise.resolve();
  }
  deletePhoto(): Promise<void> {
    return Promise.resolve();
  }
}

class FakeLists extends EventTarget implements Lists {
  all: ListInfo[] | null = null;
  readonly canCreate = true;
  private opened = new Map<string, FakeList>();

  async start(): Promise<void> {
    await Promise.resolve();
    // "?reader" in the address: how the page is for who can only read.
    const canWrite = !location.search.includes("reader");
    const list = { isRestricted: false, canWrite, canManage: canWrite };
    this.all ??= [
      { ...list, id: "first", name: "Vacances à la mer" },
      { ...list, id: newId(), name: "Week-end", isRestricted: true },
    ];
  }
  stop(): void {}

  open(id: string): OpenList {
    const list =
      this.opened.get(id) ??
      new FakeList(this.all!.find((one) => one.id === id)!);
    this.opened.set(id, list);
    return list;
  }

  create(): Promise<string> {
    return Promise.resolve(newId());
  }
  rename(): Promise<void> {
    return Promise.resolve();
  }
  remove(): Promise<void> {
    return Promise.resolve();
  }
  users() {
    return Promise.resolve({ users: [], editors: [], viewers: [] });
  }
  setAccess(): Promise<void> {
    return Promise.resolve();
  }
}

export function createLists(hass: Hass): Lists {
  void hass;
  return new FakeLists();
}
