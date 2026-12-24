import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { Translate } from "../i18n";
import { iconButton } from "./ha";
import { styles } from "./styles";

/** − 2 +, for a quantity. "sl-step" gives the wanted one in `detail`. */
@customElement("sl-stepper")
export class SlStepper extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @property() label = "";
  @property({ type: Number }) value = 0;
  @property({ type: Number }) min = 0;

  private step(value: number): void {
    this.dispatchEvent(new CustomEvent<number>("sl-step", { detail: value }));
  }

  protected override render() {
    const { label, value, min } = this;
    return html`<div role="group" aria-label=${label}>
      ${iconButton({
        icon: "minus",
        label: this.t("less", { label }),
        disabled: value <= min,
        onClick: () => this.step(value - 1),
      })}
      <output aria-live="polite">${value}</output>
      ${iconButton({
        icon: "plus",
        label: this.t("moreOne", { label }),
        onClick: () => this.step(value + 1),
      })}
    </div>`;
  }

  static override styles = [
    styles,
    css`
      :host {
        flex: none;
      }
      div {
        display: flex;
        align-items: center;
      }
      output {
        min-width: 24px;
        font-size: var(--ha-font-size-l, 16px);
        text-align: center;
      }
    `,
  ];
}
