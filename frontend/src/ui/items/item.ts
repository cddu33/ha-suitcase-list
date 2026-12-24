import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Item } from "../../data/types";
import { card, checkbox, icon, menu } from "../kit/ha";
import "../kit/stepper";
import { styles } from "../kit/styles";
import {
  categoryBadge,
  categoryName,
  itemStatus,
  ownerName,
  reminderTitle,
} from "../parts";
import { Screen } from "../screen";
import "./item-dialog";

/** One item: whose it is, and how many are in each suitcase. */
@customElement("sl-item")
export class SlItem extends Screen {
  @property({ attribute: false }) itemId!: string;
  @state() private isEditing = false;

  protected override render() {
    const { t } = this;
    const item = this.data.items.find((one) => one.id === this.itemId);
    if (!item) {
      return html`<div class="empty">
        ${icon("search")}
        <p>${t("notFound")}</p>
      </div>`;
    }
    return html`<div class="page thin">
        ${this.renderHead(item)}
        <h2 class="section-title">${t("itemWhere")}</h2>
        ${item.isLoose ? this.renderLoose(item) : this.renderPlaces(item)}
        ${this.renderReminders(item)}
      </div>
      ${
        this.isEditing
          ? html`<sl-item-dialog
              .list=${this.list}
              .t=${t}
              .language=${this.hass.language}
              .item=${item}
              @sl-closed=${() => (this.isEditing = false)}
            ></sl-item-dialog>`
          : nothing
      }`;
  }

  private renderHead(item: Item) {
    const { t } = this;
    const { plannedSuitcase, plannedQuantity, packedQuantity } = item;
    const line = (text: string) => html`<span class="secondary">${text}</span>`;
    return card(
      html`<div class="head">
        ${categoryBadge(item.categoryKey)}
        <div class="text">
          <h2>${item.name}</h2>
          ${line(`${ownerName(t, item)} · ${categoryName(t, item.categoryKey)}`)}
          ${line(
            t("itemPlannedPacked", {
              planned: plannedQuantity,
              packed: packedQuantity,
            }),
          )}
          ${
            plannedSuitcase
              ? line(t("itemPlannedFor", { suitcase: plannedSuitcase.name }))
              : nothing
          }
          ${itemStatus(t, item)}
        </div>
        ${this.canWrite ? this.renderMenu(item) : nothing}
      </div>`,
      "menu-card",
    );
  }

  private renderMenu(item: Item) {
    return menu({
      label: this.t("more"),
      items: [
        {
          label: this.t("edit"),
          icon: "pencil",
          onSelect: () => (this.isEditing = true),
        },
        {
          label: this.t("delete"),
          icon: "trash",
          danger: true,
          onSelect: () => this.delete(item),
        },
      ],
    });
  }

  private renderLoose(item: Item) {
    const { t } = this;
    return card(
      html`<div class="loose">
        ${checkbox({
          name: t("looseLoaded"),
          label: t("looseLoaded"),
          checked: item.remaining === 0,
          disabled: !this.canWrite,
          onChange: (checked) =>
            this.pack(item, item.id, checked ? item.plannedQuantity : 0),
        })}
      </div>`,
    );
  }

  private renderPlaces(item: Item) {
    const { t } = this;
    // Who can only read sees only where it is.
    const suitcases = this.canWrite
      ? this.data.suitcases
      : item.packed.map((one) => one.suitcase);
    if (suitcases.length === 0) {
      return html`<p class="secondary">
        ${t(this.canWrite ? "itemNoSuitcase" : "itemNowhere")}
      </p>`;
    }
    const quantityIn = (id: string) =>
      item.packed.find((one) => one.suitcase.id === id)?.quantity ?? 0;
    return card(
      html`<ul class="rows">
        ${suitcases.map(
          ({ id, name, location }) =>
            html`<li class="row">
              <button
                type="button"
                class="main"
                @click=${() => this.go(`suitcases/${id}`)}
              >
                <span class=${quantityIn(id) > 0 ? "strong" : "muted"}
                  >${icon("bagSuitcase")}</span
                >
                <span class="text">
                  <span class="name">${name}</span>
                  ${
                    location
                      ? html`<span class="secondary">${location}</span>`
                      : nothing
                  }
                </span>
              </button>
              ${
                this.canWrite
                  ? html`<sl-stepper
                      .t=${t}
                      .label=${name}
                      .value=${quantityIn(id)}
                      @sl-step=${(event: CustomEvent<number>) =>
                        this.pack(item, id, event.detail)}
                    ></sl-stepper>`
                  : html`<span class="count">${quantityIn(id)}</span>`
              }
            </li>`,
        )}
      </ul>`,
    );
  }

  private renderReminders(item: Item) {
    const reminders = this.data.reminders.filter((reminder) =>
      reminder.items.some((one) => one.id === item.id),
    );
    if (reminders.length === 0) return nothing;
    return html`<h2 class="section-title">${this.t("itemReminders")}</h2>
      ${card(
        html`<ul class="rows">
          ${reminders.map(
            (reminder) =>
              html`<li class="row">
                <button
                  type="button"
                  class="main"
                  @click=${() => this.go("reminders")}
                >
                  ${icon("bell")}
                  <span class="text">${reminderTitle(this.t, reminder)}</span>
                </button>
              </li>`,
          )}
        </ul>`,
      )}`;
  }

  private pack(item: Item, suitcaseId: string, quantity: number): void {
    this.write(() => this.list.pack(item.id, suitcaseId, quantity));
  }

  private delete(item: Item): void {
    const isDone = this.write(
      () => this.list.deleteItem(item.id),
      this.t("itemDeleted", { name: item.name }),
    );
    if (isDone) this.leave();
  }

  static override styles = [
    styles,
    css`
      .loose {
        padding: 8px var(--gap);
      }
      .count {
        padding: 0 16px;
      }
    `,
  ];
}
