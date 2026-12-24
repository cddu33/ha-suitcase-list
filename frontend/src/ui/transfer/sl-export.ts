import { css, html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Hass, OpenList } from "../../data/types";
import { downloadExport } from "../../transfer/download";
import { button, kitStyles, notice, plural, type Translate } from "./kit";
import { ListWatcher } from "./list-watcher";

/** A block of the settings: downloads everything in the open list. */
@customElement("sl-export")
export class SlExport extends LitElement {
  @property({ attribute: false }) t: Translate = (key) => key;
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) list?: OpenList;
  @state() private hasFailed = false;
  @state() private isBusy = false;

  constructor() {
    super();
    new ListWatcher(this);
  }

  private async download(): Promise<void> {
    if (!this.hass || !this.list || this.isBusy) return;
    this.isBusy = true;
    this.hasFailed = false;
    try {
      await downloadExport(this.hass, this.list.info.id);
      this.dispatchEvent(
        new CustomEvent("sl-toast", {
          bubbles: true,
          composed: true,
          detail: { message: this.t("transferExportStarted") },
        }),
      );
    } catch {
      this.hasFailed = true;
    } finally {
      this.isBusy = false;
    }
  }

  protected override render() {
    const { t, list, hass } = this;
    if (!list || !hass) return nothing;
    return html`<section class="content">
      <h3>${t("transferExportTitle")}</h3>
      <p class="secondary">${t("transferExportHint")}</p>
      ${
        !list.isOnline || this.hasFailed
          ? notice("error", t("transferExportOffline"))
          : list.pending
            ? notice(
                "warning",
                plural(t, hass.language, "transferExportPending", list.pending),
              )
            : nothing
      }
      <div>
        ${button({
          label: t(
            list.pending ? "transferExportAnyway" : "transferExportAction",
          ),
          onClick: () => void this.download(),
          isDisabled: this.isBusy || !list.isOnline,
        })}
      </div>
    </section>`;
  }

  static override styles = [
    kitStyles,
    css`
      :host {
        display: block;
      }
      .content {
        gap: 8px;
      }
    `,
  ];
}
