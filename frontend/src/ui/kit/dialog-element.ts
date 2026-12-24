import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { property, query } from "lit/decorators.js";
import { ListError, type ErrorCode } from "../../data/types";
import { english, type Translate } from "../i18n";
import "./dialog";
import type { SlDialog } from "./dialog";
import { button } from "./ha";
import { styles } from "./styles";

export const codeOf = (error: unknown): ErrorCode =>
  error instanceof ListError ? error.code : "unknown";

type Action = Parameters<typeof button>[0];

/**
 * A component that is a dialog with an address. `open` shows it; the event
 * "sl-closed" tells that it is gone, and `open` is then false again.
 */
export abstract class DialogElement extends LitElement {
  @property({ attribute: false }) t: Translate = english;
  @property({ type: Boolean }) open = false;
  @query("sl-dialog") private shown?: SlDialog;

  /** Until the end of its animation. */
  private isShown = false;

  /** Called on each opening, before the first render. */
  protected abstract onOpen(): void;

  protected override willUpdate(changed: PropertyValues): void {
    if (!changed.has("open")) return;
    if (!this.open) this.shown?.close();
    else if (!this.isShown) {
      this.isShown = true;
      this.onOpen();
    }
  }

  private onClosed = (): void => {
    this.isShown = false;
    this.open = false;
    this.requestUpdate();
    this.dispatchEvent(new CustomEvent("sl-closed"));
  };

  protected dialog(options: {
    title: string;
    content: unknown;
    actions?: Action[];
    /** Something typed would be lost. */
    isSticky?: boolean;
  }) {
    if (!this.isShown) return nothing;
    const { title, content, actions = [], isSticky = false } = options;
    return html`<sl-dialog
      addressed
      .heading=${title}
      .sticky=${isSticky}
      @sl-closed=${this.onClosed}
    >
      <div class="form">${content}</div>
      ${
        actions.length
          ? html`<div slot="footer" class="footer">${actions.map(button)}</div>`
          : nothing
      }
    </sl-dialog>`;
  }

  /** After a change of step, the keyboard and the screen readers follow. */
  protected async focusStep(): Promise<void> {
    await this.updateComplete;
    // A new field of Home Assistant only has something to focus in the next frame.
    requestAnimationFrame(() => {
      this.renderRoot.querySelector<HTMLElement>("[autofocus]")?.focus();
    });
  }

  protected toast(message: string, undo?: () => void): void {
    this.dispatchEvent(
      new CustomEvent("sl-toast", {
        bubbles: true,
        composed: true,
        detail: { message, undo },
      }),
    );
  }
}

/** For the dialogs that have an address. */
export const dialogStyles = [
  styles,
  css`
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .field textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--ha-color-border-neutral-normal, #888);
      border-radius: var(--ha-border-radius-md, 8px);
      color: inherit;
      background: var(--card-background-color, #fff);
      font: inherit;
      font-size: 16px;
      resize: vertical;
    }
    /* The input itself is there for the keyboard, under its label. */
    .file {
      position: relative;
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      min-height: 48px;
      padding: 0 20px;
      border: 1px solid var(--primary-color);
      border-radius: 24px;
      color: var(--primary-color);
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
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .file.disabled {
      opacity: 0.5;
    }
  `,
];
