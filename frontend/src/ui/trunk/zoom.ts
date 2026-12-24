// Looks closer at the picture. The numbers are placed on the sheet, which grows
// inside a window that scrolls: nothing else has to know about the zoom.

export const MAX_SCALE = 6;
/** Of the buttons and of the keyboard. */
export const SCALE_STEP = 1.5;
const PAN_THRESHOLD = 6;

/** Almost the normal size is the normal size. */
export function clampScale(scale: number): number {
  if (!(scale > 1.04)) return 1;
  return Math.min(MAX_SCALE, scale);
}

/** A mouse sends large steps, a touchpad many small ones. */
export function wheelFactor(delta: number, mode: number): number {
  const pixels = mode === 0 ? delta : delta * 16;
  return Math.exp(-Math.max(-60, Math.min(60, pixels)) / 150);
}

interface Spot {
  clientX: number;
  clientY: number;
}

export function between(a: Spot, b: Spot): Spot & { distance: number } {
  return {
    clientX: (a.clientX + b.clientX) / 2,
    clientY: (a.clientY + b.clientY) / 2,
    distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
  };
}

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** What is under a point, from 0 to 1 on the sheet. */
export function under(at: Spot, sheet: Rect): { x: number; y: number } {
  return {
    x: sheet.width > 0 ? (at.clientX - sheet.left) / sheet.width : 0.5,
    y: sheet.height > 0 ? (at.clientY - sheet.top) / sheet.height : 0.5,
  };
}

/** How far to scroll so that the same thing is again under this point. */
export function scrollTo(
  at: Spot,
  part: { x: number; y: number },
  sheet: Rect,
): { left: number; top: number } {
  return {
    left: sheet.left + part.x * sheet.width - at.clientX,
    top: sheet.top + part.y * sheet.height - at.clientY,
  };
}

interface Host {
  requestUpdate(): void;
  readonly renderRoot: ParentNode;
}

export class Zoom {
  scale = 1;
  /** When a movement ended: the click that follows is not a tap. */
  endedAt = -Infinity;

  private anchor: { at: Spot; part: { x: number; y: number } } | null = null;
  private pinch: {
    distance: number;
    scale: number;
    part: { x: number; y: number };
  } | null = null;
  private pan: {
    pointerId: number;
    x: number;
    y: number;
    moved: boolean;
  } | null = null;

  constructor(
    private readonly host: Host,
    /** Two fingers: the first one no longer moves a number. */
    private readonly onPinch: () => void,
  ) {}

  private get window(): HTMLElement | null {
    return this.host.renderRoot.querySelector(".picture");
  }

  private get sheet(): HTMLElement | null {
    return this.host.renderRoot.querySelector(".sheet");
  }

  reset(): void {
    this.scale = 1;
    this.anchor = this.pinch = this.pan = null;
  }

  /** Around a point of the screen, or the middle of what is shown. */
  by(factor: number, at?: Spot): void {
    const { window, sheet } = this;
    if (!window || !sheet) return;
    const box = window.getBoundingClientRect();
    const point = at ?? {
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    };
    this.set(
      this.scale * factor,
      point,
      under(point, sheet.getBoundingClientRect()),
    );
  }

  private set(scale: number, at: Spot, part: { x: number; y: number }): void {
    this.scale = clampScale(scale);
    this.anchor = { at, part };
    this.host.requestUpdate();
  }

  /** Once the sheet has its new size. The browser stops at the edges. */
  updated(): void {
    const { anchor, window, sheet } = this;
    this.anchor = null;
    if (!anchor || !window || !sheet) return;
    window.scrollBy({
      ...scrollTo(anchor.at, anchor.part, sheet.getBoundingClientRect()),
      behavior: "instant",
    });
  }

  /** Also what a touchpad sends for two fingers. */
  readonly onWheel = (event: WheelEvent): void => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    this.by(wheelFactor(event.deltaY, event.deltaMode), event);
  };

  // With the events of touch, not those of pointers: only they can take two
  // fingers from the browser and leave it one finger, to scroll the page.

  readonly onTouchStart = (event: TouchEvent): void => {
    const [a, b] = event.touches;
    const { sheet } = this;
    if (event.touches.length !== 2 || !a || !b || !sheet) {
      this.pinch = null;
      return;
    }
    if (event.cancelable) event.preventDefault();
    this.onPinch();
    const middle = between(a, b);
    this.pinch = {
      distance: Math.max(1, middle.distance),
      scale: this.scale,
      part: under(middle, sheet.getBoundingClientRect()),
    };
  };

  readonly onTouchMove = (event: TouchEvent): void => {
    const [a, b] = event.touches;
    const { pinch } = this;
    if (!pinch || !a || !b) return;
    if (event.cancelable) event.preventDefault();
    const middle = between(a, b);
    this.set(
      (pinch.scale * middle.distance) / pinch.distance,
      middle,
      pinch.part,
    );
  };

  readonly onTouchEnd = (event: TouchEvent): void => {
    if (!this.pinch) return;
    this.pinch = null;
    this.endedAt = event.timeStamp;
  };

  // A mouse cannot scroll by pressing: this does it.

  readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (this.scale === 1) return;
    this.pan = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  };

  readonly onPointerMove = (event: PointerEvent): void => {
    const { pan, window } = this;
    if (!window || pan?.pointerId !== event.pointerId) return;
    const left = pan.x - event.clientX;
    const top = pan.y - event.clientY;
    if (!pan.moved) {
      if (Math.hypot(left, top) < PAN_THRESHOLD) return;
      window.setPointerCapture(event.pointerId);
      pan.moved = true;
    }
    window.scrollBy({ left, top, behavior: "instant" });
    pan.x = event.clientX;
    pan.y = event.clientY;
  };

  readonly onPointerEnd = (event: PointerEvent): void => {
    if (this.pan?.pointerId !== event.pointerId) return;
    if (this.pan.moved) this.endedAt = event.timeStamp;
    this.pan = null;
  };
}
