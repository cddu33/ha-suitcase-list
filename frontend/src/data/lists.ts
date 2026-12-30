import type { BrowserStore } from "./browser-store";
import { openBrowserStore } from "./browser-store";
import type { Tools } from "./open-list";
import { SyncedList } from "./open-list";
import { reducePhoto } from "./photo";
import type { Connection } from "./remote";
import { Remote, toListError } from "./remote";
import type { Hass, ListInfo, Lists, ListUsers, OpenList } from "./types";
import { ListError } from "./types";

const FIRST_RETRY = 1_000;
const LAST_RETRY = 30_000;
/** Reloading the integration ends the subscriptions without a word. */
const CHECK_DELAY = 5 * 60_000;

interface ServerList {
  id: string;
  name: string | null;
  is_restricted: boolean;
  can_write: boolean;
  can_manage: boolean;
  /** Only for who can manage it. */
  editors?: string[];
  viewers?: string[];
}

interface ServerLists {
  lists: ServerList[];
  can_create: boolean;
}

interface ServerUser {
  id: string;
  name: string;
  can_write: boolean;
}

export class SyncedLists extends EventTarget implements Lists {
  readonly #hass: Hass;
  readonly #remote: Remote;
  readonly #store: BrowserStore;
  readonly #tools: Tools;
  readonly #open = new Map<string, SyncedList>();

  #server: ServerList[] | null = null;
  #all: ListInfo[] | null = null;
  #canCreate = false;

  #isStarted = false;
  #unsubscribe: (() => void) | null = null;
  /** Changes with each subscription: the previous one no longer counts. */
  #turn = 0;
  /** Ends the wait for the first event. */
  #stopWaiting: () => void = () => undefined;
  #failures = 0;
  #retry: ReturnType<typeof setTimeout> | undefined;
  #check: ReturnType<typeof setInterval> | undefined;

  constructor(hass: Hass, tools?: Tools) {
    super();
    this.#hass = hass;
    this.#tools = tools ?? { store: openBrowserStore(), reduce: reducePhoto };
    this.#store = this.#tools.store;
    this.#remote = new Remote(
      hass.connection as Connection,
      () => {
        this.#failures = 0;
        void this.#subscribe();
      },
      () => this.#endSubscription(),
    );
  }

  get all(): ListInfo[] | null {
    return this.#all;
  }
  get canCreate(): boolean {
    return this.#canCreate;
  }

  async start(): Promise<void> {
    if (this.#isStarted) return;
    this.#isStarted = true;
    this.#remote.open();
    this.#check = setInterval(() => void this.#subscribe(), CHECK_DELAY);
    await this.#subscribe();
  }

  stop(): void {
    this.#isStarted = false;
    clearTimeout(this.#retry);
    clearInterval(this.#check);
    this.#endSubscription();
    this.#remote.close();
    for (const list of this.#open.values()) list.stop();
  }

  #endSubscription(): void {
    this.#turn++;
    this.#stopWaiting();
    this.#unsubscribe?.();
    this.#unsubscribe = null;
  }

  /** Ends with the first event, or with the first failure. */
  async #subscribe(): Promise<void> {
    clearTimeout(this.#retry);
    const turn = ++this.#turn;
    this.#stopWaiting();
    const previous = this.#unsubscribe;
    this.#unsubscribe = null;
    try {
      const first = new Promise<void>((resolve) => {
        this.#stopWaiting = resolve;
      });
      const unsubscribe = await this.#remote.subscribe("lists", {}, (event) => {
        if (turn === this.#turn) this.#receive(event as ServerLists);
        this.#stopWaiting();
      });
      if (turn !== this.#turn || !this.#isStarted) {
        unsubscribe();
        return;
      }
      this.#unsubscribe = unsubscribe;
      this.#failures = 0;
      // The server sends it just after its answer.
      await first;
    } catch {
      if (turn !== this.#turn || !this.#isStarted || !this.#remote.isUp) return;
      const delay = Math.min(FIRST_RETRY * 2 ** this.#failures++, LAST_RETRY);
      this.#retry = setTimeout(() => void this.#subscribe(), delay);
    } finally {
      previous?.();
    }
  }

  #receive({ lists, can_create }: ServerLists): void {
    this.#server = lists;
    this.#canCreate = can_create;
    this.#show();
    this.#store.forgetOtherLists(
      this.#hass.user.id,
      new Set(lists.map((list) => list.id)),
    );
    for (const info of this.#all ?? []) this.#open.get(info.id)?.setInfo(info);
  }

  #show(): void {
    this.#all = (this.#server ?? []).map((list) => ({
      id: list.id,
      name: list.name,
      isRestricted: list.is_restricted,
      canWrite: list.can_write,
      canManage: list.can_manage,
    }));
    this.dispatchEvent(new Event("change"));
  }

  /** Always the same object: two copies would not see the changes of each other. */
  open(id: string): OpenList {
    let list = this.#open.get(id);
    if (!list) {
      const info = this.#all?.find((one) => one.id === id) ?? {
        // Not received yet, or not for this user: `lost` will tell.
        id,
        name: null,
        isRestricted: false,
        canWrite: false,
        canManage: false,
      };
      list = new SyncedList(this.#hass, info, this.#tools);
      this.#open.set(id, list);
    }
    return list;
  }

  async #command<T>(
    command: string,
    payload: Record<string, unknown>,
  ): Promise<T> {
    try {
      return await this.#remote.call<T>(command, payload);
    } catch (caught) {
      const error = toListError(caught);
      // Here, it only means that this user cannot do that.
      throw error.code === "access_lost" ? new ListError("refused") : error;
    }
  }

  async create(name: string, isRestricted: boolean): Promise<string> {
    const created = await this.#command<ServerList>("create_list", {
      name,
      is_restricted: isRestricted,
    });
    // The event usually came first.
    if (this.#server && !this.#server.some((list) => list.id === created.id)) {
      this.#server = [...this.#server, created];
      this.#show();
    }
    return created.id;
  }

  async rename(id: string, name: string): Promise<void> {
    await this.#command("rename_list", { list_id: id, name });
  }

  async reset(id: string): Promise<void> {
    await this.#command("reset_list", { list_id: id });
  }

  async remove(id: string): Promise<void> {
    await this.#command("delete_list", { list_id: id });
    this.#open.get(id)?.stop();
    this.#open.delete(id);
  }

  async users(id: string): Promise<ListUsers> {
    const { users } = await this.#command<{ users: ServerUser[] }>(
      "list_users",
      { list_id: id },
    );
    const list = this.#server?.find((one) => one.id === id);
    return {
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        canWrite: user.can_write,
      })),
      editors: list?.editors ?? [],
      viewers: list?.viewers ?? [],
    };
  }

  async setAccess(
    id: string,
    isRestricted: boolean,
    editors: string[],
    viewers: string[],
  ): Promise<void> {
    await this.#command("set_list_access", {
      list_id: id,
      is_restricted: isRestricted,
      editors,
      viewers,
    });
  }
}
