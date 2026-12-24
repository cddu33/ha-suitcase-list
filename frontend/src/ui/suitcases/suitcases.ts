import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { Item, Suitcase } from "../../data/types";
import { formatMoment, localNow } from "../dates";
import { button, card, checkbox, icon } from "../kit/ha";
import { styles } from "../kit/styles";
import {
  categoryBadge,
  contentsOf,
  itemTitle,
  ownerName,
  progressBar,
  progressOf,
  reminderTitle,
} from "../parts";
import { momentOf } from "../reminders/moments";
import { Screen } from "../screen";
import "./suitcase-dialog";

const NUMBERS = {
  trunk: "numberTrunk",
  roofBox: "numberRoofBox",
  car: "numberCar",
};

/** What remains to pack, the next reminder, and the suitcases. */
@customElement("sl-suitcases")
export class SlSuitcases extends Screen {
  @state() private isAdding = false;

  protected override render() {
    const { t } = this;
    const { suitcases, items } = this.data;
    const loose = items.filter((item) => item.isLoose);
    const isEmpty = suitcases.length === 0 && items.length === 0;
    return html`<div class="page">
        ${isEmpty ? this.renderWelcome() : this.renderProgress()}
        ${this.renderReminder()}
        <h2 class="visually-hidden">${t("navSuitcases")}</h2>
        <div class="grid">
          ${suitcases.map((suitcase) => this.renderSuitcase(suitcase))}
        </div>
        ${loose.length > 0 ? this.renderLoose(loose) : nothing}
      </div>
      ${
        this.canWrite && !isEmpty
          ? button({
              className: "add",
              icon: "plus",
              label: t("suitcaseAdd"),
              onClick: () => (this.isAdding = true),
            })
          : nothing
      }
      ${
        this.isAdding
          ? html`<sl-suitcase-dialog
              .list=${this.list}
              .t=${t}
              @sl-closed=${() => (this.isAdding = false)}
            ></sl-suitcase-dialog>`
          : nothing
      }`;
  }

  private renderWelcome() {
    return html`<div class="empty">
      ${icon("bagSuitcase")}
      <p>${this.t("suitcasesEmpty")}</p>
      ${
        this.canWrite
          ? button({
              label: this.t("suitcaseFirst"),
              onClick: () => (this.isAdding = true),
            })
          : nothing
      }
    </div>`;
  }

  private renderProgress() {
    const { t } = this;
    const { planned, remaining } = progressOf(this.data.items);
    if (planned === 0) return nothing;
    return card(
      html`<div class="progress">
        <h2>
          ${
            remaining > 0
              ? t("remainingOf", { remaining, planned })
              : t("allDone", { count: planned })
          }
        </h2>
        ${progressBar(t("progress"), planned - remaining, planned)}
        ${
          remaining > 0
            ? button({
                label: t("seeRemaining"),
                look: "filled",
                onClick: () => this.go("items?filter=remaining"),
              })
            : nothing
        }
      </div>`,
    );
  }

  private renderReminder() {
    const now = localNow(this.hass);
    const { departure, reminders } = this.data;
    const next = reminders
      .filter((one) => !one.isDone)
      .map((one) => ({ one, moment: momentOf(one, departure) }))
      .filter(({ moment }) => moment !== null && moment >= now)
      .sort((a, b) => (a.moment! < b.moment! ? -1 : 1))[0];
    if (!next) return nothing;
    return card(
      html`<button
        type="button"
        class="main"
        @click=${() => this.go("reminders")}
      >
        <span class="badge">${icon("bell")}</span>
        <span class="text">
          <span class="name">${this.t("reminderNext")}</span>
          <span class="secondary">${reminderTitle(this.t, next.one)}</span>
          <span class="secondary"
            >${formatMoment(this.hass, next.moment!)}</span
          >
        </span>
        ${icon("chevron")}
      </button>`,
    );
  }

  private renderSuitcase(suitcase: Suitcase) {
    const { t } = this;
    const { inside, pieces, expectedPieces } = contentsOf(
      this.data,
      suitcase.id,
    );
    const placement = this.data.placements.find(
      (one) => one.suitcase.id === suitcase.id,
    );
    const where = [
      suitcase.location,
      placement && t(NUMBERS[placement.place], { number: placement.number }),
    ].filter(Boolean);
    const contents = [t("suitcaseItems", { count: inside.length })];
    if (pieces > inside.length) contents.push(t("pieces", { count: pieces }));
    const total = pieces + expectedPieces;
    return card(
      html`<button
        type="button"
        class="main"
        @click=${() => this.go(`suitcases/${suitcase.id}`)}
      >
        <span class="badge">${icon("bagSuitcase")}</span>
        <span class="text">
          <span class="name">${suitcase.name}</span>
          <span class="secondary">${contents.join(" · ")}</span>
          ${
            where.length > 0
              ? html`<span class="secondary">${where.join(" · ")}</span>`
              : nothing
          }
          ${
            expectedPieces > 0
              ? html`<span class="strong"
                  >${t("suitcaseExpected", { count: expectedPieces })}</span
                >`
              : nothing
          }
          ${total > 0 ? progressBar(t("progress"), pieces, total) : nothing}
        </span>
        ${icon("chevron")}
      </button>`,
    );
  }

  private renderLoose(items: Item[]) {
    const { t } = this;
    return html`<div class="section-title">
        <h2>${t("looseTitle")}</h2>
        <p class="secondary">${t("looseHint")}</p>
      </div>
      ${card(
        html`<ul class="rows">
          ${items.map(
            (item) =>
              html`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${() => this.go(`items/${item.id}`)}
                >
                  ${categoryBadge(item.categoryKey)}
                  <span class="text">
                    <span class="name">${itemTitle(t, item)}</span>
                    <span class="secondary">${ownerName(t, item)}</span>
                  </span>
                </button>
                ${checkbox({
                  name: `${t("looseLoaded")} : ${item.name}`,
                  label: t("looseLoaded"),
                  checked: item.remaining === 0,
                  disabled: !this.canWrite,
                  onChange: (checked) =>
                    this.write(() =>
                      this.list.pack(
                        item.id,
                        item.id,
                        checked ? item.plannedQuantity : 0,
                      ),
                    ),
                })}
              </li>`,
          )}
        </ul>`,
      )}`;
  }

  static override styles = [
    styles,
    css`
      .progress {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-3, 12px);
        padding: var(--gap);
      }
      .progress .bar {
        height: 10px;
        margin: 0;
        border-radius: 5px;
      }
      .progress > :last-child:not(.bar) {
        align-self: flex-end;
      }
      .main {
        width: 100%;
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `,
  ];
}
