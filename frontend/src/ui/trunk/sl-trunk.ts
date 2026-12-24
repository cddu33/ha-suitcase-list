import {
  LitElement,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from "lit";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import {
  ListError,
  type Hass,
  type Lists,
  type OpenList,
  type Place,
  type Placement,
  type Snapshot,
  type Suitcase,
} from "../../data/types";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { alert, button, has, iconButton } from "../kit/ha";
import { DRAWING_RATIO, drawings } from "./drawings";
import {
  IDLE,
  PLACES,
  type Drag,
  type Mode,
  type Point,
  duplicates,
  isStillThere,
  keepOrder,
  moveByKey,
  moveDrag,
  nextMode,
  placeable,
  placementOf,
  placementsIn,
  startDrag,
  toPicture,
  unplaced,
} from "./layout";
import {
  type PhotoError,
  PhotoSource,
  photoErrorOf,
  checkPhoto,
} from "./photo";
import { styles } from "./styles";
import type { TrunkText } from "./texts";
import { MAX_SCALE, SCALE_STEP, Zoom } from "./zoom";

type Translate = (
  key: string,
  args?: Record<string, string | number>,
) => string;

const PLACE_NAMES: Record<Place, TrunkText> = {
  trunk: "trunkPlaceTrunk",
  car: "trunkPlaceCar",
  roofBox: "trunkPlaceRoofBox",
};
const DRAWING_NAMES: Record<Place, TrunkText> = {
  trunk: "trunkDrawingTrunk",
  car: "trunkDrawingCar",
  roofBox: "trunkDrawingRoofBox",
};
const ERRORS: Record<PhotoError | "notDeleted", TrunkText> = {
  tooLarge: "trunkErrorTooLarge",
  unreadable: "trunkErrorUnreadable",
  refused: "trunkErrorRefused",
  notSent: "trunkErrorNotSent",
  notDeleted: "trunkErrorNotDeleted",
};
const BUSY: Record<"preparing" | "sending" | "deleting", TrunkText> = {
  preparing: "trunkPhotoPreparing",
  sending: "trunkPhotoSending",
  deleting: "trunkPhotoDeleting",
};

const FULL =
  "M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z";
const FULL_EXIT =
  "M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z";

/** The arrows are sent together, after this pause. */
const KEYS_PAUSE = 600;
/** A drag can end with a click, which is not a tap. */
const CLICK_AFTER_DRAG = 100;

type Dialog =
  | { kind: "choose"; at: Point }
  | { kind: "keep"; photo: Blob; preview: string }
  | { kind: "delete" };

/** Where the suitcases are: trunk, car and roof box. */
export class SlTrunk extends LitElement {
  static override styles = styles;

  static override properties = {
    hass: { attribute: false },
    list: { attribute: false },
    lists: { attribute: false },
    t: { attribute: false },
    suitcaseId: { attribute: false },
    place: { state: true },
    mode: { state: true },
    drag: { state: true },
    nudge: { state: true },
    busy: { state: true },
    error: { state: true },
    dialog: { state: true },
    ratio: { state: true },
    announcement: { state: true },
    isFull: { state: true },
  };

  declare hass?: Hass;
  declare list?: OpenList;
  declare lists?: Lists;
  declare t: Translate;
  /** Suitcase to show on opening, when coming from its page. */
  declare suitcaseId?: string | undefined;

  declare private place: Place;
  declare private mode: Mode;
  declare private drag: Drag | null;
  /** Moved with the keyboard, not sent yet. */
  declare private nudge: { id: string; at: Point } | null;
  declare private busy: keyof typeof BUSY | null;
  declare private error: keyof typeof ERRORS | null;
  declare private dialog: Dialog | null;
  /** Width / height of the photo, once it is read. */
  declare private ratio: number | null;
  declare private announcement: string;
  /** The picture fills the screen. */
  declare private isFull: boolean;

  private readonly photo = new PhotoSource(() => this.requestUpdate());
  private readonly zoom = new Zoom(this, () => (this.drag = null));
  /** What to do once the dialog has left the screen. */
  private afterDialog: (() => void) | undefined;
  private listened: OpenList | undefined;
  private photoId: string | null = null;
  private order: string[] = [];
  private dragEndedAt = -Infinity;
  private nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  private wantsFocus: string | null = null;
  /** Suitcase of `suitcaseId` already shown: the user can then leave it. */
  private shown: string | undefined;

  constructor() {
    super();
    this.t = (key) => key;
    this.place = "trunk";
    this.mode = IDLE;
    this.drag = null;
    this.nudge = null;
    this.busy = null;
    this.error = null;
    this.dialog = null;
    this.ratio = null;
    this.announcement = "";
    this.isFull = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("keydown", this.onEscape);
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("keydown", this.onEscape);
    this.leaveFull();
    this.sendNudge();
    this.closeDialog();
    this.drag = null;
    this.zoom.reset();
    this.listen(undefined);
    this.photo.stop();
    this.photoId = null;
  }

  private get snapshot(): Snapshot | null {
    return this.list?.snapshot ?? null;
  }

  private get canWrite(): boolean {
    return this.list?.info.canWrite ?? false;
  }

  private listen(list: OpenList | undefined): void {
    this.listened?.removeEventListener("change", this.onChange);
    this.listened?.removeEventListener("status", this.onChange);
    this.listened = list;
    list?.addEventListener("change", this.onChange);
    list?.addEventListener("status", this.onChange);
  }

  private readonly onChange = (): void => {
    this.photo.retry();
    this.requestUpdate();
  };

  private readonly onEscape = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || this.dialog) return;
    if (this.drag) this.drag = null;
    else if (this.nudge) this.dropNudge();
    else if (this.mode.kind !== "idle") this.mode = IDLE;
    else if (this.isFull) this.leaveFull();
    else return;
    event.stopPropagation();
  };

  override willUpdate(changed: PropertyValues): void {
    if (this.isConnected && this.listened !== this.list) {
      // Another list: nothing of the previous one stays.
      if (this.listened) {
        this.sendNudge();
        this.closeDialog();
        this.mode = IDLE;
        this.drag = null;
        this.busy = null;
        this.error = null;
        this.shown = undefined;
        this.zoom.reset();
      }
      this.listen(this.list);
    }
    const { snapshot } = this;
    if (!snapshot) return;

    if (changed.has("suitcaseId")) this.shown = undefined;
    if (this.suitcaseId && this.shown !== this.suitcaseId) {
      this.shown = this.suitcaseId;
      const placement = placementOf(snapshot, this.suitcaseId);
      if (placement) {
        this.show(placement.place);
        this.mode = { kind: "selected", id: this.suitcaseId };
      } else if (this.canWrite) {
        this.mode = { kind: "placing", id: this.suitcaseId };
      }
    }
    this.mode = nextMode(this.mode, snapshot, this.place, this.canWrite);
    if (
      this.drag &&
      !(this.canWrite && isStillThere(snapshot, this.drag.id, this.place))
    ) {
      this.drag = null;
    }
    if (
      this.nudge &&
      !(this.canWrite && isStillThere(snapshot, this.nudge.id, this.place))
    ) {
      this.dropNudge();
    }
    if (this.dialog && !this.canWrite) this.closeDialog();

    if (this.isConnected) {
      // Only the trunk can have a photo.
      const id =
        (this.place === "trunk" ? snapshot.photos.trunk?.id : null) ?? null;
      if (id !== this.photoId) {
        this.photoId = id;
        this.ratio = null;
        this.zoom.reset();
      }
      this.photo.show(this.list ?? null, id);
    }
  }

  override updated(): void {
    this.updateFull();
    this.zoom.updated();
    if (this.wantsFocus && this.markerOf(this.wantsFocus)) {
      const marker = this.markerOf(this.wantsFocus);
      this.wantsFocus = null;
      marker?.focus();
    }
    // The number moved with the keyboard stays in sight.
    if (this.nudge) this.reveal(this.nudge.id);
  }

  // ---- Actions ----

  private show(place: Place): void {
    if (place === this.place) return;
    this.sendNudge();
    this.drag = null;
    if (this.mode.kind === "selected") this.mode = IDLE;
    this.place = place;
    this.error = null;
    this.zoom.reset();
  }

  private readonly onTabKey = (event: KeyboardEvent): void => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    const index =
      (PLACES.indexOf(this.place) + step + PLACES.length) % PLACES.length;
    this.show(PLACES[index] ?? "trunk");
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>("[role=radio][aria-checked=true]")
        ?.focus(),
    );
  };

  private markerOf(id: string): HTMLElement | undefined {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".marker")].find(
      (element) => element.dataset["id"] === id,
    );
  }

  /** Only when a part of the picture is hidden: the page does not move. */
  private reveal(id: string): void {
    if (this.zoom.scale > 1)
      this.markerOf(id)?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
  }

  private startPlacing(id: string): void {
    this.sendNudge();
    this.mode = { kind: "placing", id };
    void this.updateComplete.then(() => {
      const banner = this.renderRoot.querySelector<HTMLElement>(".banner");
      banner?.focus({ preventScroll: true });
      // On a phone, the list hides the picture.
      this.renderRoot.querySelector(".picture")?.scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });
  }

  private put(id: string, at: Point, focus: boolean): void {
    const { snapshot } = this;
    const suitcase = snapshot && placeable(snapshot).find((s) => s.id === id);
    if (!suitcase || !this.canWrite) return;
    if (!this.write((list) => list.place(id, this.place, at.x, at.y))) return;
    this.mode = { kind: "selected", id };
    this.announcement = this.t("trunkDone", { name: suitcase.name });
    if (focus) this.wantsFocus = id;
  }

  private unplace(placement: Placement): void {
    const { list } = this;
    if (!list || !this.canWrite) return;
    const { suitcase, place, x, y } = placement;
    this.dropNudge();
    if (!this.write(() => list.unplace(suitcase.id))) return;
    this.mode = IDLE;
    const message = this.t("trunkRemoved", { name: suitcase.name });
    this.announcement = message;
    this.toast({
      message,
      undo: () => {
        this.write(() => list.place(suitcase.id, place, x, y));
      },
    });
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>(".picture")
        ?.focus({ preventScroll: true }),
    );
  }

  /** False, with a message, if nothing can be written now. */
  private write(action: (list: OpenList) => void): boolean {
    // `listened`: the list on the screen, even if another one was just given.
    if (!this.listened) return false;
    try {
      action(this.listened);
      return true;
    } catch (error) {
      if (!(error instanceof ListError)) throw error;
      this.toast({ message: this.t("trunkErrorNotSaved") });
      return false;
    }
  }

  /** The page shows it, under a picture in full screen. */
  private toast(detail: { message: string; undo?: () => void }): void {
    this.leaveFull();
    this.fire("sl-toast", detail);
  }

  private select(id: string): void {
    this.mode = { kind: "selected", id };
    this.reveal(id);
  }

  private open(id: string): void {
    const isLoose = this.snapshot?.loose?.some((item) => item.id === id);
    this.fire("sl-navigate", {
      path: `${isLoose ? "items" : "suitcases"}/${id}`,
    });
  }

  private fire(name: string, detail: unknown): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }

  // ---- Picture ----

  private get box(): DOMRect | null {
    return (
      this.renderRoot.querySelector(".sheet")?.getBoundingClientRect() ?? null
    );
  }

  /** The end of a movement, which is not a tap. */
  private isAfterMove(event: MouseEvent): boolean {
    const end = Math.max(this.dragEndedAt, this.zoom.endedAt);
    return event.timeStamp - end < CLICK_AFTER_DRAG;
  }

  private readonly onPictureClick = (event: MouseEvent): void => {
    if (!this.canWrite || this.isAfterMove(event)) return;
    // Around the picture, in full screen.
    if (!(event.target as Element).closest(".sheet")) {
      if (this.mode.kind === "selected") this.mode = IDLE;
      return;
    }
    const box = this.box;
    const at = box && toPicture(event.clientX, event.clientY, box);
    if (!at) return;
    if (this.mode.kind === "placing") {
      this.put(this.mode.id, at, false);
    } else if (this.mode.kind === "selected") {
      this.mode = IDLE;
    } else if (this.snapshot && unplaced(this.snapshot).length > 0) {
      this.openDialog({ kind: "choose", at });
    }
  };

  private onMarkerClick(event: MouseEvent, id: string): void {
    // While placing, a number is only a part of the picture.
    if (this.mode.kind === "placing") return;
    event.stopPropagation();
    if (event.detail > 0 && this.isAfterMove(event)) return;
    if (this.mode.kind === "selected" && this.mode.id === id) this.mode = IDLE;
    else this.select(id);
  }

  private onPointerDown(event: PointerEvent, placement: Placement): void {
    const { box } = this;
    if (
      !box ||
      !this.canWrite ||
      this.drag ||
      !event.isPrimary ||
      event.button !== 0
    )
      return;
    if (this.mode.kind === "placing") return;
    this.sendNudge();
    // A mouse would also move the picture.
    event.stopPropagation();
    // Follows the finger outside the number and the picture.
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.drag = startDrag(placement, event, box);
  }

  private readonly onPictureKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") this.zoom.by(SCALE_STEP);
    else if (event.key === "-") this.zoom.by(1 / SCALE_STEP);
    else if (event.key === "0") this.zoom.by(0);
    else return;
    event.preventDefault();
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    const { box, drag } = this;
    if (!box || drag?.pointerId !== event.pointerId) return;
    this.drag = moveDrag(drag, event.clientX, event.clientY, box);
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    this.onPointerMove(event);
    const { drag } = this;
    if (drag?.pointerId !== event.pointerId) return;
    if (drag.moved) {
      this.dragEndedAt = event.timeStamp;
      this.write((list) =>
        list.place(drag.id, this.place, drag.at.x, drag.at.y),
      );
    }
    this.drag = null;
  };

  /** The browser took the finger back: the number returns where it was. */
  private readonly onPointerLost = (event: PointerEvent): void => {
    if (this.drag?.pointerId === event.pointerId) this.drag = null;
  };

  private onMarkerKey(event: KeyboardEvent, placement: Placement): void {
    if (
      !this.canWrite ||
      this.drag ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      this.unplace(placement);
      return;
    }
    const { id, name } = placement.suitcase;
    if (this.nudge && this.nudge.id !== id) this.sendNudge();
    const at = moveByKey(
      this.nudge?.at ?? placement,
      event.key,
      event.shiftKey,
    );
    if (!at) return;
    event.preventDefault();
    this.nudge = { id, at };
    this.announcement = this.t("trunkPosition", {
      name,
      x: Math.round(at.x * 100),
      y: Math.round(at.y * 100),
    });
    clearTimeout(this.nudgeTimer);
    this.nudgeTimer = setTimeout(() => this.sendNudge(), KEYS_PAUSE);
  }

  private readonly sendNudge = (): void => {
    const { nudge } = this;
    this.dropNudge();
    if (nudge)
      this.write((list) =>
        list.place(nudge.id, this.place, nudge.at.x, nudge.at.y),
      );
  };

  private dropNudge(): void {
    clearTimeout(this.nudgeTimer);
    this.nudge = null;
  }

  private positionOf(placement: Placement): Point {
    const { id } = placement.suitcase;
    if (this.drag?.id === id) return this.drag.at;
    if (this.nudge?.id === id) return this.nudge.at;
    return placement;
  }

  // ---- Photo ----

  private pick(kind: "camera" | "library"): void {
    this.renderRoot.querySelector<HTMLInputElement>(`#${kind}`)?.click();
  }

  private async onFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // The same file can be chosen again after a failure.
    input.value = "";
    const { list } = this;
    if (!file || !list || this.busy) return;
    this.busy = "preparing";
    this.error = null;
    const preview = URL.createObjectURL(file);
    let isAsking = false;
    try {
      await checkPhoto(file, preview);
      if (list !== this.list || !this.isConnected) return;
      const { snapshot } = this;
      if (snapshot && placementsIn(snapshot, "trunk").length > 0) {
        this.openDialog({ kind: "keep", photo: file, preview });
        isAsking = true;
      } else {
        await this.send(file, true);
      }
    } catch (error) {
      if (list === this.list) this.error = photoErrorOf(error);
    } finally {
      // The dialog frees it otherwise.
      if (!isAsking) URL.revokeObjectURL(preview);
      if (list === this.list && this.busy === "preparing") this.busy = null;
    }
  }

  private async send(photo: Blob, keepPlacements: boolean): Promise<void> {
    await this.run("sending", photoErrorOf, (list) =>
      list.setPhoto("trunk", photo, keepPlacements),
    );
  }

  private async deletePhoto(): Promise<void> {
    await this.run(
      "deleting",
      () => "notDeleted",
      (list) => list.deletePhoto("trunk"),
    );
  }

  private async run(
    busy: "sending" | "deleting",
    errorOf: (error: unknown) => keyof typeof ERRORS,
    action: (list: OpenList) => Promise<void>,
  ): Promise<void> {
    const { list } = this;
    if (!list || !this.canWrite) return;
    this.busy = busy;
    this.error = null;
    try {
      await action(list);
    } catch (error) {
      if (list === this.list) this.error = errorOf(error);
    } finally {
      if (list === this.list) this.busy = null;
    }
  }

  // ---- Dialogs ----

  private openDialog(dialog: Dialog): void {
    this.closeDialog();
    this.dialog = dialog;
  }

  /** At once: the list changed, or the screen goes away. */
  private closeDialog(): void {
    if (this.dialog?.kind === "keep") URL.revokeObjectURL(this.dialog.preview);
    this.dialog = null;
    this.afterDialog = undefined;
  }

  private answer(action?: () => void): void {
    this.afterDialog = action;
    this.renderRoot.querySelector<SlDialog>("sl-dialog")?.close();
  }

  private readonly onDialogClosed = (): void => {
    const action = this.afterDialog;
    this.closeDialog();
    action?.();
  };

  // ---- Full screen ----

  private enterFull(): void {
    if (this.isFull) return;
    this.isFull = true;
    // The back button of the phone leaves it, and stays on the page.
    history.pushState({ ...history.state, slTrunkFull: true }, "");
    window.addEventListener("popstate", this.onBack);
  }

  private readonly onBack = (): void => {
    // A dialog above it has its own step.
    if (!isFullStep()) this.leaveFull();
  };

  private leaveFull(): void {
    if (!this.isFull) return;
    this.isFull = false;
    window.removeEventListener("popstate", this.onBack);
    // Unless a link led to another page.
    if (isFullStep()) history.back();
  }

  /**
   * Above the whole page of Home Assistant, menus included. Not with the full
   * screen of the browser, which an iPhone only gives to videos.
   */
  private updateFull(): void {
    const stage = this.renderRoot.querySelector<HTMLElement>(".stage");
    if (!stage || stage.hasAttribute("popover") === this.isFull) return;
    this.zoom.reset();
    if (this.isFull) {
      stage.setAttribute("popover", "manual");
      stage.showPopover();
    } else {
      stage.removeAttribute("popover");
    }
    this.requestUpdate();
    stage
      .querySelector<HTMLElement>(".full-button")
      ?.focus({ preventScroll: true });
  }

  // ---- Screen ----

  override render() {
    const { snapshot } = this;
    if (!snapshot) return html`<div class="loading">${this.spinner()}</div>`;
    const here = placementsIn(snapshot, this.place);
    const { kind } = this.photo.state;
    // Then a new photo is the next thing to do, before the lists.
    const isPhotoMissing = kind === "coming" || kind === "unreadable";
    return html`
      <div class="page">
        <div ?inert=${this.isFull}>${this.renderPlaces(snapshot)}</div>
        <div class="columns">
          <section class="left" aria-label=${this.t(PLACE_NAMES[this.place])}>
            <div class="stage">
              ${this.renderBanner(snapshot)}
              <div class="frame">${this.renderPicture(here)}</div>
              ${this.renderTools()} ${this.renderSelected(snapshot)}
              <div class="hidden" role="status">${this.announcement}</div>
            </div>
            ${this.renderPhotoStatus()}
            ${isPhotoMissing ? this.renderPhotoActions(snapshot) : nothing}
          </section>
          <section class="right" ?inert=${this.isFull}>
            ${this.renderLists(snapshot, here)}
          </section>
          ${isPhotoMissing ? nothing : this.renderPhotoActions(snapshot)}
        </div>
        ${this.renderDialog(snapshot)}
      </div>
    `;
  }

  private spinner(): TemplateResult {
    return has("ha-spinner")
      ? html`<ha-spinner size="small"></ha-spinner>`
      : html`<span class="spinner"></span>`;
  }

  /** `name`: what a screen reader says, when the text is not enough alone. */
  private button(
    label: string,
    action: () => void,
    options: {
      kind?: "main" | "danger" | "plain";
      name?: string;
      disabled?: boolean;
      slot?: string;
    } = {},
  ): TemplateResult {
    const { kind = "plain", name, disabled = false, slot } = options;
    if (!name) {
      return button({
        label,
        onClick: action,
        look: kind === "plain" ? "plain" : "accent",
        danger: kind === "danger",
        disabled,
        ...(slot && { slot }),
      });
    }
    const content = html`<span aria-hidden="true">${label}</span
      ><span class="hidden">${name}</span>`;
    return has("ha-button")
      ? html`<ha-button
          .appearance=${"plain"}
          .variant=${"brand"}
          .disabled=${disabled}
          @click=${action}
          >${content}</ha-button
        >`
      : html`<button
          type="button"
          class="button plain"
          ?disabled=${disabled}
          @click=${action}
        >
          ${content}
        </button>`;
  }

  private renderPlaces(snapshot: Snapshot) {
    return html`<div
      class="places"
      role="radiogroup"
      aria-label=${this.t("trunkPlaces")}
      @keydown=${this.onTabKey}
    >
      ${PLACES.map((place) => {
        const count = placementsIn(snapshot, place).length;
        const isShown = place === this.place;
        return html`<button
          type="button"
          role="radio"
          aria-checked=${isShown}
          tabindex=${isShown ? 0 : -1}
          @click=${() => this.show(place)}
        >
          ${this.t(PLACE_NAMES[place])}${count ? html` <span class="count">${count}</span>` : nothing}
        </button>`;
      })}
    </div>`;
  }

  private renderBanner(snapshot: Snapshot) {
    const { mode } = this;
    if (mode.kind !== "placing") return nothing;
    const suitcase = placeable(snapshot).find((s) => s.id === mode.id);
    if (!suitcase) return nothing;
    return html`<div
      class="banner"
      role="group"
      tabindex="-1"
      aria-labelledby="putting"
    >
      <span id="putting"
        >${this.t("trunkPutting", { name: suitcase.name })}</span
      >
      <div class="actions">
        ${this.button(this.t("trunkCancel"), () => (this.mode = IDLE))}
        ${
          this.isPictureReady
            ? this.button(this.t("trunkPutMiddle"), () =>
                this.put(suitcase.id, { x: 0.5, y: 0.5 }, true),
              )
            : nothing
        }
      </div>
    </div>`;
  }

  private get isPictureReady(): boolean {
    const { kind } = this.photo.state;
    return kind === "none" || (kind === "ready" && this.ratio !== null);
  }

  private renderPicture(here: Placement[]) {
    const { state } = this.photo;
    const isReady = this.isPictureReady;
    // While a finger holds a number, the elements stay where they are.
    const markers = this.drag ? keepOrder(this.order, here) : here;
    this.order = markers.map((placement) => placement.suitcase.id);
    const ratio = (state.kind === "ready" && this.ratio) || DRAWING_RATIO;
    return html`<div
      class=${classMap({
        picture: true,
        placing: this.mode.kind === "placing",
        waiting: !isReady,
        zoomed: this.zoom.scale > 1,
        editable: this.canWrite,
      })}
      style="--ratio: ${ratio}; --scale: ${this.zoom.scale}"
      role="group"
      tabindex="-1"
      aria-label=${this.t("trunkPicture", { place: this.t(PLACE_NAMES[this.place]) })}
      @click=${isReady ? this.onPictureClick : nothing}
      @keydown=${isReady ? this.onPictureKey : nothing}
      @wheel=${isReady ? this.zoom.onWheel : nothing}
      @touchstart=${isReady ? this.zoom.onTouchStart : nothing}
      @touchmove=${this.zoom.onTouchMove}
      @touchend=${this.zoom.onTouchEnd}
      @touchcancel=${this.zoom.onTouchEnd}
      @pointerdown=${this.zoom.onPointerDown}
      @pointermove=${this.zoom.onPointerMove}
      @pointerup=${this.zoom.onPointerEnd}
      @pointercancel=${this.zoom.onPointerEnd}
    >
      <div class="sheet">
        ${this.renderBackground()}
        ${
          isReady
            ? repeat(
                markers,
                (placement) => placement.suitcase.id,
                (placement) => this.renderMarker(placement),
              )
            : nothing
        }
        <span id="help" hidden>${this.t("trunkMarkerHelp")}</span>
      </div>
    </div>`;
  }

  private renderTools() {
    if (!this.isPictureReady) return nothing;
    const { scale } = this.zoom;
    const label = this.t(this.isFull ? "trunkFullExit" : "trunkFull");
    const path = this.isFull ? FULL_EXIT : FULL;
    const toggle = () => (this.isFull ? this.leaveFull() : this.enterFull());
    return html`<div class="tools">
      ${iconButton({
        icon: "minus",
        label: this.t("trunkZoomOut"),
        disabled: scale === 1,
        onClick: () => this.zoom.by(1 / SCALE_STEP),
      })}
      <button
        type="button"
        class="level"
        title=${this.t("trunkZoomReset")}
        ?disabled=${scale === 1}
        @click=${() => this.zoom.by(0)}
      >
        <span class="hidden">${this.t("trunkZoomReset")}, </span>${this.t(
          "trunkZoomLevel",
          { percent: Math.round(scale * 100) },
        )}
      </button>
      ${iconButton({
        icon: "plus",
        label: this.t("trunkZoomIn"),
        disabled: scale >= MAX_SCALE,
        onClick: () => this.zoom.by(SCALE_STEP),
      })}
      ${
        has("ha-icon-button")
          ? html`<ha-icon-button
              class="full-button"
              .path=${path}
              .label=${label}
              @click=${toggle}
            ></ha-icon-button>`
          : html`<button
              type="button"
              class="icon-button full-button"
              title=${label}
              aria-label=${label}
              @click=${toggle}
            >
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d=${path} />
              </svg>
            </button>`
      }
    </div>`;
  }

  private renderBackground() {
    const { state } = this.photo;
    switch (state.kind) {
      case "none":
        return html`<svg
          class="drawing"
          viewBox="0 0 1600 1200"
          role="img"
          aria-label=${this.t(DRAWING_NAMES[this.place])}
        >
          ${drawings[this.place]}
        </svg>`;
      case "ready":
        return html`<img
          class="photo"
          src=${state.url}
          alt=${this.t("trunkPhoto")}
          draggable="false"
          @load=${(event: Event) => {
            const image = event.target as HTMLImageElement;
            this.ratio = image.naturalWidth / image.naturalHeight || null;
          }}
          @error=${() => this.photo.fail(state.url)}
        />`;
      case "coming":
        return html`<div class="message" role="status">
          ${this.spinner()}
          <strong>${this.t("trunkPhotoComing")}</strong>
          ${
            state.isLate
              ? html`<span
                  >${this.t(this.canWrite ? "trunkPhotoLate" : "trunkPhotoLateReader")}</span
                >`
              : nothing
          }
        </div>`;
      case "unreadable":
        return html`<div class="message" role="status">
          <strong>${this.t("trunkPhotoBroken")}</strong>
          ${this.canWrite ? html`<span>${this.t("trunkPhotoBrokenHint")}</span>` : nothing}
        </div>`;
    }
  }

  private renderMarker(placement: Placement) {
    const { suitcase, number } = placement;
    const { x, y } = this.positionOf(placement);
    const isSelected =
      this.mode.kind === "selected" && this.mode.id === suitcase.id;
    return html`<button
      type="button"
      class=${classMap({
        marker: true,
        selected: isSelected,
        dragged: this.drag?.id === suitcase.id && this.drag.moved,
      })}
      data-id=${suitcase.id}
      style="left: ${x * 100}%; top: ${y * 100}%"
      aria-label=${this.t("trunkMarker", { number, name: suitcase.name })}
      aria-pressed=${isSelected}
      aria-describedby=${this.canWrite ? "help" : nothing}
      @click=${(event: MouseEvent) => this.onMarkerClick(event, suitcase.id)}
      @pointerdown=${(event: PointerEvent) => this.onPointerDown(event, placement)}
      @pointermove=${this.onPointerMove}
      @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerLost}
      @lostpointercapture=${this.onPointerLost}
      @keydown=${(event: KeyboardEvent) => this.onMarkerKey(event, placement)}
      @blur=${this.sendNudge}
    >
      <span class="number">${number}</span>
    </button>`;
  }

  private renderSelected(snapshot: Snapshot) {
    const { mode } = this;
    const placement =
      mode.kind === "selected" ? placementOf(snapshot, mode.id) : undefined;
    if (!placement) {
      if (
        !this.canWrite ||
        !this.isPictureReady ||
        mode.kind === "placing" ||
        !placeable(snapshot).length
      )
        return nothing;
      const isEmpty = placementsIn(snapshot, this.place).length === 0;
      if (isEmpty && unplaced(snapshot).length === 0) return nothing;
      return html`<p class="hint">
        ${this.t(isEmpty ? "trunkHint" : "trunkHintMove")}
      </p>`;
    }
    const { suitcase, number } = placement;
    const isLoose =
      snapshot.loose?.some(({ id }) => id === suitcase.id) ?? false;
    const count = snapshot.items
      .flatMap((item) => item.packed)
      .filter((packed) => packed.suitcase.id === suitcase.id)
      .reduce((sum, packed) => sum + packed.quantity, 0);
    return html`<div
      class="card selected-card"
      role="group"
      aria-label=${suitcase.name}
    >
      <div class="row">
        <span class="number" aria-hidden="true">${number}</span>
        <span class="text">
          <span class="name">${suitcase.name}</span>
          ${
            isLoose
              ? nothing
              : html`<span class="secondary"
                  >${count ? this.t("trunkContents", { count }) : this.t("trunkEmpty")}</span
                >`
          }
        </span>
        ${iconButton({
          icon: "close",
          label: this.t("trunkClose"),
          onClick: () => (this.mode = IDLE),
        })}
      </div>
      <div class="actions">
        ${
          this.canWrite
            ? html`${this.button(this.t("trunkRemove"), () => this.unplace(placement))}
              ${this.button(this.t("trunkMove"), () => this.startPlacing(suitcase.id), { disabled: !this.isPictureReady })}`
            : nothing
        }
        ${this.button(this.t(isLoose ? "trunkOpenLoose" : "trunkOpen"), () => this.open(suitcase.id), { kind: "main" })}
      </div>
    </div>`;
  }

  private renderPhotoStatus() {
    if (this.place !== "trunk") return nothing;
    return html`
      ${
        this.error
          ? alert({
              type: "error",
              text: this.t(ERRORS[this.error]),
              action: this.button(
                this.t("trunkClose"),
                () => (this.error = null),
                { slot: "action" },
              ),
            })
          : nothing
      }
      ${
        this.busy
          ? html`<div class="busy" role="status">
              ${this.spinner()} ${this.t(BUSY[this.busy])}
            </div>`
          : nothing
      }
    `;
  }

  private renderPhotoActions(snapshot: Snapshot) {
    if (this.place !== "trunk") return nothing;
    const hasPhoto = snapshot.photos.trunk !== undefined;
    const isBusy = this.busy !== null;
    return html`
      ${
        this.canWrite
          ? html`<div class="photo-actions" ?inert=${this.isFull}>
              ${hasPhoto ? nothing : html`<p>${this.t("trunkPhotoOffer")}</p>`}
              <div class="actions start">
                <span class="camera-only"
                  >${this.button(
                    this.t(hasPhoto ? "trunkPhotoTakeNew" : "trunkPhotoTake"),
                    () => this.pick("camera"),
                    { disabled: isBusy },
                  )}</span
                >
                ${this.button(
                  this.t(hasPhoto ? "trunkPhotoPickNew" : "trunkPhotoPick"),
                  () => this.pick("library"),
                  { disabled: isBusy },
                )}
                ${
                  hasPhoto
                    ? this.button(
                        this.t("trunkPhotoDelete"),
                        () => this.openDialog({ kind: "delete" }),
                        { disabled: isBusy },
                      )
                    : nothing
                }
              </div>
              ${
                hasPhoto
                  ? nothing
                  : html`<p class="secondary">
                      ${this.t(
                        this.list?.info.isRestricted
                          ? "trunkPhotoRestricted"
                          : "trunkPhotoEveryone",
                      )}
                    </p>`
              }
              <input
                id="camera"
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                @change=${(event: Event) => void this.onFile(event)}
              />
              <input
                id="library"
                type="file"
                accept="image/*"
                hidden
                @change=${(event: Event) => void this.onFile(event)}
              />
            </div>`
          : nothing
      }
    `;
  }

  private renderLists(snapshot: Snapshot, here: Placement[]) {
    if (!placeable(snapshot).length)
      return html`<p class="hint">${this.t("trunkNoSuitcase")}</p>`;
    const missing = unplaced(snapshot);
    const elsewhere = PLACES.filter((place) => place !== this.place).flatMap(
      (place) => placementsIn(snapshot, place),
    );
    return html`
      <h2>${this.t("trunkPlaced")}</h2>
      ${duplicates(here).map((number) =>
        alert({
          type: "warning",
          text: this.t("trunkDuplicate", { number }),
        }),
      )}
      ${
        here.length
          ? html`<ul class="card">
              ${here.map(({ suitcase, number }) => {
                const isSelected =
                  this.mode.kind === "selected" && this.mode.id === suitcase.id;
                return html`<li>
                  <button
                    type="button"
                    class=${classMap({ row: true, current: isSelected })}
                    aria-label=${this.t("trunkShow", { number, name: suitcase.name })}
                    aria-pressed=${isSelected}
                    @click=${() => this.select(suitcase.id)}
                  >
                    <span class="number">${number}</span>
                    <span class="text"
                      ><span class="name">${suitcase.name}</span></span
                    >
                  </button>
                </li>`;
              })}
            </ul>`
          : html`<p class="secondary">${this.t("trunkNonePlaced")}</p>`
      }
      <h2>${this.t("trunkUnplaced")}</h2>
      ${
        missing.length
          ? html`<ul class="card">
              ${missing.map((suitcase) =>
                this.renderOther(
                  suitcase,
                  suitcase.location,
                  "trunkPut",
                  "trunkPutLabel",
                ),
              )}
            </ul>`
          : html`<p class="secondary">${this.t("trunkAllPlaced")}</p>`
      }
      ${
        elsewhere.length
          ? html`<h2>${this.t("trunkElsewhere")}</h2>
              <ul class="card">
                ${elsewhere.map(({ suitcase, place, number }) =>
                  this.renderOther(
                    suitcase,
                    this.t("trunkNumberIn", {
                      place: this.t(PLACE_NAMES[place]),
                      number,
                    }),
                    "trunkPutHere",
                    "trunkPutHereLabel",
                  ),
                )}
              </ul>`
          : nothing
      }
    `;
  }

  private renderOther(
    suitcase: Suitcase,
    detail: string | null,
    action: TrunkText,
    label: TrunkText,
  ): TemplateResult {
    const { id, name } = suitcase;
    const isPlacing = this.mode.kind === "placing" && this.mode.id === id;
    return html`<li class=${classMap({ row: true, current: isPlacing })}>
      <span class="text">
        <span class="name">${name}</span>
        ${detail ? html`<span class="secondary">${detail}</span>` : nothing}
      </span>
      ${
        this.canWrite
          ? this.button(this.t(action), () => this.startPlacing(id), {
              name: this.t(label, { name }),
              disabled: !this.isPictureReady,
            })
          : nothing
      }
    </li>`;
  }

  private renderDialog(snapshot: Snapshot) {
    const { dialog } = this;
    if (!dialog) return nothing;
    const { heading, content, buttons } = this.dialogParts(dialog, snapshot);
    return html`<sl-dialog
      .heading=${this.t(heading)}
      @sl-closed=${this.onDialogClosed}
    >
      ${content}
      <div slot="footer" class="actions">
        ${this.button(this.t("trunkCancel"), () => this.answer())} ${buttons}
      </div>
    </sl-dialog>`;
  }

  private dialogParts(
    dialog: Dialog,
    snapshot: Snapshot,
  ): { heading: TrunkText; content: unknown; buttons: unknown } {
    switch (dialog.kind) {
      case "choose":
        return {
          heading: "trunkChoose",
          content: html`<ul class="choices">
            ${unplaced(snapshot).map(
              ({ id, name }) =>
                html`<li>
                  <button
                    type="button"
                    class="row"
                    @click=${() =>
                      this.answer(() => this.put(id, dialog.at, true))}
                  >
                    <span class="text"><span class="name">${name}</span></span>
                  </button>
                </li>`,
            )}
          </ul>`,
          buttons: nothing,
        };
      case "keep": {
        const send = (keep: boolean) => () =>
          this.answer(() => void this.send(dialog.photo, keep));
        return {
          heading: "trunkKeepTitle",
          content: html`<img
              class="preview"
              src=${dialog.preview}
              alt=${this.t("trunkKeepPreview")}
            />
            <p>${this.t("trunkKeepBody")}</p>`,
          buttons: html`${this.button(this.t("trunkKeepNo"), send(false))}
          ${this.button(this.t("trunkKeepYes"), send(true), { kind: "main" })}`,
        };
      }
      case "delete":
        return {
          heading: "trunkDeleteTitle",
          content: html`<p>${this.t("trunkDeleteBody")}</p>`,
          buttons: this.button(
            this.t("trunkDeleteYes"),
            () => this.answer(() => void this.deletePhoto()),
            { kind: "danger" },
          ),
        };
    }
  }
}

const isFullStep = (): boolean =>
  (history.state as { slTrunkFull?: boolean } | null)?.slTrunkFull === true;

if (!customElements.get("sl-trunk")) customElements.define("sl-trunk", SlTrunk);

declare global {
  interface HTMLElementTagNameMap {
    "sl-trunk": SlTrunk;
  }
}
