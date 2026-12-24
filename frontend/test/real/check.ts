// Compares the data layer with a real Home Assistant, over its own connection
// library. Not in `npm test`: it needs a test server, whose administrator and reader
// are given to scripts/check-server.js. It works in lists that it deletes at the end.
import assert from "node:assert/strict";
import { exec } from "node:child_process";
import { promisify } from "node:util";
import type { Connection } from "home-assistant-js-websocket";
import { Auth, createConnection } from "home-assistant-js-websocket";
import { BrowserStore } from "../../src/data/browser-store";
import { SyncedLists } from "../../src/data/lists";
import { fromBase64 } from "../../src/data/photo";
import type { Row } from "../../src/data/rows";
import { newId } from "../../src/data/rows";
import type {
  Hass,
  ImportedRow,
  ItemDraft,
  ListError,
  OpenList,
} from "../../src/data/types";
import { FakeStorage } from "../helpers/server";

const url = process.env.HA_URL ?? "";
const LIMIT = 90_000;

// 16 x 8 pixels.
const JPEG =
  "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAAIABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCjRRRXOewf/9k=";

async function post<T>(path: string, body: BodyInit): Promise<T> {
  const response = await fetch(`${url}${path}`, { method: "POST", body });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return (await response.json()) as T;
}

async function login(account: string): Promise<Auth> {
  const [username, password] = account.split(":");
  const client_id = `${url}/`;
  const { flow_id } = await post<{ flow_id: string }>(
    "/auth/login_flow",
    JSON.stringify({
      client_id,
      handler: ["homeassistant", null],
      redirect_uri: client_id,
    }),
  );
  const { result } = await post<{ result: string }>(
    `/auth/login_flow/${flow_id}`,
    JSON.stringify({ client_id, username, password }),
  );
  const token = await post<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
  }>(
    "/auth/token",
    new URLSearchParams({
      grant_type: "authorization_code",
      code: result,
      client_id,
    }),
  );
  return new Auth({
    ...token,
    hassUrl: url,
    clientId: client_id,
    expires: Date.now() + token.expires_in * 1000,
  });
}

interface Page {
  connection: Connection;
  lists: SyncedLists;
  userId: string;
  token: string;
  errors: string[];
  open(id: string): Promise<OpenList>;
}

async function openPage(account: string): Promise<Page> {
  const auth = await login(account);
  const connection = await createConnection({ auth });
  const user = await connection.sendMessagePromise<Hass["user"]>({
    type: "auth/current_user",
  });
  const hass = { connection, user, language: "fr" } as unknown as Hass;
  const lists = new SyncedLists(hass, {
    store: new BrowserStore(new FakeStorage()),
    reduce: async (image) => new Uint8Array(await image.arrayBuffer()),
  });
  await lists.start();
  const errors: string[] = [];
  return {
    connection,
    lists,
    userId: user.id,
    token: auth.accessToken,
    errors,
    async open(id) {
      const list = lists.open(id);
      list.addEventListener("error", (event) => {
        errors.push((event as CustomEvent<ListError>).detail.code);
      });
      await list.start();
      return list;
    },
  };
}

async function until(what: string, test: () => boolean): Promise<void> {
  const end = Date.now() + LIMIT;
  while (!test()) {
    if (Date.now() > end) throw new Error(`too late: ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

const isSent = (list: OpenList) => () => list.isOnline && list.pending === 0;

async function step(name: string, action: () => Promise<void>): Promise<void> {
  const start = Date.now();
  await action();
  console.log(`ok  ${name} (${Date.now() - start} ms)`);
}

const item = (values: Partial<ItemDraft>): ItemDraft => ({
  name: "Pull",
  nameIsCustom: true,
  catalogKey: null,
  categoryKey: "clothing",
  ownerId: null,
  plannedQuantity: 2,
  plannedSuitcaseId: null,
  ...values,
});

const lea = await openPage(process.env.HA_ADMIN ?? "");
const tom = await openPage(process.env.HA_ADMIN ?? "");
const nina = await openPage(process.env.HA_READER ?? "");
const pages = [lea, tom, nina];
const listId = await lea.lists.create(`Test ${newId().slice(0, 8)}`, false);
const mine = await lea.open(listId);
const theirs = await tom.open(listId);

const stored = async (collection: string): Promise<Record<string, Row>> => {
  const { rows } = await lea.connection.sendMessagePromise<{
    rows: Record<string, Row>;
  }>({ type: "suitcase_list/fetch", list_id: listId, collection });
  return rows;
};
const push = (collection: string, id: string, data: object) =>
  lea.connection.sendMessagePromise({
    type: "suitcase_list/push",
    list_id: listId,
    records: [{ collection, id, data }],
  });

let isDeleted = false;
let bag = "";
let sweater = "";
try {
  await step("loads a new list, with its default reminder", async () => {
    assert.equal(mine.lost, null);
    assert.equal(mine.isOnline, true);
    assert.equal(mine.info.canWrite, true);
    const [reminder, ...others] = mine.snapshot?.reminders ?? [];
    assert.equal(others.length, 0);
    assert.equal(reminder?.onlyIfMissing, true);
    assert.equal(reminder.minutesBeforeDeparture, 30);
    await until("both know it", () =>
      Boolean(tom.lists.all?.some((list) => list.id === listId)),
    );
  });

  await step("shows every kind of row to the other page", async () => {
    const owner = mine.savePerson({ name: "Léa", colorKey: "blue" });
    bag = mine.saveSuitcase({ name: "Valise bleue 🧳", location: "Coffre" });
    sweater = mine.saveItem(item({ ownerId: owner, plannedSuitcaseId: bag }));
    const stroller = mine.saveItem(item({ name: "Poussette", isLoose: true }));
    mine.pack(sweater, bag, 1);
    mine.pack(stroller, stroller, 1);
    mine.place(bag, "trunk", 1, 0);
    mine.place(stroller, "trunk", 0.25, 0.75);
    mine.setDeparture("2030-07-01T08:30");
    mine.saveReminder({
      label: "Passeports",
      scheduledAt: "2030-06-30T20:00",
      minutesBeforeDeparture: null,
      onlyIfMissing: false,
      itemIds: [sweater],
      userIds: [],
    });
    await until("sent", isSent(mine));
    await until("received", () => theirs.snapshot?.departure != null);
    await until("received", () => theirs.snapshot?.reminders.length === 2);
    assert.deepEqual(theirs.snapshot, mine.snapshot);
    assert.equal(mine.snapshot?.loose?.length, 1);
  });

  await step("changes a reminder to ring only if missing", async () => {
    const known = mine.snapshot?.reminders.find((one) => one.label);
    assert.ok(known);
    const id = mine.saveReminder({
      ...known,
      itemIds: [sweater],
      userIds: [],
      onlyIfMissing: true,
    });
    assert.equal(id[14], "8");
    await until("sent", isSent(mine));
    const rows = await stored("reminders");
    assert.equal(rows[id]?.deletedAt, null);
    assert.ok(rows[known.id]?.deletedAt);
    await until("received", () =>
      Boolean(theirs.snapshot?.reminders.some((one) => one.id === id)),
    );
  });

  await step("deletes, then undoes", async () => {
    const before = mine.snapshot;
    const undo = mine.deleteSuitcase(bag);
    await until("sent", isSent(mine));
    await until("received", () => theirs.snapshot?.suitcases.length === 0);
    undo();
    await until("sent", isSent(mine));
    await until("received", () => theirs.snapshot?.placements.length === 2);
    assert.deepEqual(mine.snapshot, before);
    assert.deepEqual(theirs.snapshot, before);
  });

  await step("shows the row that the server kept", async () => {
    const row = (await stored("persons"))[mine.snapshot!.persons[0]!.id]!;
    const id = mine.snapshot!.persons[0]!.id;
    const newer = { ...row, name: "Nina", updatedAt: Date.now() + 60_000 };
    // Both leave together, hence the page does not know the other version.
    const other = push("persons", id, newer);
    mine.savePerson({ id, name: "Tom", colorKey: null });
    await other;
    await until("sent", isSent(mine));
    await until("kept", () => mine.snapshot?.persons[0]?.name === "Nina");
    await until("kept", () => theirs.snapshot?.persons[0]?.name === "Nina");
    assert.deepEqual(lea.errors, []);
  });

  await step("receives what the page refuses to write itself", async () => {
    await assert.rejects(push("persons", newId(), { name: "" }), {
      code: "refused",
    });
    assert.throws(() => mine.pack(newId(), bag, 1), { code: "refused" });
  });

  await step("sends a photo, then replaces it", async () => {
    const image = new Blob([fromBase64(JPEG)]);
    const show = async () => {
      const id = mine.snapshot?.photos.trunk?.id ?? "";
      await until("sent", isSent(mine));
      await until("received", () => theirs.snapshot?.photos.trunk?.id === id);
      const received = await theirs.photo(id);
      assert.ok(received);
      assert.deepEqual(
        new Uint8Array(await received.arrayBuffer()),
        fromBase64(JPEG),
      );
      return id;
    };
    await mine.setPhoto("trunk", image, true);
    const first = await show();
    await mine.setPhoto("trunk", image, false);
    assert.notEqual(await show(), first);
    await until("moved", () => theirs.snapshot?.placements.length === 0);
    // From another page, whose memory is empty.
    assert.equal(await (await nina.open(listId)).photo(first), null);
    await assert.rejects(
      mine.setPhoto("trunk", new Blob(["not a photo"]), true),
      { code: "refused" },
    );
    await mine.deletePhoto("trunk");
    await until("sent", isSent(mine));
  });

  await step("imports a file of 1000 rows", async () => {
    mine.place(bag, "trunk", 0.5, 0.5);
    const exportedAt = Date.now() - 3_600_000;
    const ids = Array.from({ length: 499 }, newId);
    const rows: ImportedRow[] = [
      ...ids.map((id, i): ImportedRow => {
        const fields = { name: `Valise ${i}`, location: null };
        return { collection: "suitcases", id, fields };
      }),
      ...ids.map((id, i): ImportedRow => {
        const fields = { number: i + 1, x: 0, y: 1, place: "trunk" };
        return { collection: "trunkPlacements", id, fields };
      }),
      // Changed here since the date of the file.
      {
        collection: "suitcases",
        id: bag,
        fields: { name: "Ancienne", location: null },
      },
    ];
    const summary = { added: 998, changed: 0, newThings: 499 };
    assert.deepEqual(await mine.importRows(rows, exportedAt, true), summary);
    assert.equal(mine.snapshot?.suitcases.length, 1);
    let changes = 0;
    const count = () => changes++;
    mine.addEventListener("change", count);
    assert.deepEqual(await mine.importRows(rows, exportedAt), summary);
    mine.removeEventListener("change", count);
    assert.equal(changes, 1);
    await until("sent", isSent(mine));
    await until("received", () => theirs.snapshot?.placements.length === 500);
    assert.deepEqual(theirs.snapshot, mine.snapshot);
    const numbers = theirs.snapshot?.placements.map((one) => one.number);
    assert.equal(new Set(numbers).size, 500);
    const row = (await stored("suitcases"))[ids[7]!];
    assert.equal(row?.updatedAt, exportedAt);
    const again = await theirs.importRows(rows, exportedAt, true);
    assert.deepEqual(again, { added: 0, changed: 0, newThings: 0 });
    assert.deepEqual(lea.errors, []);
  });

  await step("follows the rights of a reader", async () => {
    const list = await nina.open(listId);
    assert.equal(list.info.canWrite, true);
    await lea.lists.setAccess(listId, true, [], [nina.userId]);
    await until("read only", () => !list.info.canWrite);
    assert.equal(list.lost, null);
    assert.ok(list.snapshot);
    assert.throws(() => list.setDeparture(null), { code: "refused" });
    await assert.rejects(list.importRows([], 1), { code: "refused" });
    await assert.rejects(nina.lists.rename(listId, "Mer"), { code: "refused" });
    const chosen = await lea.lists.users(listId);
    assert.deepEqual(chosen.viewers, [nina.userId]);

    await lea.lists.setAccess(listId, true, [], []);
    await until("no access", () => list.lost === "access_lost");
    assert.equal(list.snapshot, null);
    await until("not in the lists", () =>
      Boolean(nina.lists.all?.every((one) => one.id !== listId)),
    );
    await lea.lists.setAccess(listId, false, [], []);
    await until("access again", () => list.lost === null);
    await until("rows again", () => list.snapshot?.suitcases.length === 500);
    assert.equal(list.info.canWrite, true);
  });

  await step("follows a reload of the integration", async () => {
    const [entry] = await lea.connection.sendMessagePromise<
      { entry_id: string }[]
    >({ type: "config_entries/get", domain: "suitcase_list" });
    const response = await fetch(
      `${url}/api/config/config_entries/entry/${entry!.entry_id}/reload`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${lea.token}` },
      },
    );
    assert.equal(response.status, 200);
    // Nobody tells the pages; this is what the timer does.
    mine.stop();
    await mine.start();
    assert.equal(mine.snapshot?.suitcases.length, 500);
    mine.setDeparture("2031-01-01T10:00");
    await until("sent", isSent(mine));
    assert.equal(
      (await stored("departures"))["departure"]?.updatedAt !== undefined,
      true,
    );
    theirs.stop();
    await theirs.start();
    assert.equal(theirs.snapshot?.departure, "2031-01-01T10:00");
  });

  const restart = process.env.HA_RESTART;
  if (restart) {
    await step("follows a restart of Home Assistant", async () => {
      mine.addEventListener(
        "status",
        () => {
          assert.equal(mine.isOnline, false);
          mine.saveSuitcase({ name: "Hors ligne", location: null });
        },
        { once: true },
      );
      // Stopped while it starts, it could forget the logins of this test.
      for (;;) {
        const { state } = await lea.connection.sendMessagePromise<{
          state: string;
        }>({ type: "get_config" });
        if (state === "RUNNING") break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      await promisify(exec)(restart, { timeout: 100_000 });
      await until("sent", isSent(mine));
      await until("received", () => theirs.snapshot?.suitcases.length === 501);
      assert.deepEqual(theirs.snapshot, mine.snapshot);
      assert.deepEqual(lea.errors, []);
      mine.setDeparture(null);
      await until("heard", () => theirs.snapshot?.departure === null);
    });
  }

  await step("closes the pages of a deleted list", async () => {
    await lea.lists.remove(listId);
    isDeleted = true;
    await until("lost", () => theirs.lost === "access_lost");
    assert.equal(theirs.snapshot, null);
  });
} finally {
  if (!isDeleted) await lea.lists.remove(listId).catch(console.error);
  for (const { lists, connection } of pages) {
    lists.stop();
    connection.close();
  }
}
