import { css, html, LitElement, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { has } from "./ha";

/**
 * A dialog of Home Assistant (a sheet on a phone), or the one of the browser.
 *
 * Shown as long as it is in the page. "sl-closed" says that it can be removed:
 * after `close()`, the cross, Escape, or the back button of the phone.
 * Content in the default slot, buttons in the slot "footer".
 */
@customElement("sl-dialog")
export class SlDialog extends LitElement {
  @property() heading = "";
  /** What was typed must not be lost by a tap next to the dialog. */
  @property({ type: Boolean }) sticky = false;

  /** The address already opens and closes it: no other step for the back button. */
  @property({ type: Boolean }) addressed = false;

  @state() private isOpen = false;
  @query("dialog") private plain?: HTMLDialogElement;

  private hasEntry = false;
  private isDone = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.addressed) return;
    // The back button closes the dialog and stays on the page.
    history.pushState({ ...history.state, slDialog: true }, "");
    this.hasEntry = true;
    window.addEventListener("popstate", this.onBack);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("popstate", this.onBack);
    this.dropEntry();
  }

  protected override firstUpdated(): void {
    if (this.plain) {
      this.plain.showModal();
      this.focusFirst();
    }
    // Home Assistant animates the opening only if it sees the change.
    else requestAnimationFrame(() => (this.isOpen = true));
  }

  close(): void {
    if (this.plain) this.plain.close();
    else this.isOpen = false;
  }

  /** The dialogs of Home Assistant do not find the fields given through our slot. */
  private focusFirst = (): void => {
    const field = this.querySelector<HTMLElement>("[autofocus]");
    // Twice: when it opens, and after its animation, unless the user chose a field.
    requestAnimationFrame(() => {
      const { focused } = this;
      // `this` stands for what is in our shadow: the frame, that takes the focus.
      if (focused === this || !this.contains(focused)) field?.focus();
    });
  };

  private get focused(): Element | null {
    return (this.getRootNode() as ShadowRoot | Document).activeElement;
  }

  private onBack = (): void => {
    this.hasEntry = false;
    this.close();
  };

  private dropEntry(): void {
    if (!this.hasEntry) return;
    this.hasEntry = false;
    // Unless the dialog led to another page.
    if ((history.state as { slDialog?: boolean } | null)?.slDialog) {
      history.back();
    }
  }

  private onClosed = (event: Event): void => {
    // The menus inside a dialog have the same event.
    if (event.target !== event.currentTarget || this.isDone) return;
    this.isDone = true;
    this.dropEntry();
    this.dispatchEvent(new CustomEvent("sl-closed"));
  };

  protected override render(): TemplateResult {
    if (has("ha-adaptive-dialog")) {
      return html`<ha-adaptive-dialog
        .open=${this.isOpen}
        .headerTitle=${this.heading}
        .preventScrimClose=${this.sticky}
        @opened=${this.focusFirst}
        @after-show=${this.focusFirst}
        @closed=${this.onClosed}
      >
        <slot></slot>
        <slot name="footer" slot="footer"></slot>
      </ha-adaptive-dialog>`;
    }
    return html`<dialog aria-labelledby="heading" @close=${this.onClosed}>
      <h2 id="heading">${this.heading}</h2>
      <slot></slot>
      <slot name="footer"></slot>
    </dialog>`;
  }

  static override styles = css`
    dialog {
      box-sizing: border-box;
      width: min(560px, calc(100vw - 32px));
      max-height: calc(100vh - 48px);
      padding: 24px;
      border: none;
      border-radius: var(--ha-border-radius-3xl, 24px);
      color: var(--primary-text-color);
      background: var(--card-background-color, #fff);
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }
    h2 {
      margin: 0 0 16px;
      font-size: var(--ha-font-size-xl, 20px);
      font-weight: 500;
    }
  `;
}
