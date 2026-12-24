import { type CSSResultGroup, LitElement, type PropertyValues } from "lit";
import { property } from "lit/decorators.js";
import type { Hass, Lists, OpenList, Snapshot, Undo } from "../data/types";
import type { Translate } from "./i18n";
import { styles } from "./kit/styles";

/** Base of the pages: receives the list, and shows each of its changes. */
export class Screen extends LitElement {
  static override styles: CSSResultGroup = styles;

  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) lists!: Lists;
  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;

  private heard?: OpenList;
  private onChange = (): void => this.requestUpdate();

  protected get data(): Snapshot {
    // The shell shows no page before the first load.
    return this.list.snapshot!;
  }

  protected get canWrite(): boolean {
    return this.list.info.canWrite;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.listen(this.list);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.listen(undefined);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("list") && this.isConnected) this.listen(this.list);
  }

  private listen(list: OpenList | undefined): void {
    if (this.heard === list) return;
    this.heard?.removeEventListener("change", this.onChange);
    this.heard = list;
    list?.addEventListener("change", this.onChange);
  }

  /** `replace`: the back button then ignores the current address. */
  protected go(path: string, replace = false): void {
    this.fire("sl-navigate", { path, replace });
  }

  /** From a page that no longer has anything to show. */
  protected leave(): void {
    this.fire("sl-back", undefined);
  }

  protected toast(message: string, undo?: Undo): void {
    this.fire("sl-toast", { message, undo });
  }

  /** Makes a change; says so if it cannot be written. Returns whether it was. */
  protected write(
    change: () => Undo | string | void,
    message?: string,
  ): boolean {
    try {
      const undo = change();
      if (message !== undefined) {
        this.toast(message, typeof undo === "function" ? undo : undefined);
      }
      return true;
    } catch {
      this.toast(this.t("notSaved"));
      return false;
    }
  }

  private fire(name: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }
}
