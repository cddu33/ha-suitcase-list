import { css, html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Undo } from "../data/types";
import type { Translate } from "./i18n";

export interface Toast {
  message: string;
  undo?: Undo;
}

/** Time to read, and to reach "Undo" with a keyboard. */
const DURATION = 7000;

/** One message at the bottom of the page. The last one replaces the others. */
@customElement("sl-toast")
export class SlToast extends LitElement {
  @property({ attribute: false }) t!: Translate;
  @state() private current: Toast | null = null;
  private timer?: number;

  show(toast: Toast): void {
    this.current = toast;
    // Each time, to come above a dialog or the trunk in full screen.
    this.hidePopover?.();
    this.showPopover?.();
    this.wait();
  }

  hide(): void {
    this.current = null;
    if (this.isConnected) this.hidePopover?.();
    clearTimeout(this.timer);
  }

  private wait = (): void => {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.hide(), DURATION);
  };

  private hold = (): void => clearTimeout(this.timer);

  private undo = (): void => {
    this.current?.undo?.();
    this.hide();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("popover", "manual");
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.hide();
  }

  protected override render() {
    const toast = this.current;
    // The region stays in the page: a screen reader only reads what changes in it.
    return html`<div role="status" aria-live="polite">
      ${
        toast
          ? html`<div
              class="toast"
              @mouseenter=${this.hold}
              @mouseleave=${this.wait}
              @focusin=${this.hold}
              @focusout=${this.wait}
            >
              <span>${toast.message}</span>
              ${
                toast.undo
                  ? html`<button type="button" @click=${this.undo}>
                      ${this.t("undo")}
                    </button>`
                  : nothing
              }
            </div>`
          : nothing
      }
    </div>`;
  }

  static override styles = css`
    :host {
      position: fixed;
      z-index: 2;
      inset: auto;
      inset-inline-end: 0;
      bottom: calc(var(--sl-bottom, 0px) + 8px);
      display: flex;
      justify-content: center;
      width: var(--sl-width, 100%);
      margin: 0;
      padding: 0;
      border: none;
      overflow: visible;
      color: inherit;
      background: none;
      pointer-events: none;
    }
    /* Above the button that adds, on a phone. */
    @media (max-width: 870px) {
      :host {
        bottom: calc(var(--sl-bottom, 0px) + 80px);
      }
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 16px;
      min-height: 48px;
      margin: 0 8px;
      padding: 0 8px 0 16px;
      border-radius: var(--ha-border-radius-md, 8px);
      /* The colors of the page the other way round, as the messages of Home Assistant. */
      color: var(--primary-background-color);
      background: var(--primary-text-color);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      font-size: var(--ha-font-size-m, 14px);
      pointer-events: auto;
    }
    span {
      padding: 12px 8px 12px 0;
    }
    button {
      min-width: 48px;
      min-height: 48px;
      padding: 0 12px;
      border: none;
      color: inherit;
      background: none;
      font: inherit;
      font-weight: 700;
      text-decoration: underline;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: -4px;
    }
  `;
}
