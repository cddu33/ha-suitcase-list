import { html, LitElement } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { OpenList, Suitcase } from "../../data/types";
import type { Translate } from "../i18n";
import type { SlDialog } from "../kit/dialog";
import "../kit/dialog";
import { button, chip, textField } from "../kit/ha";
import { styles } from "../kit/styles";

const PLACES = [
  "suitcaseInTrunk",
  "suitcaseInRoofBox",
  "suitcaseUnderSeat",
  "suitcaseOnSeat",
];

/** Adds a suitcase, or changes `suitcase`. */
@customElement("sl-suitcase-dialog")
export class SlSuitcaseDialog extends LitElement {
  static override styles = styles;

  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) suitcase?: Suitcase;

  @state() private name = "";
  @state() private location = "";
  @state() private error?: string;
  @query("sl-dialog") private dialog!: SlDialog;

  protected override firstUpdated(): void {
    this.name = this.suitcase?.name ?? "";
    this.location = this.suitcase?.location ?? "";
  }

  private save(): void {
    if (!this.name.trim()) {
      this.error = this.t("errorNameBlank");
      return;
    }
    try {
      this.list.saveSuitcase({
        id: this.suitcase?.id,
        name: this.name,
        location: this.location.trim() || null,
      });
      this.dialog.close();
    } catch {
      this.error = this.t("notSaved");
    }
  }

  protected override render() {
    const { t } = this;
    return html`<sl-dialog
      sticky
      .heading=${t(this.suitcase ? "suitcaseEdit" : "suitcaseNew")}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <form
        class="form"
        @submit=${(event: Event) => event.preventDefault()}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === "Enter" && !event.isComposing) this.save();
        }}
      >
        ${textField({
          label: t("suitcaseName"),
          value: this.name,
          error: this.error,
          maxLength: 80,
          autofocus: true,
          onInput: (value) => {
            this.name = value;
            this.error = undefined;
          },
        })}
        ${textField({
          label: t("suitcaseLocation"),
          value: this.location,
          maxLength: 80,
          onInput: (value) => (this.location = value),
        })}
        <div class="chips">
          ${PLACES.map((key) => {
            const label = t(key);
            const selected = this.location === label;
            return chip({
              label,
              selected,
              onClick: () => (this.location = selected ? "" : label),
            });
          })}
        </div>
      </form>
      <div slot="footer" class="footer">
        ${button({
          label: t("cancel"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
        ${button({
          label: t(this.suitcase ? "save" : "add"),
          onClick: () => this.save(),
        })}
      </div>
    </sl-dialog>`;
  }
}
