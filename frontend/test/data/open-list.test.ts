import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BrowserStore } from "../../src/data/browser-store";
import { SyncedList } from "../../src/data/open-list";
import type { Collection, Fields, Row } from "../../src/data/rows";
import { linkId, newId } from "../../src/data/rows";
import type {
  ImportedRow,
  ItemDraft,
  ListError,
  ReminderDraft,
} from "../../src/data/types";
import { FakeConnection, FakeServer, FakeStorage, FIRST } from "./fake-server";

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

let server: FakeServer;
const open: SyncedList[] = [];

beforeEach(() => {
  vi.useFakeTimers({ now: Date.UTC(2026, 6, 1) });
  server = new FakeServer();
});

afterEach(() => {
  for (const list of open.splice(0)) list.stop();
  vi.useRealTimers();
});

/** Lets everything that is on its way arrive, and one millisecond pass. */
const settle = () => vi.advanceTimersByTimeAsync(1);

async function openPage(storage = new FakeStorage(), user = "lea") {
  const connection = new FakeConnection(server);
  const info = {
    id: FIRST,
    name: null,
    isRestricted: false,
    canWrite: false,
    canManage: false,
  };
  const reduce = vi.fn(() => Promise.resolve(JPEG));
  const list = new SyncedList(connection.hass(user), info, {
    store: new BrowserStore(storage),
    reduce,
  });
  open.push(list);
  const errors: string[] = [];
  list.addEventListener("error", (event) => {
    errors.push((event as CustomEvent<ListError>).detail.code);
  });
  await list.start();
  await settle();
  return { list, connection, storage, errors, reduce };
}

const item = (values: Partial<ItemDraft> = {}): ItemDraft => ({
  name: "Pull",
  nameIsCustom: true,
  catalogKey: null,
  categoryKey: "clothing",
  ownerId: null,
  plannedQuantity: 2,
  plannedSuitcaseId: null,
  ...values,
});

const reminder = (values: Partial<ReminderDraft> = {}): ReminderDraft => ({
  label: "Passeports",
  scheduledAt: null,
  minutesBeforeDeparture: 60,
  onlyIfMissing: false,
  itemIds: [],
  ...values,
});

/** Another device writes a row. */
function writeElsewhere<C extends Collection>(
  collection: C,
  id: string,
  fields: Partial<Fields[C]>,
  { later = 0, isDeleted = false } = {},
): void {
  const known = server.row(collection, id);
  const updatedAt = Math.max(Date.now() + later, (known?.updatedAt ?? 0) + 1);
  const data = {
    ...known,
    ...fields,
    createdAt: known?.createdAt ?? updatedAt,
    updatedAt,
    deviceId: "ffffffff-0000-4000-8000-000000000001",
    deletedAt: isDeleted ? updatedAt : null,
  } as Row<C>;
  server.push(server.first, [{ collection, id, data }]);
}

describe("reading and writing", () => {
  it("shows a change at once, then to the others", async () => {
    const lea = await openPage();
    const tom = await openPage(new FakeStorage(), "tom");
    const id = lea.list.saveSuitcase({ name: " Valise bleue ", location: "" });
    expect(lea.list.snapshot?.suitcases).toEqual([
      { id, name: "Valise bleue", location: null },
    ]);
    expect(lea.list.pending).toBe(1);
    await settle();
    expect(lea.list.pending).toBe(0);
    expect(tom.list.snapshot?.suitcases).toEqual(lea.list.snapshot?.suitcases);
    expect(lea.storage.pending).toEqual([]);
  });

  it("asks only for what changed", async () => {
    const { list } = await openPage();
    list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    server.log.length = 0;
    writeElsewhere("persons", newId(), { name: "Tom", colorKey: null });
    await settle();
    expect(list.snapshot?.persons.map((one) => one.name)).toEqual([
      "Nina",
      "Tom",
    ]);
    const [fetch, ...others] = server.sent("fetch");
    expect(others).toEqual([]);
    expect(fetch).toMatchObject({ collection: "persons" });
    expect(fetch?.after).toBeGreaterThan(0);
  });

  it("does nothing when nothing changed", async () => {
    const { list } = await openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    list.savePerson({ id, name: "Nina", colorKey: null });
    expect(list.pending).toBe(0);
  });

  it("counts what is packed, and sorts", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const second = list.saveItem(item({ name: "écharpe" }));
    list.saveItem(item({ name: "Zèbre" }));
    list.saveItem(item({ name: "Ecran" }));
    list.pack(second, bag, 1);
    expect(list.snapshot?.items.map((one) => one.name)).toEqual([
      "écharpe",
      "Ecran",
      "Zèbre",
    ]);
    expect(list.snapshot?.items[0]).toMatchObject({
      packedQuantity: 1,
      remaining: 1,
    });
    list.pack(second, bag, 5);
    expect(list.snapshot?.items[0]?.remaining).toBe(0);
    list.pack(second, bag, 0);
    expect(list.snapshot?.items[0]?.packed).toEqual([]);
    await settle();
    expect(
      server.row("itemSuitcases", linkId(second, bag))?.deletedAt,
    ).not.toBeNull();
  });

  it("refuses wrong values before anything is written", async () => {
    const { list } = await openPage();
    const wrong = [
      () => list.savePerson({ name: "  ", colorKey: null }),
      () => list.savePerson({ name: "x".repeat(41), colorKey: null }),
      () => list.saveItem(item({ plannedQuantity: 0 })),
      () => list.saveItem(item({ nameIsCustom: false })),
      () => list.saveReminder(reminder({ label: "" })),
      () => list.saveReminder(reminder({ scheduledAt: "2026-07-01T10:00" })),
      () => list.setDeparture("2026-02-30T10:00"),
    ];
    for (const action of wrong) expect(action).toThrow("invalid");
    expect(() => list.pack(newId(), newId(), 1)).toThrow("refused");
    expect(list.pending).toBe(0);
  });

  it("sends more than one batch", async () => {
    const { list, connection } = await openPage();
    connection.drop();
    for (let i = 0; i < 450; i++) list.saveItem(item({ name: `Pull ${i}` }));
    connection.restore();
    await settle();
    expect(list.pending).toBe(0);
    expect(server.first.rows.items.size).toBe(450);
    expect(server.sent("push")).toHaveLength(3);
  });
});

describe("several devices", () => {
  it("shows the newer version of the server", async () => {
    const { list, errors } = await openPage();
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    // Both change it before hearing about the other.
    writeElsewhere("persons", id, { name: "Thomas" }, { later: 5000 });
    list.savePerson({ id, name: "Tommy", colorKey: null });
    await settle();
    expect(list.snapshot?.persons[0]?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
    expect(errors).toEqual([]);
  });

  it("keeps its own newer version", async () => {
    const { list, connection } = await openPage();
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    writeElsewhere("persons", id, { name: "Thomas" });
    await vi.advanceTimersByTimeAsync(1000);
    list.savePerson({ id, name: "Tommy", colorKey: null });
    connection.restore();
    await settle();
    expect(list.snapshot?.persons[0]?.name).toBe("Tommy");
    expect(server.row("persons", id)?.name).toBe("Tommy");
  });

  it("ignores what refers to something deleted elsewhere", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const lea = list.savePerson({ name: "Léa", colorKey: null });
    const id = list.saveItem(item({ ownerId: lea, plannedSuitcaseId: bag }));
    list.pack(id, bag, 1);
    list.place(bag, "trunk", 0, 0);
    await settle();
    const erased = { name: "" };
    writeElsewhere("suitcases", bag, erased, { isDeleted: true });
    writeElsewhere("persons", lea, erased, { isDeleted: true });
    await settle();
    expect(list.snapshot).toMatchObject({ suitcases: [], placements: [] });
    expect(list.snapshot?.items[0]).toMatchObject({
      owner: null,
      plannedSuitcase: null,
      packed: [],
      packedQuantity: 0,
    });
  });

  it("sends an edit made while the previous one was on its way", async () => {
    const { list, connection } = await openPage();
    let letGo = () => undefined as void;
    connection.gate = new Promise((resolve) => (letGo = resolve));
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    list.savePerson({ id, name: "Thomas", colorKey: null });
    letGo();
    await settle();
    expect(server.row("persons", id)?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
  });
});

describe("importing a file", () => {
  const suitcaseRow = (id: string, name = "Sac"): ImportedRow => ({
    collection: "suitcases",
    id,
    fields: { name, location: null },
  });
  const placementRow = (id: string, number: number): ImportedRow => ({
    collection: "trunkPlacements",
    id,
    fields: { number, x: 0, y: 0, place: "trunk" },
  });

  it("writes everything at once, with the date of the file", async () => {
    const { list } = await openPage();
    const old = Date.now() - 86_400_000;
    const mine = list.saveSuitcase({ name: "Valise", location: null });
    await settle();
    const ids = Array.from({ length: 450 }, newId);
    const rows = [mine, ...ids].map((id) => suitcaseRow(id));
    const onChange = vi.fn();
    list.addEventListener("change", onChange);
    const summary = { added: 450, changed: 0, newThings: 450 };
    expect(await list.importRows(rows, old, true)).toEqual(summary);
    expect(list.pending).toBe(0);
    expect(onChange).not.toHaveBeenCalled();

    server.log.length = 0;
    expect(await list.importRows(rows, old)).toEqual(summary);
    expect(onChange).toHaveBeenCalledOnce();
    // A single gesture.
    expect(list.pending).toBe(1);
    await settle();
    expect(list.pending).toBe(0);
    const batches = server
      .sent("push")
      .map((message) => message.records as { id: string }[]);
    expect(batches.map((batch) => batch.length)).toEqual([200, 200, 50]);
    expect(batches.flat().map((record) => record.id)).toEqual(ids);
    expect(server.row("suitcases", ids[0]!)).toMatchObject({
      createdAt: old,
      updatedAt: old,
    });
    // Changed after the file was made.
    expect(server.row("suitcases", mine)?.name).toBe("Valise");
    expect(await list.importRows(rows, old)).toMatchObject({ added: 0 });
    expect(list.pending).toBe(0);
  });

  it("gives the lowest free number of the place", async () => {
    const { list } = await openPage();
    const mine = list.saveSuitcase({ name: "A", location: null });
    list.place(mine, "trunk", 0.5, 0.5);
    await settle();
    const [b, c, d] = [newId(), newId(), newId()];
    const rows = [
      suitcaseRow(b, "B"),
      suitcaseRow(c, "C"),
      suitcaseRow(d, "D"),
      placementRow(b, 1),
      placementRow(c, 2),
      placementRow(d, 2),
    ];
    const numbers = () =>
      list.snapshot?.placements.map((one) => one.suitcase.name).join("");
    await list.importRows(rows, Date.now());
    expect(list.snapshot?.placements.map((one) => one.number)).toEqual([
      1, 2, 3, 4,
    ]);
    // C keeps the number of the file.
    expect(numbers()).toBe("ACBD");
    await settle();
    expect(await list.importRows(rows, Date.now() - 10)).toEqual({
      added: 0,
      changed: 0,
      newThings: 0,
    });
    // B takes the place of A, which moves in the same file: nobody is in the way.
    await list.importRows(
      [placementRow(mine, 3), placementRow(b, 1)],
      Date.now() + 1000,
    );
    expect(numbers()).toBe("BCAD");
    await settle();
    expect(list.pending).toBe(0);
  });

  it("refuses a reader", async () => {
    server.first.canWrite = false;
    const { list } = await openPage();
    const rows = [suitcaseRow(newId())];
    await expect(list.importRows(rows, 1000, true)).rejects.toThrow("refused");
  });

  it("refuses a file too large to wait, without writing anything", async () => {
    const { list, connection, storage } = await openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    const [key = ""] = storage.pending;
    const before = storage.getItem(key);
    const rows = Array.from({ length: 6000 }, () => suitcaseRow(newId()));
    await expect(list.importRows(rows, Date.now())).rejects.toThrow("too_many");
    expect(list.pending).toBe(1);
    expect(list.snapshot?.suitcases).toEqual([]);
    expect(storage.getItem(key)).toBe(before);
    connection.restore();
    await settle();
    expect(list.pending).toBe(0);
  });

  it("keeps the rest of a file when the page is closed", async () => {
    const { list, connection, storage } = await openPage();
    connection.drop();
    const rows = Array.from({ length: 300 }, () => suitcaseRow(newId()));
    await list.importRows(rows, Date.now());
    list.stop();
    const after = await openPage(storage);
    expect(after.list.pending).toBe(0);
    expect(server.first.rows.suitcases.size).toBe(300);
  });

  it("reports once that the server has no room", async () => {
    const { list, errors } = await openPage();
    server.maxRows = 200;
    const rows = Array.from({ length: 600 }, () => suitcaseRow(newId()));
    await list.importRows(rows, Date.now());
    await settle();
    expect(errors).toEqual(["too_many"]);
    expect(list.pending).toBe(0);
    expect(list.snapshot?.suitcases).toHaveLength(200);
  });
});

describe("connection", () => {
  it("sends the changes when it is back", async () => {
    const { list, connection, storage } = await openPage();
    connection.drop();
    expect(list.isOnline).toBe(false);
    const id = list.savePerson({ name: "Nina", colorKey: null });
    expect(list.pending).toBe(1);
    expect(storage.pending).toHaveLength(1);
    connection.restore();
    await settle();
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(server.row("persons", id)?.name).toBe("Nina");
  });

  it("knows what was received without an answer", async () => {
    const { list, connection, errors } = await openPage();
    connection.losesNextAnswer = "push";
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    expect(list).toMatchObject({ isOnline: false, pending: 1 });
    connection.restore();
    await settle();
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(server.sent("push")).toHaveLength(1);
    expect(list.snapshot?.persons).toEqual([
      { id, name: "Nina", colorKey: null },
    ]);
    expect(errors).toEqual([]);
  });

  it("does not wait for ever for an answer", async () => {
    const { list, connection } = await openPage();
    connection.gate = new Promise(() => undefined);
    list.savePerson({ name: "Nina", colorKey: null });
    await vi.advanceTimersByTimeAsync(29_000);
    expect(list.isOnline).toBe(true);
    connection.gate = Promise.resolve();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(server.first.rows.persons.size).toBe(1);
  });

  it("keeps the changes of a page closed offline", async () => {
    const before = await openPage();
    before.connection.drop();
    const id = before.list.savePerson({ name: "Nina", colorKey: null });
    before.list.stop();

    const after = await openPage(before.storage);
    expect(after.list.snapshot?.persons[0]?.id).toBe(id);
    expect(server.row("persons", id)?.name).toBe("Nina");
    expect(before.storage.pending).toEqual([]);
  });

  it("still sends the last change after stop", async () => {
    const { list } = await openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    list.stop();
    await settle();
    expect(server.row("persons", id)?.name).toBe("Nina");
    expect(list.pending).toBe(0);
    writeElsewhere("persons", id, { name: "Lina" });
    await list.start();
    expect(list.snapshot?.persons[0]?.name).toBe("Lina");
    expect(list.isOnline).toBe(true);
  });

  it("waits until Home Assistant has started", async () => {
    server.isLoaded = false;
    const { list } = await openPage();
    expect(list).toMatchObject({ snapshot: null, isOnline: false, lost: null });
    expect(() => list.setDeparture(null)).toThrow("disconnected");
    server.isLoaded = true;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(list.isOnline).toBe(true);
    expect(list.snapshot).not.toBeNull();
  });

  it("reads everything again after a restart, and keeps the changes", async () => {
    const { list, connection } = await openPage();
    list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    const nina = list.savePerson({ name: "Nina", colorKey: null });
    // From a backup of the same data.
    server.first.rows.persons.clear();
    server.first.changes = {};
    server.reload();
    connection.restore();
    await settle();
    expect(list.snapshot?.persons.map((one) => one.id)).toEqual([nina]);
    expect(server.row("persons", nina)?.name).toBe("Nina");
  });

  it("forgets the changes made to other data", async () => {
    const { list, connection, storage } = await openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    server.first.spaceId = newId();
    server.reload();
    connection.restore();
    await settle();
    expect(list).toMatchObject({ pending: 0, snapshot: { persons: [] } });
    expect(server.sent("push")).toEqual([]);
    expect(storage.pending).toEqual([]);
  });

  it("notices a reload that nobody announced", async () => {
    const { list } = await openPage();
    server.reload();
    writeElsewhere("persons", newId(), { name: "Tom", colorKey: null });
    await settle();
    expect(list.snapshot?.persons).toEqual([]);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(list.snapshot?.persons).toHaveLength(1);
    writeElsewhere("persons", newId(), { name: "Léa", colorKey: null });
    await settle();
    expect(list.snapshot?.persons).toHaveLength(2);
  });
});

describe("clock", () => {
  it("uses the time of the server", async () => {
    server.advance = -3_600_000;
    const { list, errors } = await openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    expect(errors).toEqual([]);
    expect(server.row("persons", id)?.updatedAt).toBeCloseTo(server.now(), -2);
  });

  it("corrects dates that became wrong while offline", async () => {
    const { list, connection, errors } = await openPage();
    connection.drop();
    vi.setSystemTime(Date.now() + 86_400_000);
    const id = list.savePerson({ name: "Nina", colorKey: null });
    vi.setSystemTime(Date.now() - 86_400_000);
    connection.restore();
    await settle();
    expect(errors).toEqual([]);
    expect(server.row("persons", id)?.updatedAt).toBeLessThanOrEqual(
      server.now(),
    );
  });
});

describe("refusals", () => {
  it("takes back only the refused gesture", async () => {
    const { list, connection, errors, storage } = await openPage();
    const tom = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    list.savePerson({ id: tom, name: "Thomas", colorKey: null });
    list.savePerson({ name: "Nina", colorKey: null });
    server.maxRows = 1;
    connection.restore();
    await settle();
    expect(errors).toEqual(["too_many"]);
    expect(list.snapshot?.persons.map((one) => one.name)).toEqual(["Thomas"]);
    expect(server.row("persons", tom)?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
    expect(storage.pending).toEqual([]);
  });

  it("takes back what a reader can no longer write", async () => {
    const { list, connection, errors } = await openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    server.first.canWrite = false;
    connection.restore();
    await settle();
    expect(errors).toEqual(["refused"]);
    expect(list.snapshot?.persons).toEqual([]);
    expect(list.info.canWrite).toBe(false);
    expect(() => list.savePerson({ name: "Léa", colorKey: null })).toThrow(
      "refused",
    );
    server.first.canWrite = true;
    server.notify();
    await settle();
    expect(list.info.canWrite).toBe(true);
  });

  it("forgets everything when the access is lost, and can come back", async () => {
    const { list, storage } = await openPage();
    list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    server.first.canRead = false;
    server.notify();
    list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    expect(list).toMatchObject({ lost: "access_lost", snapshot: null });
    expect(list.pending).toBe(0);
    expect(storage.pending).toEqual([]);
    expect(() => list.setDeparture(null)).toThrow("access_lost");
    server.first.canRead = true;
    server.notify();
    await settle();
    expect(list.lost).toBeNull();
    expect(list.snapshot?.persons).toHaveLength(1);
  });

  it("stops with another protocol, without losing the changes", async () => {
    const { list, connection, storage } = await openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    server.protocol = 2;
    connection.restore();
    await settle();
    expect(list.lost).toBe("unknown");
    expect(server.sent("push")).toEqual([]);
    expect(storage.pending).toHaveLength(1);
  });
});

describe("deleting and undoing", () => {
  it("clears the owner, then gives the items back", async () => {
    const { list } = await openPage();
    const lea = list.savePerson({ name: "Léa", colorKey: "red" });
    const id = list.saveItem(item({ ownerId: lea }));
    await settle();
    const undo = list.deletePerson(lea);
    expect(list.snapshot).toMatchObject({ persons: [], items: [{ id }] });
    await settle();
    expect(server.row("items", id)?.ownerId).toBeNull();
    expect(server.row("persons", lea)?.name).toBe("");
    undo();
    undo();
    await settle();
    expect(list.snapshot?.items[0]?.owner?.name).toBe("Léa");
    expect(server.row("items", id)?.ownerId).toBe(lea);
  });

  it("does not undo what somebody changed since", async () => {
    const { list } = await openPage();
    const lea = list.savePerson({ name: "Léa", colorKey: null });
    const tom = list.savePerson({ name: "Tom", colorKey: null });
    const id = list.saveItem(item({ ownerId: lea }));
    await settle();
    const undo = list.deletePerson(lea);
    await settle();
    writeElsewhere("items", id, { ownerId: tom, name: "Gilet" });
    await settle();
    undo();
    expect(list.snapshot?.items[0]).toMatchObject({
      name: "Gilet",
      owner: { name: "Tom" },
    });
    expect(list.snapshot?.persons).toHaveLength(2);
  });

  it("empties a deleted suitcase, then fills it again", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: "Coffre" });
    const other = list.saveSuitcase({ name: "Valise", location: null });
    const id = list.saveItem(item({ plannedSuitcaseId: bag }));
    list.pack(id, bag, 2);
    list.place(bag, "trunk", 0.5, 0.5);
    await settle();
    const undo = list.deleteSuitcase(bag);
    await settle();
    expect(
      server.row("itemSuitcases", linkId(id, bag))?.deletedAt,
    ).not.toBeNull();
    expect(server.row("trunkPlacements", bag)?.deletedAt).not.toBeNull();
    expect(server.row("items", id)?.plannedSuitcaseId).toBeNull();
    // The number 1 is free: somebody takes it.
    list.place(other, "trunk", 0, 0);
    undo();
    await settle();
    expect(list.snapshot).toMatchObject({
      suitcases: [{ id: bag, location: "Coffre" }, { id: other }],
      placements: [
        { suitcase: { id: other }, number: 1 },
        { suitcase: { id: bag }, number: 2, x: 0.5 },
      ],
      items: [{ packedQuantity: 2, plannedSuitcase: { id: bag } }],
    });
  });

  it("gives an item back to its suitcase and its reminder", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(item());
    list.pack(id, bag, 1);
    const alarm = list.saveReminder(reminder({ itemIds: [id] }));
    await settle();
    const undo = list.deleteItem(id);
    await settle();
    expect(list.snapshot).toMatchObject({
      items: [],
      reminders: [{ items: [] }],
    });
    expect(
      server.row("reminderItems", linkId(alarm, id))?.deletedAt,
    ).not.toBeNull();
    undo();
    await settle();
    expect(list.snapshot).toMatchObject({
      items: [{ packedQuantity: 1 }],
      reminders: [{ items: [{ id }] }],
    });
  });

  it("does not pack an item back in a suitcase that is gone", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(item({ plannedSuitcaseId: bag }));
    list.pack(id, bag, 1);
    const undo = list.deleteItem(id);
    list.deleteSuitcase(bag);
    undo();
    await settle();
    expect(server.row("items", id)).toMatchObject({
      deletedAt: null,
      plannedSuitcaseId: null,
    });
    // The server counts the links without looking at the suitcases.
    expect(
      server.row("itemSuitcases", linkId(id, bag))?.deletedAt,
    ).not.toBeNull();
  });

  it("undoes the last quantity only", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(item());
    const quantity = () => list.snapshot?.items[0]?.packedQuantity;
    const undoFirst = list.pack(id, bag, 1);
    const undoSecond = list.pack(id, bag, 2);
    undoSecond();
    expect(quantity()).toBe(1);
    undoFirst();
    expect(quantity()).toBe(0);
    await settle();
    expect(list.pending).toBe(0);
  });
});

describe("loose items", () => {
  it("has a suitcase of its own", async () => {
    const { list } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const draft = item({ name: "Poussette", plannedQuantity: 1 });
    const id = list.saveItem(draft);
    list.pack(id, bag, 1);
    list.saveItem({ ...draft, id, isLoose: true });
    list.place(id, "trunk", 0, 0);
    await settle();
    expect(list.snapshot).toMatchObject({
      suitcases: [{ id: bag }],
      loose: [{ id, name: "Poussette" }],
      placements: [{ suitcase: { id } }],
      items: [{ isLoose: true, packed: [{ suitcase: { id }, quantity: 1 }] }],
    });
    // Without the field, it stays loose; its suitcase follows the name.
    list.saveItem({ ...draft, id, name: "Trottinette" });
    expect(list.snapshot?.loose?.[0]?.name).toBe("Trottinette");
    const undo = list.deleteItem(id);
    expect(list.snapshot).toMatchObject({ loose: [], placements: [] });
    undo();
    expect(list.snapshot).toMatchObject({
      loose: [{ id }],
      placements: [{ suitcase: { id } }],
      items: [{ packedQuantity: 1 }],
    });
    list.saveItem({ ...draft, id, isLoose: false });
    expect(list.snapshot).toMatchObject({
      loose: [],
      suitcases: [{ id: bag }],
      items: [{ isLoose: false, packed: [] }],
    });
    await settle();
    expect(list.pending).toBe(0);
  });
});

describe("reminders", () => {
  it("changes its identifier to ring only if something is missing", async () => {
    const { list } = await openPage();
    const socks = list.saveItem(item());
    const id = list.saveReminder(reminder({ itemIds: [socks] }));
    expect(id[14]).toBe("4");
    list.setReminderDone(id, true);
    const draft = reminder({ onlyIfMissing: true, itemIds: [socks] });
    const other = list.saveReminder({ ...draft, id });
    expect(other[14]).toBe("8");
    await settle();
    expect(server.row("reminders", id)).toMatchObject({ label: "" });
    expect(server.row("reminders", id)?.deletedAt).not.toBeNull();
    expect(list.snapshot?.reminders).toMatchObject([
      { id: other, onlyIfMissing: true, isDone: true, items: [{ id: socks }] },
    ]);
    // Same kind: same identifier. Another moment: it rings again.
    const moved = { ...draft, minutesBeforeDeparture: 30, itemIds: [] };
    expect(list.saveReminder({ ...moved, id: other, label: "" })).toBe(other);
    expect(list.snapshot?.reminders).toMatchObject([
      { isDone: false, items: [], label: "" },
    ]);
  });

  it("sorts them as they ring", async () => {
    const { list } = await openPage();
    list.saveReminder(reminder({ label: "B" }));
    list.saveReminder(
      reminder({
        label: "C",
        minutesBeforeDeparture: null,
        scheduledAt: "2026-07-10T09:30:00",
      }),
    );
    list.saveReminder(reminder({ label: "A", minutesBeforeDeparture: 1440 }));
    const labels = () => list.snapshot?.reminders.map((one) => one.label);
    expect(labels()).toEqual(["C", "A", "B"]);
    list.setDeparture("2026-07-10T10:00");
    expect(labels()).toEqual(["A", "B", "C"]);
    list.setDeparture(null);
    expect(list.snapshot?.departure).toBeNull();
    await settle();
    expect(list.pending).toBe(0);
  });
});

describe("car", () => {
  it("gives the lowest free number of each place", async () => {
    const { list } = await openPage();
    const bags = ["A", "B", "C"].map((name) =>
      list.saveSuitcase({ name, location: null }),
    ) as [string, string, string];
    for (const bag of bags) list.place(bag, "trunk", 0.2, 0.2);
    const numbers = () =>
      list.snapshot?.placements.map((one) => [
        one.place,
        one.number,
        one.suitcase.name,
      ]);
    list.unplace(bags[0]);
    list.place(bags[2], "roofBox", 2, -1);
    expect(numbers()).toEqual([
      ["trunk", 2, "B"],
      ["roofBox", 1, "C"],
    ]);
    expect(list.snapshot?.placements[1]).toMatchObject({ x: 1, y: 0 });
    list.place(bags[0], "trunk", 0, 0);
    // Moved in the same place: it keeps its number.
    list.place(bags[1], "trunk", 0.9, 0.9);
    expect(numbers()?.map(([, number]) => number)).toEqual([1, 2, 1]);
    await settle();
    expect(list.pending).toBe(0);
  });

  it("sends the image before its row, and replaces the old one", async () => {
    const { list, reduce } = await openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    list.place(bag, "trunk", 0.5, 0.5);
    await list.setPhoto("trunk", new Blob(["x"]), true);
    await settle();
    const first = list.snapshot!.photos.trunk!.id;
    expect(reduce).toHaveBeenCalledOnce();
    const commands = server.log.map((message) => message.type);
    expect(commands.indexOf("suitcase_list/put_photo")).toBeLessThan(
      commands.lastIndexOf("suitcase_list/push"),
    );
    expect(list.snapshot?.placements).toHaveLength(1);

    const tom = await openPage(new FakeStorage(), "tom");
    const image = await tom.list.photo(first);
    expect(new Uint8Array(await image!.arrayBuffer())).toEqual(JPEG);
    await tom.list.photo(first);
    expect(server.sent("get_photo")).toHaveLength(1);

    await list.setPhoto("trunk", new Blob(["y"]), false);
    await settle();
    expect(tom.list.snapshot?.photos.trunk?.id).not.toBe(first);
    expect(tom.list.snapshot?.placements).toEqual([]);
    expect(server.row("trunkPhotos", first)?.deletedAt).not.toBeNull();
    expect(await list.photo(newId())).toBeNull();
    await list.deletePhoto("trunk");
    expect(list.snapshot?.photos).toEqual({});
  });

  it("never writes the row of an image that was not received", async () => {
    const { list, connection } = await openPage();
    connection.drop();
    await expect(list.setPhoto("car", new Blob(), true)).rejects.toThrow(
      "disconnected",
    );
    await expect(list.photo(newId())).rejects.toThrow("disconnected");
    connection.restore();
    await settle();
    expect(server.first.rows.trunkPhotos.size).toBe(0);
    expect(list.snapshot?.photos).toEqual({});
  });
});
