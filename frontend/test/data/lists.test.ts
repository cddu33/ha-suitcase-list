import { expect, it, vi } from "vitest";
import { settle, World } from "../helpers/pages";
import { FIRST } from "../helpers/server";

const world = new World();

it("follows the lists, their names and their rights", async () => {
  const { lists } = world.openLists();
  expect(lists.all).toBeNull();
  await lists.start();
  expect(lists.all).toEqual([
    {
      id: FIRST,
      name: null,
      isRestricted: false,
      canWrite: true,
      canManage: true,
    },
  ]);
  expect(lists.canCreate).toBe(true);
  const onChange = vi.fn();
  lists.addEventListener("change", onChange);
  const id = await lists.create("Ski", true);
  await settle();
  expect(onChange).toHaveBeenCalled();
  expect(lists.all?.map((list) => list.id)).toEqual([FIRST, id]);

  const list = lists.open(id);
  expect(lists.open(id)).toBe(list);
  await list.start();
  await lists.rename(id, "Neige");
  await settle();
  expect(list.info.name).toBe("Neige");

  await lists.setAccess(id, true, ["nina"], []);
  await settle();
  expect(await lists.users(id)).toEqual({
    users: [{ id: "nina", name: "Nina", canWrite: true }],
    editors: ["nina"],
    viewers: [],
  });

  await lists.remove(id);
  await settle();
  expect(lists.all).toHaveLength(1);
  await expect(lists.remove(FIRST)).rejects.toThrow("refused");
  await expect(lists.rename(id, "Mer")).rejects.toThrow("refused");
  await expect(lists.create(" ", false)).rejects.toThrow("invalid");
});

it("empties a list on all the pages, with what they had not sent", async () => {
  const mine = world.openLists();
  const other = world.openLists();
  const [list, seen] = [mine.lists.open(FIRST), other.lists.open(FIRST)];
  await Promise.all([mine.lists.start(), list.start(), seen.start()]);
  list.savePerson({ name: "Tom", colorKey: null });
  await settle();
  expect(seen.snapshot?.persons).toHaveLength(1);
  other.connection.drop();
  seen.savePerson({ name: "Nina", colorKey: null });

  await mine.lists.reset(FIRST);
  await settle();
  expect(list.snapshot?.persons).toEqual([]);
  other.connection.restore();
  await settle();
  expect(seen.snapshot?.persons).toEqual([]);
  expect(seen.pending).toBe(0);
  expect(world.server.first.rows.persons.size).toBe(0);

  seen.savePerson({ name: "Zoe", colorKey: null });
  await settle();
  expect(list.snapshot?.persons.map(({ name }) => name)).toEqual(["Zoe"]);
});

it("keeps the changes of each list apart", async () => {
  const { lists, connection, storage } = world.openLists();
  await lists.start();
  const id = await lists.create("Ski", false);
  const [first, second] = [lists.open(FIRST), lists.open(id)];
  await Promise.all([first.start(), second.start()]);
  first.savePerson({ name: "Tom", colorKey: null });
  await settle();
  expect(first.snapshot?.persons).toHaveLength(1);
  expect(second.snapshot?.persons).toEqual([]);

  // Closed, then taken away from this user: nothing stays in the browser.
  connection.drop();
  first.savePerson({ name: "Nina", colorKey: null });
  second.savePerson({ name: "Nina", colorKey: null });
  first.stop();
  second.stop();
  expect(storage.pending).toHaveLength(2);
  world.server.lists.get(id)!.canRead = false;
  connection.restore();
  await settle();
  expect(storage.pending).toEqual([expect.stringContaining(FIRST)]);
});

it("hears about the lists again after an interruption", async () => {
  const { lists, connection } = world.openLists();
  world.server.isLoaded = false;
  await lists.start();
  expect(lists.all).toBeNull();
  world.server.isLoaded = true;
  await vi.advanceTimersByTimeAsync(1_000);
  expect(lists.all).toHaveLength(1);
  connection.drop();
  world.server.addList("0".repeat(32), "Mer");
  connection.restore();
  await settle();
  expect(lists.all).toHaveLength(2);
  expect(world.server.listeners.size).toBe(1);
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(world.server.listeners.size).toBe(1);
});
