import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { card, icon } from "./kit/ha";
import type { IconName } from "./kit/icons";
import { styles } from "./kit/styles";
import type { Overlay } from "./route";
import { Screen } from "./screen";
import "./transfer/sl-export";
import "./transfer/sl-file-import";
import "./transfer/sl-text-import";

/** What is brought in, and what is taken out. */
@customElement("sl-settings")
export class SlSettings extends Screen {
  /** The dialog that the address asks for. */
  @property({ attribute: false }) overlay: Overlay | null = null;

  protected override render() {
    const { hass, list, t, overlay } = this;
    return html`<div class="page thin">
        <h2 class="section-title">${t("transfers")}</h2>
        ${
          this.canWrite
            ? card(
                html`<ul class="rows">
                  ${this.renderRow("listImport", "importText", "import")}
                  ${this.renderRow("upload", "importFile", "file")}
                </ul>`,
              )
            : nothing
        }
        ${card(
          html`<sl-export .hass=${hass} .list=${list} .t=${t}></sl-export>`,
        )}
      </div>
      ${
        this.canWrite
          ? html`<sl-text-import
                .hass=${hass}
                .list=${list}
                .t=${t}
                .open=${overlay === "import"}
                @sl-closed=${this.onClosed}
              ></sl-text-import>
              <sl-file-import
                .hass=${hass}
                .list=${list}
                .t=${t}
                .open=${overlay === "file"}
                @sl-closed=${this.onClosed}
              ></sl-file-import>`
          : nothing
      }`;
  }

  /** The shell then leaves the address of the dialog. */
  private onClosed = (): void => {
    this.dispatchEvent(new CustomEvent("sl-closed"));
  };

  private renderRow(name: IconName, key: string, overlay: Overlay) {
    return html`<li class="row">
      <button
        type="button"
        class="main"
        @click=${() => this.go(`settings/${overlay}`)}
      >
        <span class="badge">${icon(name)}</span>
        <span class="text">
          <span class="name">${this.t(key)}</span>
          <span class="secondary">${this.t(`${key}Hint`)}</span>
        </span>
        ${icon("chevron")}
      </button>
    </li>`;
  }

  static override styles = [
    styles,
    css`
      sl-export {
        padding: var(--gap);
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
    `,
  ];
}
