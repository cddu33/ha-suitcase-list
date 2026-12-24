import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Item } from "../../data/types";
import { button, card, chip, icon, textField } from "../kit/ha";
import { styles } from "../kit/styles";
import {
  CATEGORIES,
  categoryBadge,
  categoryName,
  categoryOf,
  itemStatus,
  itemTitle,
  ownerName,
} from "../parts";
import { Screen } from "../screen";
import { simplify } from "./catalog";
import "./item-dialog";

/** In the address, for the items that belong to nobody. */
const SHARED = "shared";

/** Everything that is taken: where each item is, and what remains. */
@customElement("sl-items")
export class SlItems extends Screen {
  /** Of the address: the filters are still there when coming back from an item. */
  @property({ attribute: false }) query = "";

  @state() private search = "";
  @state() private isAdding = false;

  private get filters(): { remaining: boolean; owner: string | null } {
    const query = new URLSearchParams(this.query);
    return {
      remaining: query.get("filter") === "remaining",
      owner: query.get("owner"),
    };
  }

  private setFilters(remaining: boolean, owner: string | null): void {
    const query = new URLSearchParams();
    if (remaining) query.set("filter", "remaining");
    if (owner) query.set("owner", owner);
    this.go(query.size ? `items?${query.toString()}` : "items", true);
  }

  private find(): Item[] {
    const { remaining, owner } = this.filters;
    const text = simplify(this.search);
    return this.data.items.filter(
      (item) =>
        (!remaining || item.remaining > 0) &&
        (!owner || (item.owner?.id ?? SHARED) === owner) &&
        (!text || simplify(item.name).includes(text)),
    );
  }

  protected override render() {
    const { t } = this;
    const hasItems = this.data.items.length > 0;
    return html`<div class="page">
        ${hasItems ? this.renderList() : this.renderEmpty()}
      </div>
      ${
        this.canWrite && hasItems
          ? button({
              className: "add",
              icon: "plus",
              label: t("add"),
              onClick: () => (this.isAdding = true),
            })
          : nothing
      }
      ${
        this.isAdding
          ? html`<sl-item-dialog
              .list=${this.list}
              .t=${t}
              .language=${this.hass.language}
              @sl-closed=${() => (this.isAdding = false)}
            ></sl-item-dialog>`
          : nothing
      }`;
  }

  private renderEmpty() {
    const { t } = this;
    return html`<div class="empty">
      ${icon("checkList")}
      <p>${t("itemsEmpty")}</p>
      ${
        this.canWrite
          ? html`<p class="secondary">${t("itemsEmptyHint")}</p>
              ${button({
                label: t("add"),
                icon: "plus",
                onClick: () => (this.isAdding = true),
              })}
              ${button({
                label: t("importText"),
                look: "plain",
                onClick: () => this.go("settings/import"),
              })}`
          : nothing
      }
    </div>`;
  }

  private renderList() {
    const { t } = this;
    const found = this.find();
    const groups = CATEGORIES.map((category) => ({
      category,
      items: found.filter((item) => categoryOf(item.categoryKey) === category),
    })).filter((group) => group.items.length > 0);
    return html`
      ${textField({
        label: t("itemsSearch"),
        type: "search",
        value: this.search,
        onInput: (value) => (this.search = value),
      })}
      ${this.renderFilters()}
      ${
        groups.length === 0
          ? html`<div class="empty">
              ${icon("search")}
              <p>${t(this.search ? "itemsNotFound" : "itemsNoneHere")}</p>
            </div>`
          : groups.map(
              ({ category, items }) =>
                html`<section>
                  <h2 class="section-title">${categoryName(t, category)}</h2>
                  ${card(
                    html`<ul class="rows">
                      ${items.map((item) => this.renderItem(item))}
                    </ul>`,
                  )}
                </section>`,
            )
      }
    `;
  }

  private renderFilters() {
    const { t } = this;
    const { remaining, owner } = this.filters;
    const { persons } = this.data;
    const byOwner = (id: string, label: string) =>
      chip({
        label,
        selected: owner === id,
        onClick: () => this.setFilters(remaining, owner === id ? null : id),
      });
    return html`<div class="chips" role="group" aria-label=${t("itemsFilters")}>
      ${chip({
        label: t("toPack"),
        selected: remaining,
        onClick: () => this.setFilters(!remaining, owner),
      })}
      ${persons.map(({ id, name }) => byOwner(id, name))}
      ${persons.length > 0 ? byOwner(SHARED, t("ownerShared")) : nothing}
    </div>`;
  }

  private renderItem(item: Item) {
    const { t } = this;
    const places = item.isLoose
      ? [t("looseTitle")]
      : item.packed.map(({ suitcase, quantity }) =>
          item.plannedQuantity > 1
            ? `${suitcase.name} (${quantity})`
            : suitcase.name,
        );
    const planned = item.plannedSuitcase;
    // Said once if a part of it is already there.
    const isThere = item.packed.some((one) => one.suitcase.id === planned?.id);
    if (item.remaining > 0 && planned && !isThere) {
      places.push(t("itemPlannedFor", { suitcase: planned.name }));
    }
    return html`<li class="row">
      <button
        type="button"
        class="main"
        @click=${() => this.go(`items/${item.id}`)}
      >
        ${categoryBadge(item.categoryKey)}
        <span class="text">
          <span class="name">${itemTitle(t, item)}</span>
          <span class="secondary"
            >${[ownerName(t, item), ...places].join(" · ")}</span
          >
          ${itemStatus(t, item)}
        </span>
        ${icon("chevron")}
      </button>
    </li>`;
  }

  static override styles = [
    styles,
    css`
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `,
  ];
}
