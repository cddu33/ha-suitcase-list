import { beforeEach, describe, expect, it, vi } from "vitest";
import { linkId, newId } from "../../src/data/rows";
import type { ImportedRow } from "../../src/data/types";
import { readExport } from "../../src/transfer/file";
import { settle, World } from "../helpers/pages";
import { exportedFile, id, toBytes } from "../helpers/samples";

const world = new World();

describe("the rows of a file", () => {
  let file: ReturnType<typeof exportedFile>;
  beforeEach(() => {
    file = exportedFile();
  });
  const pull = id(3);
  const bag = id(2);

  async function open() {
    const { list } = await world.openPage();
    const bringIn = async (dryRun = false) => {
      const { rows, exportedAt } = await readExport(toBytes(file));
      return list.importRows(rows, exportedAt, dryRun);
    };
    const item = (name: string) =>
      list.snapshot?.items.find((one) => one.name === name);
    return { list, bringIn, item };
  }

  it("creates nothing the second time", async () => {
    const { list, bringIn, item } = await open();
    expect(await bringIn(true)).toMatchObject({ newThings: 5 });
    expect(list.snapshot?.items).toEqual([]);
    await bringIn();
    expect(item("Pull")).toMatchObject({
      packedQuantity: 1,
      owner: { name: "Léa" },
    });
    expect(await bringIn()).toEqual({ added: 0, changed: 0, newThings: 0 });
  });

  it("keeps what changed here since, and replaces what is older", async () => {
    const { list, bringIn, item } = await open();
    const { exportedAt } = file;
    file.exportedAt = "2026-06-10T10:00:00.000Z";
    file.items[0]!.plannedQuantity = 9;
    await bringIn();
    list.saveSuitcase({ id: bag, name: "Nouveau nom", location: null });
    file.exportedAt = exportedAt;
    file.items[0]!.plannedQuantity = 2;
    expect(await bringIn()).toEqual({ added: 0, changed: 1, newThings: 0 });
    expect(item("Pull")?.plannedQuantity).toBe(2);
    expect(list.snapshot?.suitcases[0]?.name).toBe("Nouveau nom");
  });

  it("brings back what was deleted, not what was only unpacked", async () => {
    const { list, bringIn, item } = await open();
    await bringIn();
    list.pack(pull, bag, 0);
    expect(await bringIn()).toMatchObject({ added: 0 });
    list.deleteItem(pull);
    expect(await bringIn()).toMatchObject({ newThings: 1 });
    expect(item("Pull")?.packedQuantity).toBe(1);
    await settle();
    // The server would have kept the deletion otherwise.
    expect(world.server.row("items", pull)?.deletedAt).toBeNull();
  });

  it("never leaves half a link", async () => {
    const { bringIn } = await open();
    file.persons = [];
    file.suitcases = [];
    await bringIn();
    await settle();
    expect(world.server.row("items", pull)?.ownerId).toBeNull();
    expect(world.server.row("trunkPlacements", bag)).toBeUndefined();
    expect(world.server.row("itemSuitcases", linkId(pull, bag))).toBe(
      undefined,
    );
  });

  it("are never in the future", async () => {
    const { bringIn } = await open();
    file.exportedAt = "2090-01-01T00:00:00.000Z";
    await bringIn();
    const now = Date.now();
    await settle();
    expect(world.server.row("items", pull)?.updatedAt).toBe(now);
  });
});

describe("writing them", () => {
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
    const { list } = await world.openPage();
    const old = Date.now() - 86_400_000;
    const ids = Array.from({ length: 450 }, newId);
    const rows = ids.map((id) => suitcaseRow(id));
    const onChange = vi.fn();
    list.addEventListener("change", onChange);
    const summary = { added: 450, changed: 0, newThings: 450 };
    expect(await list.importRows(rows, old, true)).toEqual(summary);
    expect(list.pending).toBe(0);
    expect(onChange).not.toHaveBeenCalled();

    world.server.log.length = 0;
    expect(await list.importRows(rows, old)).toEqual(summary);
    expect(onChange).toHaveBeenCalledOnce();
    // A single gesture.
    expect(list.pending).toBe(1);
    await settle();
    expect(list.pending).toBe(0);
    const batches = world.server
      .sent("push")
      .map((message) => message.records as { id: string }[]);
    expect(batches.map((batch) => batch.length)).toEqual([200, 200, 50]);
    expect(batches.flat().map((record) => record.id)).toEqual(ids);
    expect(world.server.row("suitcases", ids[0]!)).toMatchObject({
      createdAt: old,
      updatedAt: old,
    });
  });

  it("gives the lowest free number of the place", async () => {
    const { list } = await world.openPage();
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
    world.server.first.canWrite = false;
    const { list } = await world.openPage();
    const rows = [suitcaseRow(newId())];
    await expect(list.importRows(rows, 1000, true)).rejects.toThrow("refused");
  });

  it("refuses a file too large to wait, without writing anything", async () => {
    const { list, connection, storage } = await world.openPage();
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
    const { list, connection, storage } = await world.openPage();
    connection.drop();
    const rows = Array.from({ length: 300 }, () => suitcaseRow(newId()));
    await list.importRows(rows, Date.now());
    list.stop();
    const after = await world.openPage(storage);
    expect(after.list.pending).toBe(0);
    expect(world.server.first.rows.suitcases.size).toBe(300);
  });

  it("reports once that the server has no room", async () => {
    const { list, errors } = await world.openPage();
    world.server.maxRows = 200;
    const rows = Array.from({ length: 600 }, () => suitcaseRow(newId()));
    await list.importRows(rows, Date.now());
    await settle();
    expect(errors).toEqual(["too_many"]);
    expect(list.pending).toBe(0);
    expect(list.snapshot?.suitcases).toHaveLength(200);
  });
});
