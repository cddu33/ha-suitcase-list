// The pages of a family, open on one invented server.
import { afterEach, beforeEach, vi } from "vitest";
import { BrowserStore } from "../../src/data/browser-store";
import { SyncedLists } from "../../src/data/lists";
import { SyncedList } from "../../src/data/open-list";
import type { Collection, Fields, Row } from "../../src/data/rows";
import type { ItemDraft, ListError, ReminderDraft } from "../../src/data/types";
import { FakeConnection, FakeServer, FakeStorage, FIRST } from "./server";

/** The smallest one. */
export const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
const NOW = Date.UTC(2026, 6, 1);

/** Lets everything that is on its way arrive, and one millisecond pass. */
export const settle = () => vi.advanceTimersByTimeAsync(1);

/** A new server for each test, whose time only passes when asked. */
export class World {
  server = new FakeServer();
  #open: { stop(): void }[] = [];

  constructor() {
    beforeEach(() => {
      vi.useFakeTimers({ now: NOW });
      this.server = new FakeServer();
    });
    afterEach(() => {
      for (const one of this.#open.splice(0)) one.stop();
      vi.useRealTimers();
    });
  }

  #tools(storage: FakeStorage) {
    const reduce = vi.fn(() => Promise.resolve(JPEG));
    return { store: new BrowserStore(storage), reduce };
  }

  openLists() {
    const connection = new FakeConnection(this.server);
    const storage = new FakeStorage();
    const lists = new SyncedLists(connection.hass(), this.#tools(storage));
    this.#open.push(lists);
    return { lists, connection, storage };
  }

  /** The first list, on another device unless a storage is given. */
  async openPage(storage = new FakeStorage()) {
    const connection = new FakeConnection(this.server);
    const info = {
      id: FIRST,
      name: null,
      isRestricted: false,
      canWrite: false,
      canManage: false,
    };
    const tools = this.#tools(storage);
    const list = new SyncedList(connection.hass(), info, tools);
    this.#open.push(list);
    const errors: string[] = [];
    list.addEventListener("error", (event) => {
      errors.push((event as CustomEvent<ListError>).detail.code);
    });
    await list.start();
    await settle();
    return { list, connection, storage, errors, reduce: tools.reduce };
  }

  /** Another device writes a row. */
  writeElsewhere<C extends Collection>(
    collection: C,
    id: string,
    fields: Partial<Fields[C]>,
    { later = 0, isDeleted = false } = {},
  ): void {
    const known = this.server.row(collection, id);
    const updatedAt = Math.max(Date.now() + later, (known?.updatedAt ?? 0) + 1);
    const data = {
      ...known,
      ...fields,
      createdAt: known?.createdAt ?? updatedAt,
      updatedAt,
      deviceId: "ffffffff-0000-4000-8000-000000000001",
      deletedAt: isDeleted ? updatedAt : null,
    } as Row<C>;
    this.server.push(this.server.first, [{ collection, id, data }]);
  }
}

export const itemDraft = (values: Partial<ItemDraft> = {}): ItemDraft => ({
  name: "Pull",
  nameIsCustom: true,
  catalogKey: null,
  categoryKey: "clothing",
  ownerId: null,
  plannedQuantity: 2,
  plannedSuitcaseId: null,
  ...values,
});

export const reminderDraft = (
  values: Partial<ReminderDraft> = {},
): ReminderDraft => ({
  label: "Passeports",
  scheduledAt: null,
  minutesBeforeDeparture: 60,
  onlyIfMissing: false,
  itemIds: [],
  userIds: [],
  ...values,
});
