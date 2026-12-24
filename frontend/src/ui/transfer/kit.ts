/** Elements of Home Assistant, or plain ones where it did not load them. */
import { css, html, LitElement, nothing, svg, type TemplateResult } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { html as staticHtml, literal } from "lit/static-html.js";
import { ListError, type ErrorCode } from "../../data/types";

export type Translate = (
  key: string,
  args?: Record<string, string | number>,
) => string;

/**
 * For the keys that exist once for each form: `key` with One, Few, Many or Other at
 * the end, as the rules of the language say. A language only has the forms that it
 * needs: `t` gives back a key that it does not know, and Other is then used.
 */
export function plural(
  t: Translate,
  language: string,
  key: string,
  count: number,
): string {
  const form = new Intl.PluralRules(language).select(count);
  const wanted = `${key}${form.charAt(0).toUpperCase()}${form.slice(1)}`;
  const text = t(wanted, { count });
  return text === wanted ? t(`${key}Other`, { count }) : text;
}

export const codeOf = (error: unknown): ErrorCode =>
  error instanceof ListError ? error.code : "unknown";

export const has = (tag: string): boolean =>
  customElements.get(tag) !== undefined;

const ICONS = {
  check: "M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",
  close:
    "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  more: "M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z",
  edit: "M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",
};

export const icon = (name: keyof typeof ICONS): TemplateResult =>
  html`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    ${svg`<path d=${ICONS[name]}></path>`}
  </svg>`;

export interface ButtonOptions {
  label: string;
  onClick: () => void;
  isPlain?: boolean;
  isDanger?: boolean;
  isDisabled?: boolean;
  /** Of `ha-dialog-footer`, which places the buttons. */
  slot?: "primaryAction" | "secondaryAction";
}

export function button(options: ButtonOptions): TemplateResult {
  const {
    label,
    onClick,
    isPlain = false,
    isDanger = false,
    isDisabled = false,
  } = options;
  const slot = options.slot ?? nothing;
  return has("ha-button")
    ? html`<ha-button
        slot=${slot}
        appearance=${isPlain ? "plain" : "accent"}
        variant=${isDanger ? "danger" : "brand"}
        .disabled=${isDisabled}
        @click=${onClick}
        >${label}</ha-button
      >`
    : html`<button
        type="button"
        slot=${slot}
        class="button ${isPlain ? "plain" : ""} ${isDanger ? "danger" : ""}"
        ?disabled=${isDisabled}
        @click=${onClick}
      >
        ${label}
      </button>`;
}

export function notice(
  kind: "info" | "warning" | "error",
  text: string,
): TemplateResult {
  return has("ha-alert")
    ? html`<ha-alert
        alert-type=${kind}
        role=${kind === "error" ? "alert" : "status"}
        >${text}</ha-alert
      >`
    : html`<p
        class="notice ${kind}"
        role=${kind === "error" ? "alert" : "status"}
      >
        ${text}
      </p>`;
}

export function textField(options: {
  label: string;
  value: string;
  maxLength: number;
  onInput: (value: string) => void;
  onEnter: () => void;
}): TemplateResult {
  const { label, value, maxLength } = options;
  const onInput = (event: Event) =>
    options.onInput((event.currentTarget as HTMLInputElement).value);
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.isComposing) options.onEnter();
  };
  return has("ha-input")
    ? html`<ha-input
        data-focus
        .label=${label}
        .value=${live(value)}
        .maxlength=${maxLength}
        @input=${onInput}
        @keydown=${onKey}
      ></ha-input>`
    : html`<label class="field"
        ><span>${label}</span
        ><input
          data-focus
          type="text"
          maxlength=${maxLength}
          .value=${live(value)}
          @input=${onInput}
          @keydown=${onKey}
      /></label>`;
}

/** Same properties and event as `ha-dialog`, as far as we use them. */
@customElement("sl-plain-dialog")
export class SlPlainDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property() headerTitle = "";
  @property() closeLabel = "";
  @property({ type: Boolean }) preventScrimClose = false;
  @query("dialog") private dialog!: HTMLDialogElement;

  protected override updated(): void {
    if (this.open && !this.dialog.open) this.dialog.showModal();
    else if (!this.open && this.dialog.open) this.dialog.close();
  }

  protected override render() {
    return html`<dialog
      aria-label=${this.headerTitle}
      @close=${() => this.dispatchEvent(new Event("closed"))}
      @click=${(event: Event) => {
        if (event.target === this.dialog && !this.preventScrimClose)
          this.dialog.close();
      }}
    >
      <div class="surface">
        <header>
          <button
            type="button"
            aria-label=${this.closeLabel}
            @click=${() => this.dialog.close()}
          >
            ${icon("close")}
          </button>
          <h2>${this.headerTitle}</h2>
        </header>
        <div class="body"><slot></slot></div>
        <slot name="footer"></slot>
      </div>
    </dialog>`;
  }

  static override styles = css`
    dialog {
      width: min(580px, calc(100vw - 32px));
      max-height: calc(100dvh - 48px);
      padding: 0;
      border: 0;
      border-radius: var(--ha-dialog-border-radius, 24px);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color, #212121);
      overflow: hidden;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 50%);
    }
    .surface {
      display: flex;
      flex-direction: column;
      max-height: inherit;
    }
    header {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 12px 24px 4px 12px;
    }
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    button {
      flex: none;
      width: 48px;
      height: 48px;
      border: 0;
      border-radius: 50%;
      background: none;
      color: inherit;
      cursor: pointer;
    }
    svg {
      width: 24px;
      fill: currentColor;
    }
    .body {
      overflow: auto;
      padding: 8px 24px 16px;
    }
    @media (max-width: 599px) {
      dialog {
        width: 100vw;
        max-width: none;
        height: 100dvh;
        max-height: none;
        border-radius: 0;
      }
      .surface {
        height: 100%;
        box-sizing: border-box;
        padding: var(--safe-area-inset-top, 0) 0
          var(--safe-area-inset-bottom, 0);
      }
      .body {
        flex: 1;
        padding-inline: 16px;
      }
    }
  `;
}

/**
 * A component that is a dialog. `open` shows it; the event "sl-closed" tells that it
 * is gone, and `open` is then false again.
 */
export abstract class DialogElement extends LitElement {
  @property({ attribute: false }) t: Translate = (key) => key;
  @property({ type: Boolean }) open = false;

  /** Chosen on opening: replacing it later would lose what the user typed. */
  private isPlain = false;
  private isShown = false;

  /** Called on each opening, before the first render. */
  protected onOpen(): void {
    // Nothing by default.
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has("open") || !this.open || this.isShown) return;
    this.isShown = true;
    this.isPlain = !has("ha-dialog");
    this.onOpen();
  }

  private onClosed(event: Event): void {
    // The menus of a dialog have the same event.
    if (event.target !== event.currentTarget) return;
    this.isShown = false;
    this.open = false;
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent("sl-closed"));
  }

  protected dialog(options: {
    title: string;
    content: unknown;
    actions?: ButtonOptions[];
    /** Something typed would be lost. */
    isSticky?: boolean;
  }) {
    if (!this.isShown) return nothing;
    const tag = this.isPlain ? literal`sl-plain-dialog` : literal`ha-dialog`;
    const actions = (options.actions ?? []).map((action) =>
      button({
        ...action,
        slot: action.isPlain ? "secondaryAction" : "primaryAction",
      }),
    );
    // A static template: the tags come from here, never from a text.
    return staticHtml`<${tag}
      .open=${this.open}
      .headerTitle=${options.title}
      .closeLabel=${this.t("transferClose")}
      .preventScrimClose=${options.isSticky ?? false}
      @after-show=${() => void this.focusStep()}
      @closed=${(event: Event) => this.onClosed(event)}
    >
      <div class="content">${options.content}</div>
      ${
        actions.length
          ? has("ha-dialog-footer") && !this.isPlain
            ? html`<ha-dialog-footer slot="footer"
                >${actions}</ha-dialog-footer
              >`
            : html`<footer slot="footer">${actions}</footer>`
          : nothing
      }
    </${tag}>`;
  }

  /** After a change of step, the keyboard and the screen readers follow. */
  protected async focusStep(): Promise<void> {
    await this.updateComplete;
    // A new field of Home Assistant only has something to focus in the next frame.
    requestAnimationFrame(() => {
      this.renderRoot.querySelector<HTMLElement>("[data-focus]")?.focus();
    });
  }

  protected toast(message: string, undo?: () => void): void {
    this.dispatchEvent(
      new CustomEvent("sl-toast", {
        bubbles: true,
        composed: true,
        detail: { message, ...(undo && { undo }) },
      }),
    );
  }
}

export const kitStyles = css`
  :host {
    color: var(--primary-text-color, #212121);
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
    font-size: var(--ha-font-size-m, 14px);
    line-height: 1.45;
  }
  * {
    box-sizing: border-box;
  }
  .content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    color: var(--primary-text-color, #212121);
    overflow-wrap: anywhere;
  }
  p,
  h3,
  ul {
    margin: 0;
    padding: 0;
  }
  h3 {
    font-size: var(--ha-font-size-l, 16px);
    font-weight: 500;
  }
  ul {
    list-style: none;
  }
  .secondary {
    color: var(--secondary-text-color, #727272);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 24px 16px;
  }
  .icon {
    display: block;
    width: 24px;
    height: 24px;
    fill: currentColor;
  }
  button {
    font: inherit;
    color: inherit;
  }
  .icon-button {
    flex: none;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--secondary-text-color, #727272);
    cursor: pointer;
  }
  .button {
    min-height: 40px;
    padding: 0 16px;
    border: 0;
    border-radius: 20px;
    background: var(--primary-color, #009ac7);
    color: var(--text-primary-color, #fff);
    font-weight: 500;
    cursor: pointer;
  }
  .button.danger {
    background: var(--error-color, #db4437);
  }
  .button.plain {
    background: none;
    color: var(--primary-color, #009ac7);
  }
  .button.plain.danger {
    color: var(--error-color, #db4437);
  }
  .button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .notice {
    padding: 12px;
    border-radius: 8px;
    border-inline-start: 4px solid var(--notice);
    background: color-mix(in srgb, var(--notice) 12%, transparent);
  }
  .info {
    --notice: var(--info-color, #039be5);
  }
  .warning {
    --notice: var(--warning-color, #ffa600);
  }
  .error {
    --notice: var(--error-color, #db4437);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .field > span {
    color: var(--secondary-text-color, #727272);
    font-size: var(--ha-font-size-s, 12px);
  }
  input:not([type="checkbox"], [type="radio"], [type="file"]),
  select,
  textarea {
    width: 100%;
    min-height: 48px;
    padding: 10px 12px;
    border: 1px solid var(--outline-color, rgb(0 0 0 / 24%));
    border-radius: 8px;
    background: var(--card-background-color, #fff);
    color: inherit;
    /* Below 16px, the iPhone zooms on the field. */
    font: 16px/1.4 var(--ha-font-family-body, Roboto, sans-serif);
  }
  input[type="checkbox"],
  input[type="radio"] {
    flex: none;
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--primary-color, #009ac7);
  }
  /* The input itself is there for the keyboard, under its label. */
  .file {
    position: relative;
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    min-height: 48px;
    padding: 0 20px;
    border: 1px solid var(--primary-color, #009ac7);
    border-radius: 24px;
    color: var(--primary-color, #009ac7);
    font-weight: 500;
    cursor: pointer;
  }
  .file input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .file:focus-within {
    outline: 2px solid var(--primary-color, #009ac7);
    outline-offset: 2px;
  }
  .file.disabled {
    opacity: 0.5;
  }
  .choice {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    cursor: pointer;
  }
  :focus-visible {
    outline: 2px solid var(--primary-color, #009ac7);
    outline-offset: 2px;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
