import { css, html, LitElement, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { Item, ItemDraft, OpenList, Suitcase } from "../../data/types";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { button, chip, select, textField, toggle } from "../kit/ha";
import "../kit/stepper";
import { styles } from "../kit/styles";
import { CATEGORIES, categoryName, categoryOf, ownerName } from "../parts";
import { type Article, loadCatalog, sameName, searchCatalog } from "./catalog";

const EMPTY: ItemDraft = {
  name: "",
  nameIsCustom: true,
  catalogKey: null,
  categoryKey: "other",
  ownerId: null,
  plannedQuantity: 1,
  plannedSuitcaseId: null,
  isLoose: false,
};

/** Adds items (into `suitcase`, if given), or changes `item`. */
@customElement("sl-item-dialog")
export class SlItemDialog extends LitElement {
  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property() language = "en";
  @property({ attribute: false }) item?: Item;
  @property({ attribute: false }) suitcase?: Suitcase;

  @state() private draft = EMPTY;
  @state() private packNow = true;
  @state() private error?: string;
  @state() private added = "";
  @state() private catalog: Article[] = [];
  @query("sl-dialog") private dialog!: SlDialog;
  @query(".name-field") private nameField?: HTMLElement;

  protected override willUpdate(): void {
    if (this.hasUpdated || !this.item) return;
    const { item } = this;
    this.draft = {
      name: item.name,
      nameIsCustom: item.nameIsCustom,
      catalogKey: item.catalogKey,
      categoryKey: item.categoryKey,
      ownerId: item.owner?.id ?? null,
      plannedQuantity: item.plannedQuantity,
      plannedSuitcaseId: item.plannedSuitcase?.id ?? null,
      isLoose: item.isLoose ?? false,
    };
  }

  protected override firstUpdated(): void {
    void loadCatalog(this.language).then((found) => (this.catalog = found));
  }

  private change(fields: Partial<ItemDraft>): void {
    this.draft = { ...this.draft, ...fields };
  }

  private rename(name: string): void {
    this.error = undefined;
    // Another name: no longer the one of the catalog.
    this.change({ name, nameIsCustom: true, catalogKey: null });
  }

  private pick(article: Article): void {
    this.error = undefined;
    this.change({
      name: article.label,
      nameIsCustom: false,
      catalogKey: article.key,
      categoryKey: article.category,
    });
  }

  private save(addNext: boolean): void {
    const { draft, t, suitcase } = this;
    if (!draft.name.trim()) {
      this.error = t("errorNameBlank");
      return;
    }
    try {
      // Not packed yet, but added from this suitcase: it is planned there.
      const plannedSuitcaseId =
        suitcase && !this.packNow ? suitcase.id : draft.plannedSuitcaseId;
      const id = this.list.saveItem({
        ...draft,
        plannedSuitcaseId,
        id: this.item?.id,
      });
      if (suitcase && this.packNow) {
        this.list.pack(id, suitcase.id, draft.plannedQuantity);
      }
    } catch {
      this.error = t("notSaved");
      return;
    }
    if (!addNext) {
      this.dialog.close();
      return;
    }
    // The next item often belongs to the same person.
    const { ownerId, plannedSuitcaseId } = draft;
    this.draft = { ...EMPTY, ownerId, plannedSuitcaseId };
    this.added = t("itemAdded", { name: draft.name.trim() });
    this.nameField?.focus();
  }

  protected override render() {
    const { t, draft, item, suitcase } = this;
    const { persons } = this.list.snapshot!;
    return html`<sl-dialog
      sticky
      .heading=${t(item ? "itemEdit" : "itemNew")}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${textField({
          label: t("itemName"),
          value: draft.name,
          error: this.error,
          maxLength: 80,
          autofocus: !item,
          className: "name-field",
          onInput: (value) => this.rename(value),
        })}
        ${this.renderSuggestions()}
        <div class="line">
          <span>${t("itemPlanned")}</span>
          <sl-stepper
            .t=${t}
            .label=${t("itemPlanned")}
            .value=${draft.plannedQuantity}
            .min=${1}
            @sl-step=${(event: CustomEvent<number>) =>
              this.change({ plannedQuantity: event.detail })}
          ></sl-stepper>
        </div>
        ${select({
          label: t("itemOwner"),
          value: draft.ownerId ?? "",
          options: [
            { value: "", label: t("ownerShared") },
            ...persons.map(({ id, name }) => ({ value: id, label: name })),
          ],
          onChange: (value) => this.change({ ownerId: value || null }),
        })}
        ${select({
          label: t("itemCategory"),
          value: categoryOf(draft.categoryKey),
          options: CATEGORIES.map((key) => ({
            value: key,
            label: categoryName(t, key),
          })),
          onChange: (value) => this.change({ categoryKey: value }),
        })}
        ${
          suitcase
            ? toggle({
                label: t("itemPackNow", { suitcase: suitcase.name }),
                checked: this.packNow,
                onChange: (checked) => (this.packNow = checked),
              })
            : this.renderPlace()
        }
      </div>
      <div slot="footer" class="footer">
        <span class="added" role="status">${this.added}</span>
        ${button({
          label: t(item ? "cancel" : "close"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
        ${
          item
            ? nothing
            : button({
                label: t("itemAddNext"),
                look: "filled",
                onClick: () => this.save(true),
              })
        }
        ${button({
          label: t(item ? "save" : "add"),
          onClick: () => this.save(false),
        })}
      </div>
    </sl-dialog>`;
  }

  private renderPlace() {
    const { t, draft } = this;
    const { suitcases } = this.list.snapshot!;
    return html`
      ${
        !draft.isLoose && suitcases.length > 0
          ? html`<div>
              ${select({
                label: t("itemPlannedSuitcase"),
                value: draft.plannedSuitcaseId ?? "",
                options: [
                  { value: "", label: t("itemPlannedNone") },
                  ...suitcases.map(({ id, name }) => ({
                    value: id,
                    label: name,
                  })),
                ],
                onChange: (value) =>
                  this.change({ plannedSuitcaseId: value || null }),
              })}
              <small class="hint">${t("itemPlannedHint")}</small>
            </div>`
          : nothing
      }
      ${toggle({
        label: t("itemLoose"),
        hint: t("looseHint"),
        checked: draft.isLoose ?? false,
        onChange: (isLoose) => this.change({ isLoose }),
      })}
    `;
  }

  private renderSuggestions() {
    const { draft, t } = this;
    if (!draft.name.trim() || draft.name === this.item?.name) return nothing;
    const owners = this.list
      .snapshot!.items.filter(
        (one) => one.id !== this.item?.id && sameName(one.name, draft.name),
      )
      .map((one) => ownerName(t, one));
    const found = draft.catalogKey
      ? []
      : searchCatalog(this.catalog, draft.name);
    return html`
      ${
        owners.length > 0
          ? html`<p class="secondary">
              ${t("itemAlready", { owners: [...new Set(owners)].join(", ") })}
            </p>`
          : nothing
      }
      ${
        found.length > 0
          ? html`<div class="chips">
              ${found.map((article) =>
                chip({
                  label: article.label,
                  selected: false,
                  onClick: () => this.pick(article),
                }),
              )}
            </div>`
          : nothing
      }
    `;
  }

  static override styles = [
    styles,
    css`
      .added {
        flex: 1 1 100%;
        color: var(--success-color);
      }
      .added:empty {
        display: none;
      }
      .hint {
        display: block;
        padding: 4px 16px 0;
      }
    `,
  ];
}
