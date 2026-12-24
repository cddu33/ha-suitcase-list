import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BrowserStore } from "../../src/data/browser-store";
import { SyncedLists } from "../../src/data/lists";
import { FakeConnection, FakeServer, FakeStorage, FIRST } from "./fake-server";

let server: FakeServer;
let connection: FakeConnection;
let storage: FakeStorage;
let lists: SyncedLists;

beforeEach(() => {
  vi.useFakeTimers();
  server = new FakeServer();
  connection = new FakeConnection(server);
  storage = new FakeStorage();
  lists = new SyncedLists(connection.hass("lea"), {
    store: new BrowserStore(storage),
    reduce: () => Promise.reject(new Error("no photo here")),
  });
});

afterEach(() => {
  lists.stop();
  vi.useRealTimers();
});

const settle = () => vi.advanceTimersByTimeAsync(1);

it("follows the lists, their names and their rights", async () => {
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

it("keeps the changes of each list apart", async () => {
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
  server.lists.get(id)!.canRead = false;
  connection.restore();
  await settle();
  expect(storage.pending).toEqual([expect.stringContaining(FIRST)]);
});

it("hears about the lists again after an interruption", async () => {
  server.isLoaded = false;
  await lists.start();
  expect(lists.all).toBeNull();
  server.isLoaded = true;
  await vi.advanceTimersByTimeAsync(1_000);
  expect(lists.all).toHaveLength(1);
  connection.drop();
  server.addList("0".repeat(32), "Mer");
  connection.restore();
  await settle();
  expect(lists.all).toHaveLength(2);
  expect(server.listeners.size).toBe(1);
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  expect(server.listeners.size).toBe(1);
});
