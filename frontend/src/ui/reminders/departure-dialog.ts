import { html, LitElement, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { OpenList } from "../../data/types";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { button, textField } from "../kit/ha";
import { styles } from "../kit/styles";

/** When the family leaves: the reminders "before departure" follow it. */
@customElement("sl-departure-dialog")
export class SlDepartureDialog extends LitElement {
  static override styles = styles;

  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;

  @state() private value?: string;
  @state() private error?: string;
  @query("sl-dialog") private dialog!: SlDialog;

  private save(value: string | null): void {
    // An unfinished date is empty.
    if (value === "") {
      this.error = this.t("reminderDateMissing");
      return;
    }
    try {
      this.list.setDeparture(value);
      this.dialog.close();
    } catch {
      this.error = this.t("notSaved");
    }
  }

  protected override render() {
    const { t } = this;
    const { departure } = this.list.snapshot!;
    const value = this.value ?? departure ?? "";
    return html`<sl-dialog
      .heading=${t("departure")}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${textField({
          label: t("reminderDateTime"),
          type: "datetime-local",
          value,
          hint: t("departureHint"),
          error: this.error,
          onInput: (typed) => {
            this.value = typed;
            this.error = undefined;
          },
        })}
      </div>
      <div slot="footer" class="footer">
        ${
          departure === null
            ? nothing
            : button({
                label: t("departureRemove"),
                look: "plain",
                danger: true,
                className: "far",
                onClick: () => this.save(null),
              })
        }
        ${button({
          label: t("cancel"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
        ${button({ label: t("save"), onClick: () => this.save(value) })}
      </div>
    </sl-dialog>`;
  }
}
