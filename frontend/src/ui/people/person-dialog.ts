import { html, LitElement } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { OpenList, Person } from "../../data/types";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { button, textField } from "../kit/ha";
import { styles } from "../kit/styles";

/** Adds a person, or renames `person`. */
@customElement("sl-person-dialog")
export class SlPersonDialog extends LitElement {
  static override styles = styles;

  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) person?: Person;

  @state() private name?: string;
  @state() private error?: string;
  @query("sl-dialog") private dialog!: SlDialog;

  private save(): void {
    const name = this.name ?? this.person?.name ?? "";
    if (!name.trim()) {
      this.error = this.t("errorNameBlank");
      return;
    }
    try {
      this.list.savePerson({
        id: this.person?.id,
        name,
        colorKey: this.person?.colorKey ?? null,
      });
      this.dialog.close();
    } catch {
      this.error = this.t("notSaved");
    }
  }

  protected override render() {
    const { t, person } = this;
    return html`<sl-dialog
      sticky
      .heading=${t(person ? "personRename" : "personNew")}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div
        class="form"
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === "Enter" && !event.isComposing) this.save();
        }}
      >
        ${textField({
          label: t("personName"),
          value: this.name ?? person?.name ?? "",
          error: this.error,
          maxLength: 40,
          autofocus: true,
          onInput: (value) => {
            this.name = value;
            this.error = undefined;
          },
        })}
      </div>
      <div slot="footer" class="footer">
        ${button({
          label: t("cancel"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
        ${button({
          label: t(person ? "save" : "add"),
          onClick: () => this.save(),
        })}
      </div>
    </sl-dialog>`;
  }
}
