import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { keyed } from "lit/directives/keyed.js";
import type { Hass, ListInfo, Lists, OpenList } from "../data/types";
import { english, loadTexts } from "./i18n";
import {
  alert,
  button,
  haElementsLoaded,
  has,
  icon,
  iconButton,
  menu,
  type MenuItem,
  spinner,
} from "./kit/ha";
import type { IconName } from "./kit/icons";
import { styles } from "./kit/styles";
import {
  type HaRoute,
  type Location,
  locationOf,
  navigate,
  type Tab,
  TABS,
} from "./route";
import type { SlToast, Toast } from "./toast";
import "./items/items";
import "./items/item";
import "./people/people";
import "./reminders/reminders";
import "./suitcases/suitcase";
import "./suitcases/suitcases";
import "./settings";
import "./toast";
import "./lists/sl-lists-dialog";
import "./trunk/sl-trunk";

const TAB_LOOK: Record<Tab, { icon: IconName; label: string }> = {
  suitcases: { icon: "bagSuitcase", label: "navSuitcases" },
  items: { icon: "checkList", label: "navItems" },
  people: { icon: "people", label: "navPeople" },
  trunk: { icon: "trunk", label: "navTrunk" },
  reminders: { icon: "bell", label: "navReminders" },
};

/** The list opened last, on this device. */
const LAST_LIST = "suitcase_list.last_list";

/** Header, tabs, and the page that the address asks for. */
@customElement("sl-shell")
export class SlShell extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) lists!: Lists;
  @property({ attribute: false }) route?: HaRoute;
  @property({ type: Boolean, reflect: true }) narrow = false;

  @state() private hasElements = false;
  @state() private hasTexts = false;
  @state() private t = english;
  @state() private hasFailed = false;
  @state() private list: OpenList | null = null;
  /** The first exchange with the server is over: "offline" is then true. */
  @state() private hasTried = false;

  @query("sl-toast") private toaster!: SlToast;
  @query("main") private main?: HTMLElement;

  /** Whether the back arrow can go back without leaving the page. */
  private depth = 0;
  private path = location.pathname;

  constructor() {
    super();
    void haElementsLoaded().then(() => (this.hasElements = true));
    this.addEventListener("keydown", this.onKey);
    this.addEventListener("sl-navigate", (event) => {
      const { path, replace } = (
        event as CustomEvent<{ path: string; replace?: boolean }>
      ).detail;
      this.go(path, replace);
    });
    this.addEventListener("sl-back", () => this.goBack());
    this.addEventListener("sl-toast", (event) => {
      this.toaster.show((event as CustomEvent<Toast>).detail);
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("location-changed", this.onAddress);
    window.addEventListener("popstate", this.onPop);
    if (this.hasUpdated) this.startLists();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("location-changed", this.onAddress);
    window.removeEventListener("popstate", this.onPop);
    this.lists.removeEventListener("change", this.onLists);
    this.lists.stop();
    this.close();
  }

  protected override firstUpdated(): void {
    this.startLists();
  }

  /** `hass` changes with every sensor of the house: almost never for this page. */
  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    const old = changed.get("hass");
    if (changed.size > 1 || !old) return true;
    return (["language", "locale", "user", "config"] as const).some(
      (name) => old[name] !== this.hass[name],
    );
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    // Reading the texts updates the page again: only when the language changes.
    if (
      changed.has("hass") &&
      changed.get("hass")?.language !== this.hass.language
    ) {
      void this.readTexts();
    }
    if (changed.has("route") && this.lists.all) this.chooseList();
  }

  protected override updated(changed: PropertyValues<this>): void {
    const old = changed.get("route");
    if (old && old.path !== this.route?.path) this.main?.scrollTo(0, 0);
  }

  private async readTexts(): Promise<void> {
    const { language } = this.hass;
    const t = await loadTexts(language);
    // Another one may have been chosen since.
    if (language !== this.hass.language) return;
    this.t = t;
    this.hasTexts = true;
  }

  /** Home Assistant gives no new route when only the end changes: "?filter=…". */
  private onAddress = (): void => {
    this.path = location.pathname;
    this.requestUpdate();
    if (this.lists.all && this.location.query.has("list")) this.chooseList();
  };

  // Lists

  private startLists(): void {
    this.hasFailed = false;
    this.lists.addEventListener("change", this.onLists);
    void this.lists.start().then(this.onLists, () => (this.hasFailed = true));
  }

  private onLists = (): void => {
    this.chooseList();
    this.requestUpdate();
  };

  private onList = (): void => this.requestUpdate();

  private onRefused = (): void =>
    this.toaster.show({ message: this.t("notSaved") });

  /** The one of the address (a notification), else the open one, else the last one. */
  private chooseList(): void {
    const all = this.lists.all ?? [];
    const { query } = this.location;
    const asked = query.get("list");
    if (asked !== null) {
      // Asked once: the user can then open another list.
      query.delete("list");
      const rest = query.size ? `?${query.toString()}` : "";
      history.replaceState(history.state, "", location.pathname + rest);
    }
    const find = (id: string | null | undefined) =>
      all.find((list) => list.id === id);
    const chosen =
      find(asked) ??
      // Also if it is no longer there: the page then says so.
      this.list?.info ??
      find(localStorage.getItem(LAST_LIST)) ??
      all[0];
    if (chosen && chosen.id !== this.list?.info.id) this.open(chosen);
  }

  private open(info: ListInfo): void {
    this.close();
    localStorage.setItem(LAST_LIST, info.id);
    const list = this.lists.open(info.id);
    list.addEventListener("change", this.onList);
    list.addEventListener("status", this.onList);
    list.addEventListener("error", this.onRefused);
    this.list = list;
    this.hasTried = false;
    void list.start().then(() => {
      if (this.list === list) this.hasTried = true;
    });
  }

  private close(): void {
    const list = this.list;
    if (!list) return;
    list.removeEventListener("change", this.onList);
    list.removeEventListener("status", this.onList);
    list.removeEventListener("error", this.onRefused);
    list.stop();
    this.list = null;
  }

  private nameOf(list: ListInfo): string {
    return list.name ?? this.t("listMain");
  }

  // Addresses

  private get location(): Location {
    return locationOf(this.route ?? { prefix: "", path: "" }, location.search);
  }

  private pathTo(path: string): string {
    const start = path.startsWith("/") || path.startsWith("?") ? "" : "/";
    return `${this.route?.prefix ?? ""}${start}${path}`;
  }

  private go(path: string, replace = this.isOverlay): void {
    if (!replace) this.depth++;
    navigate(this.parentElement ?? this, this.pathTo(path), { replace });
  }

  private onPop = (): void => {
    this.requestUpdate();
    // Closing a dialog is also a step back, on the same page.
    if (location.pathname === this.path) return;
    this.path = location.pathname;
    this.depth = Math.max(0, this.depth - 1);
  };

  private goBack(): void {
    if (this.depth > 0) history.back();
    else this.go(this.location.page, true);
  }

  private get isOverlay(): boolean {
    const { page, id } = this.location;
    return page === "settings" && id !== null;
  }

  /** Not if the dialog closed because it led somewhere. */
  private closeOverlay(): void {
    if (this.isOverlay) this.goBack();
  }

  /**
   * A letter alone is a shortcut of Home Assistant ("a" opens Assist): never while
   * the user is in a field or in a dialog.
   */
  private onKey = (event: KeyboardEvent): void => {
    if (event.key.length > 1 || event.ctrlKey || event.metaKey) return;
    const isTyping = event
      .composedPath()
      .some((node) =>
        /^(input|textarea|dialog|sl-dialog|ha-dialog)$/.test(
          (node as Element).localName,
        ),
      );
    if (isTyping) event.stopPropagation();
  };

  private onTab(event: MouseEvent, tab: Tab): void {
    // A new window, or another button of the mouse: the link does it.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button)
      return;
    event.preventDefault();
    this.go(tab);
  }

  // Screens

  protected override render() {
    if (!this.hasElements || !this.hasTexts) return nothing;
    return html`
      ${this.renderHeader()}
      <main tabindex="-1">${this.renderContent()}</main>
      ${this.narrow && this.canShowPages ? this.renderTabs() : nothing}
      ${this.renderLists()}
      <sl-toast .t=${this.t}></sl-toast>
    `;
  }

  private get canShowPages(): boolean {
    return Boolean(this.list?.snapshot) && !this.list?.lost;
  }

  private renderHeader() {
    const { page, id } = this.location;
    const isInside = this.canShowPages && (id !== null || !isTab(page));
    const showsMenu =
      this.narrow || this.hass.dockedSidebar === "always_hidden";
    return html`<header>
      ${
        isInside
          ? iconButton({
              icon: "back",
              label: this.t("back"),
              onClick: () => this.goBack(),
            })
          : showsMenu
            ? this.renderMenuButton()
            : nothing
      }
      <h1>${this.renderTitle()}</h1>
      ${!this.narrow && this.canShowPages ? this.renderTabs() : nothing}
      <div class="end">${this.renderMenu()}</div>
    </header>`;
  }

  private renderMenuButton() {
    return has("ha-menu-button")
      ? html`<ha-menu-button
          .hass=${this.hass}
          .narrow=${this.narrow}
        ></ha-menu-button>`
      : iconButton({
          icon: "menu",
          label: this.hass.localize("ui.sidebar.sidebar_toggle") || "Menu",
          onClick: () =>
            this.dispatchEvent(
              new CustomEvent("hass-toggle-menu", {
                bubbles: true,
                composed: true,
              }),
            ),
        });
  }

  private renderTitle() {
    const all = this.lists.all ?? [];
    const current = this.list?.info;
    if (!current) return this.t("appTitle");
    if (all.length < 2 && !this.lists.canCreate) return this.nameOf(current);
    const items = all.map((list): MenuItem => ({
      label: this.nameOf(list),
      icon: list.isRestricted ? "lock" : "checkList",
      selected: list.id === current.id,
      onSelect: () => {
        this.open(list);
        this.go("suitcases");
      },
    }));
    // Also here with a single list: this is where the user looks for a second one.
    items.push({
      label: this.t("listManage"),
      icon: "pencil",
      onSelect: () => this.go("settings/lists"),
    });
    const name = this.nameOf(current);
    if (!has("ha-dropdown")) {
      return html`<span class="title">
        <span>${name}</span>${menu({ label: this.t("listChange"), items })}
      </span>`;
    }
    const trigger = html`<button
      slot="trigger"
      type="button"
      class="title"
      title=${this.t("listChange")}
    >
      <span>${name}</span>${icon("chevronDown")}
    </button>`;
    return menu({ label: this.t("listChange"), items, trigger });
  }

  private renderMenu() {
    if (!this.lists.all) return nothing;
    const items: MenuItem[] = [];
    if (this.lists.canCreate || this.lists.all.length > 1) {
      items.push({
        label: this.t("listManage"),
        icon: "checkList",
        onSelect: () => this.go("settings/lists"),
      });
    }
    if (this.canShowPages) {
      items.push({
        label: this.t("transfers"),
        icon: "transfer",
        onSelect: () => this.go("settings"),
      });
    }
    return items.length > 0
      ? menu({ label: this.t("listMenu"), items })
      : nothing;
  }

  /** A dialog of the shell, that the address opens. */
  private renderLists() {
    const { page, id } = this.location;
    return html`<sl-lists-dialog
      .hass=${this.hass}
      .lists=${this.lists}
      .list=${this.list ?? undefined}
      .t=${this.t}
      .open=${page === "settings" && id === "lists"}
      @sl-closed=${() => this.closeOverlay()}
    ></sl-lists-dialog>`;
  }

  private renderTabs() {
    const { page } = this.location;
    return html`<nav aria-label=${this.t("navMain")}>
      ${TABS.map((tab) => {
        const look = TAB_LOOK[tab];
        return html`<a
          href=${this.pathTo(tab)}
          class=${classMap({ active: tab === page })}
          aria-current=${tab === page ? "page" : "false"}
          @click=${(event: MouseEvent) => this.onTab(event, tab)}
          >${icon(look.icon)}<span>${this.t(look.label)}</span></a
        >`;
      })}
    </nav>`;
  }

  private renderContent() {
    const { list, lists } = this;
    if (this.hasFailed) {
      return this.renderMessage("offline", "loadFailed", {
        label: "retry",
        onClick: () => this.startLists(),
      });
    }
    if (list?.lost) {
      return this.renderMessage("lock", "listLost", {
        label: "listSee",
        onClick: () => {
          this.close();
          this.chooseList();
          this.go("suitcases", true);
        },
      });
    }
    if (lists.all?.length === 0 && !list) {
      return this.renderMessage(
        "lock",
        lists.canCreate ? "listNone" : "noAccess",
        lists.canCreate
          ? { label: "listCreate", onClick: () => this.go("settings/lists") }
          : undefined,
      );
    }
    if (!list?.snapshot) {
      return html`<div class="empty">${spinner(this.t("loading"))}</div>`;
    }
    return html`
      ${this.renderNotices(list)}
      ${
        // Another list: nothing of the pages of the previous one must stay.
        keyed(list, this.renderPage(list))
      }
    `;
  }

  private renderMessage(
    name: IconName,
    text: string,
    action?: { label: string; onClick: () => void },
  ) {
    return html`<div class="empty">
      ${icon(name)}
      <p>${this.t(text)}</p>
      ${
        action
          ? button({ label: this.t(action.label), onClick: action.onClick })
          : nothing
      }
    </div>`;
  }

  private renderNotices(list: OpenList) {
    const { pending, info } = list;
    const isOnline = list.isOnline || !this.hasTried;
    if (isOnline && info.canWrite) return nothing;
    const waiting = pending ? ` ${this.t("pending", { count: pending })}` : "";
    return html`<div class="notices">
      ${
        isOnline
          ? nothing
          : alert({ type: "warning", text: this.t("offline") + waiting })
      }
      ${info.canWrite ? nothing : alert({ text: this.t("readOnly") })}
    </div>`;
  }

  private renderPage(list: OpenList) {
    const { hass, lists, t } = this;
    const { page, id, query } = this.location;
    switch (page) {
      case "suitcases":
        return id
          ? html`<sl-suitcase
              .hass=${hass}
              .lists=${lists}
              .list=${list}
              .t=${t}
              .suitcaseId=${id}
              .narrow=${this.narrow}
            ></sl-suitcase>`
          : html`<sl-suitcases
              .hass=${hass}
              .lists=${lists}
              .list=${list}
              .t=${t}
            ></sl-suitcases>`;
      case "items":
        return id
          ? html`<sl-item
              .hass=${hass}
              .lists=${lists}
              .list=${list}
              .t=${t}
              .itemId=${id}
            ></sl-item>`
          : html`<sl-items
              .hass=${hass}
              .lists=${lists}
              .list=${list}
              .t=${t}
              .query=${query.toString()}
            ></sl-items>`;
      case "people":
        return html`<sl-people
          .hass=${hass}
          .lists=${lists}
          .list=${list}
          .t=${t}
        ></sl-people>`;
      case "reminders":
        return html`<sl-reminders
          .hass=${hass}
          .lists=${lists}
          .list=${list}
          .t=${t}
        ></sl-reminders>`;
      case "trunk":
        return html`<sl-trunk
          .hass=${hass}
          .lists=${lists}
          .list=${list}
          .t=${t}
          .suitcaseId=${id ?? undefined}
        ></sl-trunk>`;
      case "settings":
        return html`<sl-settings
          .hass=${hass}
          .lists=${lists}
          .list=${list}
          .t=${t}
          .overlay=${id}
          @sl-closed=${() => this.closeOverlay()}
        ></sl-settings>`;
    }
  }

  static override styles = [
    styles,
    css`
      :host {
        --bar: var(--header-height, 56px);
        display: flex;
        flex-direction: column;
        height: 100vh;
        height: 100dvh;
        background: var(--primary-background-color);
      }
      :host([narrow]) {
        --sl-bottom: calc(var(--bar) + var(--safe-area-inset-bottom, 0px));
      }
      header {
        display: flex;
        flex: none;
        align-items: center;
        height: calc(var(--bar) + var(--safe-area-inset-top, 0px));
        padding: var(--safe-area-inset-top, 0px) 4px 0;
        padding-right: calc(4px + var(--safe-area-inset-right, 0px));
        border-bottom: 1px solid var(--divider-color);
        color: var(--sidebar-text-color, var(--primary-text-color));
        background: var(--sidebar-background-color, #fff);
      }
      :host([narrow]) header {
        padding-left: calc(4px + var(--safe-area-inset-left, 0px));
      }
      h1 {
        flex: 1 1 auto;
        min-width: 0;
        margin: 0 8px;
        overflow: hidden;
        font-size: var(--ha-font-size-xl, 20px);
        font-weight: var(--ha-font-weight-normal, 400);
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .title {
        display: flex;
        align-items: center;
        max-width: 100%;
        min-height: 48px;
        padding: 0 8px;
        border: none;
        border-radius: 8px;
        color: inherit;
        background: none;
        font: inherit;
        font-size: var(--ha-font-size-xl, 20px);
        cursor: pointer;
      }
      .title span {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      main {
        flex: 1;
        min-height: 0;
        overflow: auto;
        padding-right: var(--safe-area-inset-right, 0px);
        outline: none;
      }
      :host([narrow]) main {
        padding-left: var(--safe-area-inset-left, 0px);
      }
      .notices {
        display: grid;
        gap: 8px;
        max-width: 1040px;
        margin: 0 auto;
        padding: 16px 16px 0;
      }
      nav {
        display: flex;
      }
      nav a {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: var(--bar);
        padding: 0 16px;
        border-bottom: 2px solid transparent;
        color: inherit;
        text-decoration: none;
      }
      nav a.active {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
      nav a:hover {
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04);
      }
      :host([narrow]) nav {
        flex: none;
        padding: 0 var(--safe-area-inset-right, 0px)
          var(--safe-area-inset-bottom, 0px) var(--safe-area-inset-left, 0px);
        border-top: 1px solid var(--divider-color);
        background: var(--sidebar-background-color, #fff);
      }
      :host([narrow]) nav a {
        flex: 1;
        flex-direction: column;
        gap: 0;
        min-width: 0;
        padding: 0 2px;
        border: none;
        font-size: var(--ha-font-size-s, 12px);
      }
      :host([narrow]) nav a span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      :host(:not([narrow])) h1 {
        margin-inline-start: 16px;
      }
      /* The space goes to the name first, then around the tabs. */
      :host(:not([narrow])) .end {
        display: flex;
        flex: 1 0 48px;
        justify-content: flex-end;
      }
    `,
  ];
}

function isTab(page: string): page is Tab {
  return (TABS as readonly string[]).includes(page);
}
