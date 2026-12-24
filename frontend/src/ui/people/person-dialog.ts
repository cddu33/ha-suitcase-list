import { css, html, LitElement, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { Hass, OpenList, Person } from "../../data/types";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { button, chip, textField } from "../kit/ha";
import { styles } from "../kit/styles";
import { haPersons, isSameName, MAX_NAME } from "./ha-persons";

/** Adds persons, some of them from Home Assistant, or renames `person`. */
@customElement("sl-person-dialog")
export class SlPersonDialog extends LitElement {
  static override styles = [
    styles,
    css`
      .chips .secondary {
        flex-basis: 100%;
      }
    `,
  ];

  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) person?: Person;

  @state() private name?: string;
  /** Names of the persons of Home Assistant to add. */
  @state() private chosen: string[] = [];
  @state() private error?: string;
  @query("sl-dialog") private dialog!: SlDialog;

  /** Those that the list does not have yet. */
  private get suggestions(): string[] {
    if (this.person) return [];
    const { persons } = this.list.snapshot!;
    return haPersons(this.hass)
      .map(({ name }) => name)
      .filter((name) => !persons.some((one) => isSameName(one.name, name)));
  }

  private toggle(name: string): void {
    this.error = undefined;
    this.chosen = this.chosen.includes(name)
      ? this.chosen.filter((one) => one !== name)
      : [...this.chosen, name];
  }

  private save(): void {
    const name = this.name ?? this.person?.name ?? "";
    // Somebody else may have added them in the meantime.
    const chosen = this.suggestions.filter((one) => this.chosen.includes(one));
    if (!name.trim() && chosen.length === 0) {
      this.error = this.t("errorNameBlank");
      return;
    }
    try {
      for (const one of chosen) {
        this.list.savePerson({ name: one, colorKey: null });
      }
      if (name.trim() && !chosen.some((one) => isSameName(one, name))) {
        this.list.savePerson({
          id: this.person?.id,
          name,
          colorKey: this.person?.colorKey ?? null,
        });
      }
      this.dialog.close();
    } catch {
      this.error = this.t("notSaved");
    }
  }

  protected override render() {
    const { t, person, suggestions } = this;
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
        ${
          suggestions.length > 0
            ? html`<div
                class="chips"
                role="group"
                aria-label=${t("personFromHa")}
              >
                <span class="secondary">${t("personFromHa")}</span>
                ${suggestions.map((name) =>
                  chip({
                    label: name,
                    selected: this.chosen.includes(name),
                    onClick: () => this.toggle(name),
                  }),
                )}
              </div>`
            : nothing
        }
        ${textField({
          label: t(suggestions.length > 0 ? "personOther" : "personName"),
          value: this.name ?? person?.name ?? "",
          error: this.error,
          maxLength: MAX_NAME,
          // The keyboard of a phone would hide the persons to choose.
          autofocus: suggestions.length === 0,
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
