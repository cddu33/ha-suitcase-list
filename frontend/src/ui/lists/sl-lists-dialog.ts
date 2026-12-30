import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import type {
  ErrorCode,
  Hass,
  ListInfo,
  Lists,
  ListUsers,
  OpenList,
} from "../../data/types";
import { clean, lengthOf } from "../../transfer/names";
import { codeOf, DialogElement, dialogStyles } from "../kit/dialog-element";
import { alert, button, icon, textField, toggle } from "../kit/ha";
import { Watcher } from "../watcher";

const MAX_NAME = 60;

type Role = "none" | "viewer" | "editor";
type Step =
  | { kind: "all" }
  | { kind: "create" }
  | { kind: "rename" | "access" | "reset" | "delete"; id: string };

const ERRORS: Record<ErrorCode, string> = {
  disconnected: "listsErrorOffline",
  refused: "listsErrorRefused",
  access_lost: "listLost",
  too_many: "listsErrorTooMany",
  invalid: "listsErrorName",
  unknown: "listsErrorUnknown",
};

/**
 * The lists: open, create, rename, empty, delete, and who can open them.
 *
 * Opening one dispatches "sl-navigate" with the path "?list=<id>", the same address
 * as the notifications of the reminders.
 */
@customElement("sl-lists-dialog")
export class SlListsDialog extends DialogElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) lists?: Lists;
  /** The open one, if there is one. */
  @property({ attribute: false }) list?: OpenList;

  @state() private step: Step = { kind: "all" };
  @state() private expanded: string | null = null;
  @state() private name = "";
  @state() private isRestricted = false;
  @state() private users: ListUsers["users"] | null = null;
  @state() private roles: ReadonlyMap<string, Role> = new Map();
  @state() private error: string | null = null;
  @state() private isBusy = false;

  constructor() {
    super();
    new Watcher(this, () => this.lists);
  }

  protected override onOpen(): void {
    this.show({ kind: "all" });
  }

  private nameOf(info: ListInfo): string {
    return info.name ?? this.t("listMain");
  }

  private show(step: Step): void {
    this.step = step;
    this.expanded = null;
    this.error = null;
    this.name = "";
    this.isRestricted = false;
    this.users = null;
    if (step.kind === "rename" || step.kind === "access") {
      const info = this.lists?.all?.find((one) => one.id === step.id);
      this.name = info ? this.nameOf(info) : "";
      this.isRestricted = info?.isRestricted ?? false;
    }
    if (step.kind === "access") void this.loadUsers(step);
    void this.focusStep();
  }

  private openList(id: string): void {
    this.open = false;
    if (id === this.list?.info.id) return;
    this.dispatchEvent(
      new CustomEvent("sl-navigate", {
        bubbles: true,
        composed: true,
        detail: { path: `?list=${encodeURIComponent(id)}` },
      }),
    );
  }

  /** One at a time; what fails is said, and the user can try again. */
  private async run(
    action: (lists: Lists) => Promise<void>,
    isDelete = false,
  ): Promise<void> {
    if (!this.lists || this.isBusy) return;
    this.isBusy = true;
    this.error = null;
    try {
      await action(this.lists);
    } catch (error) {
      const code = codeOf(error);
      const isRefused = isDelete && (code === "refused" || code === "invalid");
      this.error = isRefused ? "listsErrorDelete" : ERRORS[code];
    } finally {
      this.isBusy = false;
    }
  }

  private checkedName(): string | null {
    const name = clean(this.name);
    if (name && lengthOf(name) <= MAX_NAME) return name;
    this.error = "listsErrorName";
    return null;
  }

  private async create(): Promise<void> {
    const name = this.checkedName();
    if (!name) return;
    let created: string | undefined;
    await this.run(async (lists) => {
      created = await lists.create(name, this.isRestricted);
    });
    if (!created) return;
    this.toast(this.t("listsCreated", { name }));
    // Restricted: nobody else can open it before being chosen.
    if (this.isRestricted && this.lists?.all?.some(({ id }) => id === created))
      this.show({ kind: "access", id: created });
    else this.openList(created);
  }

  private rename(id: string): void {
    const name = this.checkedName();
    if (!name) return;
    void this.run(async (lists) => {
      await lists.rename(id, name);
      this.show({ kind: "all" });
    });
  }

  private resetList(info: ListInfo): void {
    void this.run(async (lists) => {
      await lists.reset(info.id);
      this.toast(this.t("listsResetDone", { name: this.nameOf(info) }));
      this.show({ kind: "all" });
    });
  }

  private removeList(info: ListInfo): void {
    void this.run(async (lists) => {
      await lists.remove(info.id);
      this.toast(this.t("listsDeleted", { name: this.nameOf(info) }));
      this.show({ kind: "all" });
    }, true);
  }

  private loadUsers(step: Step & { id: string }): Promise<void> {
    return this.run(async (lists) => {
      const { users, editors, viewers } = await lists.users(step.id);
      if (this.step !== step) return;
      const roleOf = (id: string): Role =>
        editors.includes(id)
          ? "editor"
          : viewers.includes(id)
            ? "viewer"
            : "none";
      this.roles = new Map(users.map(({ id }) => [id, roleOf(id)]));
      this.users = users;
    });
  }

  private saveAccess(id: string): void {
    const withRole = (role: Role) =>
      [...this.roles]
        .filter(([, value]) => value === role)
        .map(([user]) => user);
    void this.run(async (lists) => {
      // The choices stay known while everybody has access.
      await lists.setAccess(
        id,
        this.isRestricted,
        withRole("editor"),
        withRole("viewer"),
      );
      this.toast(this.t("listsAccessSaved"));
      this.show({ kind: "all" });
    });
  }

  protected override render() {
    const { step, t } = this;
    const error = this.error
      ? alert({ type: "error", text: t(this.error) })
      : nothing;
    const cancel = {
      label: t("cancel"),
      onClick: () => this.show({ kind: "all" }),
      look: "plain" as const,
      disabled: this.isBusy,
    };
    if (step.kind === "all") return this.renderAll();
    if (step.kind === "create") {
      return this.dialog({
        title: t("listsNew"),
        isSticky: this.name !== "",
        content: html`${this.renderName(() => void this.create())}
        ${toggle({
          label: t("listsRestrict"),
          hint: t("listsRestrictHint"),
          checked: this.isRestricted,
          onChange: (checked) => (this.isRestricted = checked),
        })}
        ${error}`,
        actions: [
          cancel,
          {
            label: t("listsCreate"),
            onClick: () => void this.create(),
            disabled: this.isBusy || !clean(this.name),
          },
        ],
      });
    }
    const info = this.lists?.all?.find((one) => one.id === step.id);
    // Deleted by somebody else, or no longer allowed.
    const isAllowed = step.kind === "rename" ? info?.canWrite : info?.canManage;
    if (!info || !isAllowed) {
      return this.dialog({
        title: t("listsTitle"),
        content: alert({
          type: "error",
          text: t(info ? "listsErrorRefused" : "listLost"),
        }),
        actions: [{ ...cancel, label: t("listsTitle") }],
      });
    }
    if (step.kind === "rename") {
      return this.dialog({
        title: t("listsRenameTitle"),
        isSticky: true,
        content: html`${this.renderName(() => this.rename(step.id))} ${error}`,
        actions: [
          cancel,
          {
            label: t("save"),
            onClick: () => this.rename(step.id),
            disabled: this.isBusy || !clean(this.name),
          },
        ],
      });
    }
    if (step.kind === "reset") {
      return this.dialog({
        title: t("listsResetTitle", { name: this.nameOf(info) }),
        content: html`<p>${t("listsResetBody")}</p>
          ${error}`,
        actions: [
          cancel,
          {
            label: t("listsReset"),
            onClick: () => this.resetList(info),
            danger: true,
            disabled: this.isBusy,
          },
        ],
      });
    }
    if (step.kind === "delete") {
      return this.dialog({
        title: t("listsDeleteTitle", { name: this.nameOf(info) }),
        content: html`<p>${t("listsDeleteBody")}</p>
          ${error}`,
        actions: [
          cancel,
          {
            label: t("delete"),
            onClick: () => this.removeList(info),
            danger: true,
            disabled: this.isBusy,
          },
        ],
      });
    }
    return this.dialog({
      title: t("listsAccess"),
      isSticky: true,
      content: html`${this.renderAccess(info)} ${error}`,
      actions: [
        cancel,
        this.users
          ? {
              label: t("save"),
              onClick: () => this.saveAccess(step.id),
              disabled: this.isBusy,
            }
          : {
              label: t("retry"),
              onClick: () => this.show({ kind: "access", id: step.id }),
              disabled: this.isBusy,
            },
      ],
    });
  }

  private renderAll() {
    const { t } = this;
    const all = this.lists?.all;
    return this.dialog({
      title: t("listsTitle"),
      content: !all
        ? html`<p class="secondary" role="status">${t("loading")}</p>`
        : all.length === 0
          ? html`<p>${t("listNone")}</p>`
          : html`<ul class="lists">
              ${repeat(
                all,
                (info) => info.id,
                (info) => this.renderList(info),
              )}
            </ul>`,
      actions: this.lists?.canCreate
        ? [
            {
              label: t("listsNew"),
              onClick: () => this.show({ kind: "create" }),
            },
          ]
        : [],
    });
  }

  private renderList(info: ListInfo) {
    const { t } = this;
    const { id } = info;
    const isOpened = id === this.list?.info.id;
    const isExpanded = this.expanded === id;
    const isOnly = this.lists?.all?.length === 1;
    const details = [
      isOpened && t("listsOpened"),
      info.isRestricted && t("listsRestricted"),
      !info.canWrite && t("listsReadOnly"),
    ].filter(Boolean);
    return html`<li class=${isOpened ? "opened" : ""}>
      <div class="row">
        <button
          type="button"
          class="open"
          aria-current=${isOpened ? "true" : nothing}
          @click=${() => this.openList(id)}
        >
          <span class="mark">${isOpened ? icon("check") : nothing}</span>
          <span
            >${this.nameOf(info)}${
              details.length
                ? html`<br /><span class="secondary"
                      >${details.join(" · ")}</span
                    >`
                : nothing
            }</span
          >
        </button>
        ${
          info.canWrite || info.canManage
            ? html`<button
                type="button"
                class="icon-button"
                aria-label=${t("listsMore", { name: this.nameOf(info) })}
                aria-expanded=${isExpanded}
                @click=${() => {
                  this.expanded = isExpanded ? null : id;
                }}
              >
                ${icon("dots")}
              </button>`
            : nothing
        }
      </div>
      ${
        isExpanded
          ? html`<div class="actions">
              ${
                info.canWrite
                  ? button({
                      label: t("listsRename"),
                      onClick: () => this.show({ kind: "rename", id }),
                      look: "plain",
                    })
                  : nothing
              }
              ${
                info.canManage
                  ? html`${button({
                      label: t("listsAccess"),
                      onClick: () => this.show({ kind: "access", id }),
                      look: "plain",
                    })}
                    ${button({
                      label: t("listsReset"),
                      onClick: () => this.show({ kind: "reset", id }),
                      look: "plain",
                      danger: true,
                    })}
                    ${
                      // The last list cannot be deleted.
                      isOnly
                        ? nothing
                        : button({
                            label: t("delete"),
                            onClick: () => this.show({ kind: "delete", id }),
                            look: "plain",
                            danger: true,
                          })
                    }`
                  : nothing
              }
            </div>`
          : nothing
      }
    </li>`;
  }

  private renderName(onEnter: () => void) {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !event.isComposing) onEnter();
    };
    return html`<div @keydown=${onKey}>
      ${textField({
        label: this.t("listsName"),
        value: this.name,
        maxLength: MAX_NAME,
        autofocus: true,
        onInput: (value) => {
          this.name = value;
          this.error = null;
        },
      })}
    </div>`;
  }

  private renderAccess(info: ListInfo) {
    const { t, users } = this;
    const option = (isRestricted: boolean, label: string) =>
      html`<label class="choice"
        ><input
          type="radio"
          name="access"
          .checked=${this.isRestricted === isRestricted}
          @change=${() => {
            this.isRestricted = isRestricted;
          }}
        />${label}</label
      >`;
    return html`<h3>${this.nameOf(info)}</h3>
      <div role="radiogroup" aria-label=${t("listsAccess")}>
        ${option(false, t("listsAccessAll"))}
        ${option(true, t("listsAccessSome"))}
      </div>
      ${
        !this.isRestricted
          ? nothing
          : !users
            ? this.error
              ? nothing
              : html`<p class="secondary" role="status">${t("loading")}</p>`
            : html`${
                  users.length === 0
                    ? html`<p>${t("listsNoUsers")}</p>`
                    : html`<ul class="users">
                        ${repeat(
                          users,
                          (user) => user.id,
                          (user) => this.renderUser(user),
                        )}
                      </ul>`
                }
                <p class="secondary">${t("listsAccessNote")}</p>`
      }`;
  }

  private renderUser({ id, name, canWrite }: ListUsers["users"][number]) {
    const { t } = this;
    // The options of the integration win over the list.
    const chosen = this.roles.get(id) ?? "none";
    const role = chosen === "editor" && !canWrite ? "viewer" : chosen;
    const options: [Role, string][] = [
      ["none", t("listsRoleNone")],
      ["viewer", t("listsRoleViewer")],
    ];
    if (canWrite) options.push(["editor", t("listsRoleEditor")]);
    return html`<li>
      <label class="field user">
        <span
          >${name}${
            canWrite
              ? nothing
              : html`<br /><span class="secondary"
                    >${t("listsOnlyViewer")}</span
                  >`
          }</span
        >
        <select
          @change=${(event: Event) => {
            const value = (event.target as HTMLSelectElement).value as Role;
            this.roles = new Map(this.roles).set(id, value);
          }}
        >
          ${options.map(
            ([value, label]) =>
              html`<option value=${value} ?selected=${value === role}>
                ${label}
              </option>`,
          )}
        </select>
      </label>
    </li>`;
  }

  static override styles = [
    ...dialogStyles,
    css`
      .lists > li {
        border-radius: 12px;
      }
      .lists > li + li {
        margin-top: 4px;
      }
      .opened {
        background: color-mix(
          in srgb,
          var(--primary-color, #009ac7) 12%,
          transparent
        );
      }
      .row {
        display: flex;
        align-items: center;
      }
      .open {
        color: inherit;
        font: inherit;
        flex: 1;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
        min-height: 56px;
        padding: 8px 12px;
        border: 0;
        border-radius: 12px;
        background: none;
        font-size: var(--ha-font-size-l, 16px);
        text-align: start;
        cursor: pointer;
      }
      .open .secondary {
        font-size: var(--ha-font-size-m, 14px);
      }
      .mark {
        flex: none;
        width: 24px;
        color: var(--primary-color, #009ac7);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding: 0 8px 8px 40px;
      }
      .field.user {
        flex-direction: row;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
      }
      .user > span {
        flex: 1;
        min-width: 0;
      }
      .field.user select {
        width: auto;
        max-width: 55%;
      }
      .choice {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 48px;
        cursor: pointer;
      }
      .choice input {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--primary-color);
      }
    `,
  ];
}
