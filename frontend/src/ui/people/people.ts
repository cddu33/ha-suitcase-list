import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { Person } from "../../data/types";
import { button, card, icon, menu } from "../kit/ha";
import { styles } from "../kit/styles";
import { progressBar, progressOf } from "../parts";
import { Screen } from "../screen";
import { haPersons, isSameName } from "./ha-persons";
import "./person-delete";
import "./person-dialog";

type Dialog =
  { kind: "edit"; person?: Person } | { kind: "delete"; person: Person };

/** The travelers, and what remains to pack for each of them. */
@customElement("sl-people")
export class SlPeople extends Screen {
  @state() private dialog?: Dialog;

  protected override render() {
    const { t } = this;
    const { persons, items } = this.data;
    const add = () => (this.dialog = { kind: "edit" });
    const hasShared = items.some((item) => item.owner === null);
    return html`<div class="page thin">
        ${
          persons.length === 0
            ? html`<div class="empty">
                ${icon("people")}
                <p>${t("peopleEmpty")}</p>
                ${
                  this.canWrite
                    ? button({ label: t("personNew"), onClick: add })
                    : nothing
                }
              </div>`
            : card(
                html`<ul class="rows">
                  ${persons.map((person) => this.renderRow(person))}
                  ${hasShared ? this.renderRow(null) : nothing}
                </ul>`,
                "menu-card",
              )
        }
      </div>
      ${
        this.canWrite && persons.length > 0
          ? button({
              className: "add",
              icon: "plus",
              label: t("personAdd"),
              onClick: add,
            })
          : nothing
      }
      ${this.renderDialog()}`;
  }

  /** Null: what belongs to everybody. */
  private renderRow(person: Person | null) {
    const { t } = this;
    const items = this.data.items.filter(
      (item) => (item.owner?.id ?? null) === (person?.id ?? null),
    );
    const { planned, remaining } = progressOf(items);
    const name = person?.name ?? t("ownerShared");
    const picture =
      person &&
      haPersons(this.hass).find((one) => isSameName(one.name, name))?.picture;
    return html`<li class="row">
      <button
        type="button"
        class="main"
        @click=${() => this.go(`items?owner=${person?.id ?? "shared"}`)}
      >
        <span class="badge"
          >${icon(person ? "person" : "people")}${
            picture
              ? html`<img
                  src=${picture}
                  alt=""
                  @error=${(event: Event) =>
                    ((event.currentTarget as HTMLElement).hidden = true)}
                />`
              : nothing
          }</span
        >
        <span class="text">
          <span class="name">${name}</span>
          ${
            planned === 0
              ? html`<span class="secondary">${t("personNoItem")}</span>`
              : html`<span class=${remaining > 0 ? "strong" : "secondary"}
                    >${
                      remaining > 0
                        ? t("remainingOf", { remaining, planned })
                        : t("allDone", { count: planned })
                    }</span
                  >
                  ${progressBar(t("progress"), planned - remaining, planned)}`
          }
        </span>
      </button>
      ${
        person && this.canWrite
          ? menu({
              label: t("moreOf", { name: name }),
              items: [
                {
                  label: t("edit"),
                  icon: "pencil",
                  onSelect: () => (this.dialog = { kind: "edit", person }),
                },
                {
                  label: t("delete"),
                  icon: "trash",
                  danger: true,
                  onSelect: () => this.delete(person, items.length),
                },
              ],
            })
          : this.canWrite
            ? html`<span class="no-menu"></span>`
            : nothing
      }
    </li>`;
  }

  /** A question only if there is something to decide. */
  private delete(person: Person, itemCount: number): void {
    if (itemCount > 0) {
      this.dialog = { kind: "delete", person };
      return;
    }
    this.write(
      () => this.list.deletePerson(person.id),
      this.t("personDeleted", { name: person.name }),
    );
  }

  private renderDialog() {
    const { dialog } = this;
    if (!dialog) return nothing;
    const onClosed = () => (this.dialog = undefined);
    return dialog.kind === "edit"
      ? html`<sl-person-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .person=${dialog.person}
          @sl-closed=${onClosed}
        ></sl-person-dialog>`
      : html`<sl-person-delete
          .list=${this.list}
          .t=${this.t}
          .person=${dialog.person}
          @sl-closed=${onClosed}
        ></sl-person-delete>`;
  }

  static override styles = [
    styles,
    css`
      /* The bars have the same length on all the rows. */
      .no-menu {
        width: 48px;
      }
      .badge {
        position: relative;
        overflow: hidden;
      }
      /* Over the icon, which stays if the picture cannot be loaded. */
      .badge img {
        position: absolute;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .badge img[hidden] {
        display: none;
      }
    `,
  ];
}
