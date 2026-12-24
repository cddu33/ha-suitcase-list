import { describe, expect, it, vi } from "vitest";
import { linkId, newId } from "../../src/data/rows";
import { itemDraft, reminderDraft, settle, World } from "../helpers/pages";

const world = new World();

describe("reading and writing", () => {
  it("shows a change at once, then to the others", async () => {
    const lea = await world.openPage();
    const tom = await world.openPage();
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
    const { list } = await world.openPage();
    list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    world.server.log.length = 0;
    world.writeElsewhere("persons", newId(), { name: "Tom", colorKey: null });
    await settle();
    expect(list.snapshot?.persons.map((one) => one.name)).toEqual([
      "Nina",
      "Tom",
    ]);
    const [fetch, ...others] = world.server.sent("fetch");
    expect(others).toEqual([]);
    expect(fetch).toMatchObject({ collection: "persons" });
    expect(fetch?.after).toBeGreaterThan(0);
  });

  it("does nothing when nothing changed", async () => {
    const { list } = await world.openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    list.savePerson({ id, name: "Nina", colorKey: null });
    expect(list.pending).toBe(0);
  });

  it("counts what is packed, and sorts", async () => {
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const second = list.saveItem(itemDraft({ name: "écharpe" }));
    list.saveItem(itemDraft({ name: "Zèbre" }));
    list.saveItem(itemDraft({ name: "Ecran" }));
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
      world.server.row("itemSuitcases", linkId(second, bag))?.deletedAt,
    ).not.toBeNull();
  });

  it("refuses wrong values before anything is written", async () => {
    const { list } = await world.openPage();
    const wrong = [
      () => list.savePerson({ name: "  ", colorKey: null }),
      () => list.savePerson({ name: "x".repeat(41), colorKey: null }),
      () => list.saveItem(itemDraft({ plannedQuantity: 0 })),
      () => list.saveItem(itemDraft({ nameIsCustom: false })),
      () => list.saveReminder(reminderDraft({ label: "" })),
      () =>
        list.saveReminder(reminderDraft({ scheduledAt: "2026-07-01T10:00" })),
      () => list.setDeparture("2026-02-30T10:00"),
    ];
    for (const action of wrong) expect(action).toThrow("invalid");
    expect(() => list.pack(newId(), newId(), 1)).toThrow("refused");
    expect(list.pending).toBe(0);
  });

  it("sends more than one batch", async () => {
    const { list, connection } = await world.openPage();
    connection.drop();
    for (let i = 0; i < 450; i++)
      list.saveItem(itemDraft({ name: `Pull ${i}` }));
    connection.restore();
    await settle();
    expect(list.pending).toBe(0);
    expect(world.server.first.rows.items.size).toBe(450);
    expect(world.server.sent("push")).toHaveLength(3);
  });
});

describe("several devices", () => {
  it("shows the newer version of the server", async () => {
    const { list, errors } = await world.openPage();
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    // Both change it before hearing about the other.
    world.writeElsewhere("persons", id, { name: "Thomas" }, { later: 5000 });
    list.savePerson({ id, name: "Tommy", colorKey: null });
    await settle();
    expect(list.snapshot?.persons[0]?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
    expect(errors).toEqual([]);
  });

  it("keeps its own newer version", async () => {
    const { list, connection } = await world.openPage();
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    world.writeElsewhere("persons", id, { name: "Thomas" });
    await vi.advanceTimersByTimeAsync(1000);
    list.savePerson({ id, name: "Tommy", colorKey: null });
    connection.restore();
    await settle();
    expect(list.snapshot?.persons[0]?.name).toBe("Tommy");
    expect(world.server.row("persons", id)?.name).toBe("Tommy");
  });

  it("ignores what refers to something deleted elsewhere", async () => {
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const lea = list.savePerson({ name: "Léa", colorKey: null });
    const id = list.saveItem(
      itemDraft({ ownerId: lea, plannedSuitcaseId: bag }),
    );
    list.pack(id, bag, 1);
    list.place(bag, "trunk", 0, 0);
    await settle();
    const erased = { name: "" };
    world.writeElsewhere("suitcases", bag, erased, { isDeleted: true });
    world.writeElsewhere("persons", lea, erased, { isDeleted: true });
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
    const { list, connection } = await world.openPage();
    let letGo = () => undefined as void;
    connection.gate = new Promise((resolve) => (letGo = resolve));
    const id = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    list.savePerson({ id, name: "Thomas", colorKey: null });
    letGo();
    await settle();
    expect(world.server.row("persons", id)?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
  });
});

describe("connection", () => {
  it("sends the changes when it is back", async () => {
    const { list, connection, storage } = await world.openPage();
    connection.drop();
    expect(list.isOnline).toBe(false);
    const id = list.savePerson({ name: "Nina", colorKey: null });
    expect(list.pending).toBe(1);
    expect(storage.pending).toHaveLength(1);
    connection.restore();
    await settle();
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(world.server.row("persons", id)?.name).toBe("Nina");
  });

  it("knows what was received without an answer", async () => {
    const { list, connection, errors } = await world.openPage();
    connection.losesNextAnswer = "push";
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    expect(list).toMatchObject({ isOnline: false, pending: 1 });
    connection.restore();
    await settle();
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(world.server.sent("push")).toHaveLength(1);
    expect(list.snapshot?.persons).toEqual([
      { id, name: "Nina", colorKey: null },
    ]);
    expect(errors).toEqual([]);
  });

  it("does not wait for ever for an answer", async () => {
    const { list, connection } = await world.openPage();
    connection.gate = new Promise(() => undefined);
    list.savePerson({ name: "Nina", colorKey: null });
    await vi.advanceTimersByTimeAsync(29_000);
    expect(list.isOnline).toBe(true);
    connection.gate = Promise.resolve();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(list).toMatchObject({ isOnline: true, pending: 0 });
    expect(world.server.first.rows.persons.size).toBe(1);
  });

  it("keeps the changes of a page closed offline", async () => {
    const before = await world.openPage();
    before.connection.drop();
    const id = before.list.savePerson({ name: "Nina", colorKey: null });
    before.list.stop();

    const after = await world.openPage(before.storage);
    expect(after.list.snapshot?.persons[0]?.id).toBe(id);
    expect(world.server.row("persons", id)?.name).toBe("Nina");
    expect(before.storage.pending).toEqual([]);
  });

  it("still sends the last change after stop", async () => {
    const { list } = await world.openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    list.stop();
    await settle();
    expect(world.server.row("persons", id)?.name).toBe("Nina");
    expect(list.pending).toBe(0);
    world.writeElsewhere("persons", id, { name: "Lina" });
    await list.start();
    expect(list.snapshot?.persons[0]?.name).toBe("Lina");
    expect(list.isOnline).toBe(true);
  });

  it("waits until Home Assistant has started", async () => {
    world.server.isLoaded = false;
    const { list } = await world.openPage();
    expect(list).toMatchObject({ snapshot: null, isOnline: false, lost: null });
    expect(() => list.setDeparture(null)).toThrow("disconnected");
    world.server.isLoaded = true;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(list.isOnline).toBe(true);
    expect(list.snapshot).not.toBeNull();
  });

  it("reads everything again after a restart, and keeps the changes", async () => {
    const { list, connection } = await world.openPage();
    list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    const nina = list.savePerson({ name: "Nina", colorKey: null });
    // From a backup of the same data.
    world.server.first.rows.persons.clear();
    world.server.first.changes = {};
    world.server.reload();
    connection.restore();
    await settle();
    expect(list.snapshot?.persons.map((one) => one.id)).toEqual([nina]);
    expect(world.server.row("persons", nina)?.name).toBe("Nina");
  });

  it("forgets the changes made to other data", async () => {
    const { list, connection, storage } = await world.openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    world.server.first.spaceId = newId();
    world.server.reload();
    connection.restore();
    await settle();
    expect(list).toMatchObject({ pending: 0, snapshot: { persons: [] } });
    expect(world.server.sent("push")).toEqual([]);
    expect(storage.pending).toEqual([]);
  });

  it("notices a reload that nobody announced", async () => {
    const { list } = await world.openPage();
    world.server.reload();
    world.writeElsewhere("persons", newId(), { name: "Tom", colorKey: null });
    await settle();
    expect(list.snapshot?.persons).toEqual([]);
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    expect(list.snapshot?.persons).toHaveLength(1);
    world.writeElsewhere("persons", newId(), { name: "Léa", colorKey: null });
    await settle();
    expect(list.snapshot?.persons).toHaveLength(2);
  });
});

describe("clock", () => {
  it("uses the time of the server", async () => {
    world.server.advance = -3_600_000;
    const { list, errors } = await world.openPage();
    const id = list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    expect(errors).toEqual([]);
    expect(world.server.row("persons", id)?.updatedAt).toBeCloseTo(
      world.server.now(),
      -2,
    );
  });

  it("corrects dates that became wrong while offline", async () => {
    const { list, connection, errors } = await world.openPage();
    connection.drop();
    vi.setSystemTime(Date.now() + 86_400_000);
    const id = list.savePerson({ name: "Nina", colorKey: null });
    vi.setSystemTime(Date.now() - 86_400_000);
    connection.restore();
    await settle();
    expect(errors).toEqual([]);
    expect(world.server.row("persons", id)?.updatedAt).toBeLessThanOrEqual(
      world.server.now(),
    );
  });
});

describe("refusals", () => {
  it("takes back only the refused gesture", async () => {
    const { list, connection, errors, storage } = await world.openPage();
    const tom = list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    connection.drop();
    list.savePerson({ id: tom, name: "Thomas", colorKey: null });
    list.savePerson({ name: "Nina", colorKey: null });
    world.server.maxRows = 1;
    connection.restore();
    await settle();
    expect(errors).toEqual(["too_many"]);
    expect(list.snapshot?.persons.map((one) => one.name)).toEqual(["Thomas"]);
    expect(world.server.row("persons", tom)?.name).toBe("Thomas");
    expect(list.pending).toBe(0);
    expect(storage.pending).toEqual([]);
  });

  it("takes back what a reader can no longer write", async () => {
    const { list, connection, errors } = await world.openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    world.server.first.canWrite = false;
    connection.restore();
    await settle();
    expect(errors).toEqual(["refused"]);
    expect(list.snapshot?.persons).toEqual([]);
    expect(list.info.canWrite).toBe(false);
    expect(() => list.savePerson({ name: "Léa", colorKey: null })).toThrow(
      "refused",
    );
    world.server.first.canWrite = true;
    world.server.notify();
    await settle();
    expect(list.info.canWrite).toBe(true);
  });

  it("forgets everything when the access is lost, and can come back", async () => {
    const { list, storage } = await world.openPage();
    list.savePerson({ name: "Nina", colorKey: null });
    await settle();
    world.server.first.canRead = false;
    world.server.notify();
    list.savePerson({ name: "Tom", colorKey: null });
    await settle();
    expect(list).toMatchObject({ lost: "access_lost", snapshot: null });
    expect(list.pending).toBe(0);
    expect(storage.pending).toEqual([]);
    expect(() => list.setDeparture(null)).toThrow("access_lost");
    world.server.first.canRead = true;
    world.server.notify();
    await settle();
    expect(list.lost).toBeNull();
    expect(list.snapshot?.persons).toHaveLength(1);
  });

  it("stops with another protocol, without losing the changes", async () => {
    const { list, connection, storage } = await world.openPage();
    connection.drop();
    list.savePerson({ name: "Nina", colorKey: null });
    world.server.protocol = 2;
    connection.restore();
    await settle();
    expect(list.lost).toBe("unknown");
    expect(world.server.sent("push")).toEqual([]);
    expect(storage.pending).toHaveLength(1);
  });
});
