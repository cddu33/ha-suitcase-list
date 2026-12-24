import { describe, expect, it } from "vitest";
import { linkId, newId } from "../../src/data/rows";
import {
  itemDraft,
  JPEG,
  reminderDraft,
  settle,
  World,
} from "../helpers/pages";

const world = new World();

describe("deleting and undoing", () => {
  it("clears the owner, then gives the items back", async () => {
    const { list } = await world.openPage();
    const lea = list.savePerson({ name: "Léa", colorKey: "red" });
    const id = list.saveItem(itemDraft({ ownerId: lea }));
    await settle();
    const undo = list.deletePerson(lea);
    expect(list.snapshot).toMatchObject({ persons: [], items: [{ id }] });
    await settle();
    expect(world.server.row("items", id)?.ownerId).toBeNull();
    expect(world.server.row("persons", lea)?.name).toBe("");
    undo();
    undo();
    await settle();
    expect(list.snapshot?.items[0]?.owner?.name).toBe("Léa");
    expect(world.server.row("items", id)?.ownerId).toBe(lea);
  });

  it("does not undo what somebody changed since", async () => {
    const { list } = await world.openPage();
    const lea = list.savePerson({ name: "Léa", colorKey: null });
    const tom = list.savePerson({ name: "Tom", colorKey: null });
    const id = list.saveItem(itemDraft({ ownerId: lea }));
    await settle();
    const undo = list.deletePerson(lea);
    await settle();
    world.writeElsewhere("items", id, { ownerId: tom, name: "Gilet" });
    await settle();
    undo();
    expect(list.snapshot?.items[0]).toMatchObject({
      name: "Gilet",
      owner: { name: "Tom" },
    });
    expect(list.snapshot?.persons).toHaveLength(2);
  });

  it("empties a deleted suitcase, then fills it again", async () => {
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: "Coffre" });
    const other = list.saveSuitcase({ name: "Valise", location: null });
    const id = list.saveItem(itemDraft({ plannedSuitcaseId: bag }));
    list.pack(id, bag, 2);
    list.place(bag, "trunk", 0.5, 0.5);
    await settle();
    const undo = list.deleteSuitcase(bag);
    await settle();
    expect(
      world.server.row("itemSuitcases", linkId(id, bag))?.deletedAt,
    ).not.toBeNull();
    expect(world.server.row("trunkPlacements", bag)?.deletedAt).not.toBeNull();
    expect(world.server.row("items", id)?.plannedSuitcaseId).toBeNull();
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
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(itemDraft());
    list.pack(id, bag, 1);
    const alarm = list.saveReminder(reminderDraft({ itemIds: [id] }));
    await settle();
    const undo = list.deleteItem(id);
    await settle();
    expect(list.snapshot).toMatchObject({
      items: [],
      reminders: [{ items: [] }],
    });
    expect(
      world.server.row("reminderItems", linkId(alarm, id))?.deletedAt,
    ).not.toBeNull();
    undo();
    await settle();
    expect(list.snapshot).toMatchObject({
      items: [{ packedQuantity: 1 }],
      reminders: [{ items: [{ id }] }],
    });
  });

  it("does not pack an item back in a suitcase that is gone", async () => {
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(itemDraft({ plannedSuitcaseId: bag }));
    list.pack(id, bag, 1);
    const undo = list.deleteItem(id);
    list.deleteSuitcase(bag);
    undo();
    await settle();
    expect(world.server.row("items", id)).toMatchObject({
      deletedAt: null,
      plannedSuitcaseId: null,
    });
    // The server counts the links without looking at the suitcases.
    expect(
      world.server.row("itemSuitcases", linkId(id, bag))?.deletedAt,
    ).not.toBeNull();
  });

  it("undoes the last quantity only", async () => {
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const id = list.saveItem(itemDraft());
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
    const { list } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    const draft = itemDraft({ name: "Poussette", plannedQuantity: 1 });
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
    const { list } = await world.openPage();
    const socks = list.saveItem(itemDraft());
    const id = list.saveReminder(reminderDraft({ itemIds: [socks] }));
    expect(id[14]).toBe("4");
    list.setReminderDone(id, true);
    const draft = reminderDraft({ onlyIfMissing: true, itemIds: [socks] });
    const other = list.saveReminder({ ...draft, id });
    expect(other[14]).toBe("8");
    await settle();
    expect(world.server.row("reminders", id)).toMatchObject({ label: "" });
    expect(world.server.row("reminders", id)?.deletedAt).not.toBeNull();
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

  it("keeps the users to remind, also after an undo", async () => {
    const { list } = await world.openPage();
    const [lea, tom] = ["a", "b"].map((digit) => digit.repeat(32)) as [
      string,
      string,
    ];
    const draft = reminderDraft({ userIds: [lea, tom] });
    const id = list.saveReminder(draft);
    list.saveReminder({ ...draft, id, userIds: [tom] });
    const undo = list.deleteReminder(id);
    undo();
    await settle();
    expect(list.pending).toBe(0);
    const { list: other } = await world.openPage();
    expect(other.snapshot?.reminders).toMatchObject([{ id, userIds: [tom] }]);
  });

  it("sorts them as they ring", async () => {
    const { list } = await world.openPage();
    list.saveReminder(reminderDraft({ label: "B" }));
    list.saveReminder(
      reminderDraft({
        label: "C",
        minutesBeforeDeparture: null,
        scheduledAt: "2026-07-10T09:30:00",
      }),
    );
    list.saveReminder(
      reminderDraft({ label: "A", minutesBeforeDeparture: 1440 }),
    );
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
    const { list } = await world.openPage();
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
    const { list, reduce } = await world.openPage();
    const bag = list.saveSuitcase({ name: "Sac", location: null });
    list.place(bag, "trunk", 0.5, 0.5);
    await list.setPhoto("trunk", new Blob(["x"]), true);
    await settle();
    const first = list.snapshot!.photos.trunk!.id;
    expect(reduce).toHaveBeenCalledOnce();
    const commands = world.server.log.map((message) => message.type);
    expect(commands.indexOf("suitcase_list/put_photo")).toBeLessThan(
      commands.lastIndexOf("suitcase_list/push"),
    );
    expect(list.snapshot?.placements).toHaveLength(1);

    const tom = await world.openPage();
    const image = await tom.list.photo(first);
    expect(new Uint8Array(await image!.arrayBuffer())).toEqual(JPEG);
    await tom.list.photo(first);
    expect(world.server.sent("get_photo")).toHaveLength(1);

    await list.setPhoto("trunk", new Blob(["y"]), false);
    await settle();
    expect(tom.list.snapshot?.photos.trunk?.id).not.toBe(first);
    expect(tom.list.snapshot?.placements).toEqual([]);
    expect(world.server.row("trunkPhotos", first)?.deletedAt).not.toBeNull();
    expect(await list.photo(newId())).toBeNull();
    await list.deletePhoto("trunk");
    expect(list.snapshot?.photos).toEqual({});
  });

  it("never writes the row of an image that was not received", async () => {
    const { list, connection } = await world.openPage();
    connection.drop();
    await expect(list.setPhoto("car", new Blob(), true)).rejects.toThrow(
      "disconnected",
    );
    await expect(list.photo(newId())).rejects.toThrow("disconnected");
    connection.restore();
    await settle();
    expect(world.server.first.rows.trunkPhotos.size).toBe(0);
    expect(list.snapshot?.photos).toEqual({});
  });
});
