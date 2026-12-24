import { css, html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Item, Suitcase } from "../../data/types";
import "../items/item-dialog";
import { button, card, checkbox, icon, menu } from "../kit/ha";
import "../kit/stepper";
import { styles } from "../kit/styles";
import {
  type Contents,
  contentsOf,
  itemTitle,
  ownerName,
  progressBar,
} from "../parts";
import { Screen } from "../screen";
import "./suitcase-dialog";

type Side = "inside" | "toPack";

/** One suitcase: what is inside, and what can still go in. */
@customElement("sl-suitcase")
export class SlSuitcase extends Screen {
  @property({ attribute: false }) suitcaseId!: string;
  @property({ type: Boolean, reflect: true }) narrow = false;

  /** On a phone, one list at a time. */
  @state() private side?: Side;
  @state() private dialog?: "edit" | "add";

  protected override render() {
    const { t } = this;
    const suitcase = this.data.suitcases.find(
      (one) => one.id === this.suitcaseId,
    );
    if (!suitcase) {
      return html`<div class="empty">
        ${icon("bagSuitcase")}
        <p>${t("notFound")}</p>
      </div>`;
    }
    const contents = contentsOf(this.data, suitcase.id);
    const { inside, expected, others } = contents;
    const counts = {
      inside: inside.length,
      toPack: expected.length + others.length,
    };
    // An empty suitcase opens on what can go in.
    this.side ??= inside.length > 0 ? "inside" : "toPack";
    const shows = (side: Side) => !this.narrow || this.side === side;
    return html`<div class="page">
        ${this.renderHead(suitcase, contents)}
        ${this.narrow ? this.renderSides(counts) : nothing}
        <div class="columns">
          ${
            shows("inside")
              ? this.renderColumn(
                  "inside",
                  counts.inside,
                  this.renderInside(suitcase, contents),
                )
              : nothing
          }
          ${
            shows("toPack")
              ? this.renderColumn(
                  "toPack",
                  counts.toPack,
                  this.renderToPack(suitcase, contents),
                )
              : nothing
          }
        </div>
      </div>
      ${
        this.canWrite
          ? button({
              className: "add",
              icon: "plus",
              label: t("add"),
              onClick: () => (this.dialog = "add"),
            })
          : nothing
      }
      ${this.renderDialog(suitcase)}`;
  }

  private renderHead(suitcase: Suitcase, contents: Contents) {
    const { t } = this;
    const { pieces, expectedPieces } = contents;
    const total = pieces + expectedPieces;
    return card(
      html`<div class="head">
        <span class="badge">${icon("bagSuitcase")}</span>
        <div class="text">
          <h2>${suitcase.name}</h2>
          ${
            suitcase.location
              ? html`<span class="secondary">${suitcase.location}</span>`
              : nothing
          }
          <span class="secondary">${t("pieces", { count: pieces })}</span>
          ${
            expectedPieces > 0
              ? html`<span class="strong"
                  >${t("suitcaseExpected", { count: expectedPieces })}</span
                >`
              : nothing
          }
          ${total > 0 ? progressBar(t("progress"), pieces, total) : nothing}
        </div>
        ${
          this.canWrite
            ? menu({
                label: t("more"),
                items: [
                  {
                    label: t("suitcaseInTheTrunk"),
                    icon: "car",
                    onSelect: () => this.go(`trunk/${suitcase.id}`),
                  },
                  {
                    label: t("edit"),
                    icon: "pencil",
                    onSelect: () => (this.dialog = "edit"),
                  },
                  {
                    label: t("delete"),
                    icon: "trash",
                    danger: true,
                    onSelect: () => this.delete(suitcase),
                  },
                ],
              })
            : nothing
        }
      </div>`,
      "menu-card",
    );
  }

  private renderSides(counts: Record<Side, number>) {
    const tab = (side: Side, label: string) =>
      html`<button
        type="button"
        aria-pressed=${side === this.side}
        @click=${() => (this.side = side)}
      >
        ${this.t(label)} (${counts[side]})
      </button>`;
    return html`<div class="sides">
      ${tab("inside", "suitcaseInside")} ${tab("toPack", "suitcaseToPack")}
    </div>`;
  }

  private renderColumn(side: Side, count: number, content: TemplateResult) {
    const title = side === "inside" ? "suitcaseInside" : "suitcaseToPack";
    return html`<section>
      <h2 class=${this.narrow ? "visually-hidden" : "section-title"}>
        ${this.t(title)} (${count})
      </h2>
      ${content}
    </section>`;
  }

  private renderInside(suitcase: Suitcase, { inside }: Contents) {
    if (inside.length === 0) {
      return html`<div class="empty">
        ${icon("bagSuitcase")}
        <p>${this.t("suitcaseEmpty")}</p>
        ${
          this.canWrite
            ? html`<p class="secondary">${this.t("suitcaseEmptyHint")}</p>`
            : nothing
        }
      </div>`;
    }
    return card(
      html`<ul class="rows">
        ${inside.map((one) =>
          this.renderRow(suitcase, one.item, one.quantity, true),
        )}
      </ul>`,
    );
  }

  private renderToPack(
    suitcase: Suitcase,
    { inside, expected, others }: Contents,
  ) {
    if (expected.length + others.length === 0) {
      return html`<div class="empty">
        ${icon("checkCircle")}
        <p>${this.t("suitcaseNothingToPack")}</p>
      </div>`;
    }
    const quantityOf = (item: Item) =>
      inside.find((one) => one.item.id === item.id)?.quantity ?? 0;
    const group = (title: string, items: Item[]) =>
      items.length === 0
        ? nothing
        : html`<h3 class="section-title secondary">${this.t(title)}</h3>
            ${card(
              html`<ul class="rows">
                ${items.map((item) =>
                  this.renderRow(suitcase, item, quantityOf(item), false),
                )}
              </ul>`,
            )}`;
    return html`${group("suitcasePlannedHere", expected)}
    ${group("suitcaseNotPlannedHere", others)}`;
  }

  /** `quantity`: how many are in this suitcase already. */
  private renderRow(
    suitcase: Suitcase,
    item: Item,
    quantity: number,
    isInside: boolean,
  ) {
    const { t } = this;
    const names = { item: item.name, suitcase: suitcase.name };
    const planned = item.plannedQuantity;
    const details = [ownerName(t, item)];
    if (quantity > 0 && (planned > 1 || quantity > 1)) {
      details.push(t("quantityHere", { count: quantity, planned }));
    }
    const other = item.plannedSuitcase;
    if (!isInside && other && other.id !== suitcase.id) {
      details.push(t("itemPlannedFor", { suitcase: other.name }));
    }
    const title =
      isInside || item.remaining === 1
        ? isInside
          ? itemTitle(t, item)
          : item.name
        : t("itemTimes", { name: item.name, count: item.remaining });
    return html`<li class="row">
      <span class="check-space">
        ${checkbox({
          name: t(isInside ? "takeOut" : "packIn", names),
          checked: isInside,
          disabled: !this.canWrite,
          onChange: () =>
            this.write(
              () =>
                this.list.pack(
                  item.id,
                  suitcase.id,
                  isInside ? 0 : quantity + item.remaining,
                ),
              t(isInside ? "takenOut" : "packed", names),
            ),
        })}
      </span>
      <button
        type="button"
        class="main"
        @click=${() => this.go(`items/${item.id}`)}
      >
        <span class="text">
          <span class="name">${title}</span>
          <span class="secondary">${details.join(" · ")}</span>
        </span>
      </button>
      ${
        this.canWrite && (planned > 1 || quantity > 1)
          ? html`<sl-stepper
              .t=${t}
              .label=${item.name}
              .value=${quantity}
              @sl-step=${(event: CustomEvent<number>) =>
                this.write(() =>
                  this.list.pack(item.id, suitcase.id, event.detail),
                )}
            ></sl-stepper>`
          : nothing
      }
    </li>`;
  }

  private delete(suitcase: Suitcase): void {
    const isDone = this.write(
      () => this.list.deleteSuitcase(suitcase.id),
      this.t("suitcaseDeleted", { name: suitcase.name }),
    );
    if (isDone) this.leave();
  }

  private renderDialog(suitcase: Suitcase) {
    const onClosed = () => (this.dialog = undefined);
    if (this.dialog === "edit") {
      return html`<sl-suitcase-dialog
        .list=${this.list}
        .t=${this.t}
        .suitcase=${suitcase}
        @sl-closed=${onClosed}
      ></sl-suitcase-dialog>`;
    }
    if (this.dialog === "add") {
      return html`<sl-item-dialog
        .list=${this.list}
        .t=${this.t}
        .language=${this.hass.language}
        .suitcase=${suitcase}
        @sl-closed=${onClosed}
      ></sl-item-dialog>`;
    }
    return nothing;
  }

  static override styles = [
    styles,
    css`
      .columns {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: start;
        gap: var(--gap);
      }
      :host([narrow]) .columns {
        grid-template-columns: minmax(0, 1fr);
      }
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
        min-width: 0;
      }
      .sides {
        display: flex;
        border-bottom: 1px solid var(--divider-color);
      }
      .sides button {
        flex: 1;
        min-height: 48px;
        border: none;
        border-bottom: 2px solid transparent;
        color: var(--secondary-text-color);
        background: none;
        font: inherit;
        font-weight: 500;
        cursor: pointer;
      }
      .sides button[aria-pressed="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }
    `,
  ];
}
