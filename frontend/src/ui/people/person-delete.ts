import { css, html, LitElement } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { OpenList, Person, Undo } from "../../data/types";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { alert, button } from "../kit/ha";
import { styles } from "../kit/styles";

/** Nobody, everything deleted, or the identifier of another person. */
type Choice = "share" | "delete" | { to: string };

/** Asks what becomes of the items of a person before deleting them. */
@customElement("sl-person-delete")
export class SlPersonDelete extends LitElement {
  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) person!: Person;

  @state() private hasFailed = false;
  @query("sl-dialog") private dialog!: SlDialog;

  private get items() {
    return this.list.snapshot!.items.filter(
      (item) => item.owner?.id === this.person.id,
    );
  }

  private choose(choice: Choice): void {
    const { list, person, items } = this;
    const undos: Undo[] = [];
    try {
      if (choice === "delete") {
        for (const item of items) undos.push(list.deleteItem(item.id));
      }
      // First: the items are then nobody's, and "Undo" gives them back.
      undos.push(list.deletePerson(person.id));
      if (typeof choice === "object") {
        for (const { id, plannedSuitcase, ...item } of items) {
          list.saveItem({
            id,
            name: item.name,
            nameIsCustom: item.nameIsCustom,
            catalogKey: item.catalogKey,
            categoryKey: item.categoryKey,
            plannedQuantity: item.plannedQuantity,
            plannedSuitcaseId: plannedSuitcase?.id ?? null,
            ownerId: choice.to,
          });
        }
      }
    } catch {
      this.hasFailed = true;
      return;
    }
    this.dispatchEvent(
      new CustomEvent("sl-toast", {
        detail: {
          message: this.t("personDeleted", { name: person.name }),
          // Once given to somebody, the items no longer come back by themselves.
          undo:
            typeof choice === "object"
              ? undefined
              : () => undos.reverse().forEach((undo) => undo()),
        },
        bubbles: true,
        composed: true,
      }),
    );
    this.dialog.close();
  }

  protected override render() {
    const { t, person } = this;
    const others = this.list.snapshot!.persons.filter(
      (one) => one.id !== person.id,
    );
    const answer = (label: string, choice: Choice, danger = false) =>
      button({
        label,
        look: danger ? "plain" : "filled",
        danger,
        onClick: () => this.choose(choice),
      });
    return html`<sl-dialog
      .heading=${t("personDelete", { name: person.name })}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form answers">
        ${this.hasFailed ? alert({ type: "error", text: t("notSaved") }) : ""}
        <p>${t("personQuestion", { count: this.items.length })}</p>
        ${answer(t("personShare"), "share")}
        ${others.map((one) =>
          answer(t("personGive", { name: one.name }), { to: one.id }),
        )}
        ${answer(t("personDeleteItems"), "delete", true)}
      </div>
      <div slot="footer" class="footer">
        ${button({
          label: t("cancel"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
      </div>
    </sl-dialog>`;
  }

  static override styles = [
    styles,
    css`
      .answers {
        gap: var(--ha-space-3, 12px);
      }
    `,
  ];
}
