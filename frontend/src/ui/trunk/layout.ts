// Where the numbers are, without any screen: easy to test.
import type { Place, Placement, Snapshot, Suitcase } from "../../data/types";

export const PLACES: readonly Place[] = ["trunk", "car", "roofBox"];

/** Movement in pixels under which a press is a tap, not a drag. */
export const DRAG_THRESHOLD = 6;
export const STEP = 0.01;
export const LARGE_STEP = 0.05;

export interface Point {
  x: number;
  y: number;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Four decimals: finer than a pixel of the largest photo. */
export function clamp(value: number): number {
  return Math.round(Math.min(1, Math.max(0, value)) * 10_000) / 10_000;
}

/** From the window to the picture, 0 to 1. Null if the picture has no size. */
export function toPicture(
  clientX: number,
  clientY: number,
  box: Box,
): Point | null {
  if (!(box.width > 0 && box.height > 0)) return null;
  return {
    x: clamp((clientX - box.left) / box.width),
    y: clamp((clientY - box.top) / box.height),
  };
}

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Null if the key does not move anything. */
export function moveByKey(
  from: Point,
  key: string,
  large: boolean,
): Point | null {
  const arrow = ARROWS[key];
  if (!arrow) return null;
  const step = large ? LARGE_STEP : STEP;
  return {
    x: clamp(from.x + arrow[0] * step),
    y: clamp(from.y + arrow[1] * step),
  };
}

export interface Drag {
  readonly id: string;
  readonly pointerId: number;
  /** Where the press began, in the window. */
  readonly startX: number;
  readonly startY: number;
  /** From the finger to the middle of the number, in pixels: it does not jump. */
  readonly offsetX: number;
  readonly offsetY: number;
  readonly at: Point;
  readonly moved: boolean;
}

export function startDrag(
  placement: Placement,
  pointer: { pointerId: number; clientX: number; clientY: number },
  box: Box,
): Drag {
  return {
    id: placement.suitcase.id,
    pointerId: pointer.pointerId,
    startX: pointer.clientX,
    startY: pointer.clientY,
    offsetX: box.left + placement.x * box.width - pointer.clientX,
    offsetY: box.top + placement.y * box.height - pointer.clientY,
    at: { x: placement.x, y: placement.y },
    moved: false,
  };
}

/** `box` is read at each move: the page can scroll or change size meanwhile. */
export function moveDrag(
  drag: Drag,
  clientX: number,
  clientY: number,
  box: Box,
): Drag {
  const far =
    Math.hypot(clientX - drag.startX, clientY - drag.startY) >= DRAG_THRESHOLD;
  if (!drag.moved && !far) return drag;
  const at = toPicture(clientX + drag.offsetX, clientY + drag.offsetY, box);
  return at ? { ...drag, at, moved: true } : drag;
}

export function placementsIn(snapshot: Snapshot, place: Place): Placement[] {
  return snapshot.placements
    .filter((placement) => placement.place === place)
    .sort((a, b) => a.number - b.number);
}

export function placementOf(
  snapshot: Snapshot,
  suitcaseId: string,
): Placement | undefined {
  return snapshot.placements.find(
    (placement) => placement.suitcase.id === suitcaseId,
  );
}

/** The suitcases, and what goes in the car without one, such as a stroller. */
export function placeable(snapshot: Snapshot): Suitcase[] {
  return [...snapshot.suitcases, ...(snapshot.loose ?? [])];
}

export function unplaced(snapshot: Snapshot): Suitcase[] {
  return placeable(snapshot).filter(({ id }) => !placementOf(snapshot, id));
}

/** Numbers that two devices gave at the same time. */
export function duplicates(placements: readonly Placement[]): number[] {
  const numbers = placements.map((placement) => placement.number);
  return [
    ...new Set(numbers.filter((n, index) => numbers.indexOf(n) !== index)),
  ];
}

/**
 * Keeps the order of the numbers already shown, and adds the new ones at the
 * end: moving an element in the page would interrupt the finger that holds it.
 */
export function keepOrder(
  shown: readonly string[],
  placements: Placement[],
): Placement[] {
  const rank = (placement: Placement) => {
    const index = shown.indexOf(placement.suitcase.id);
    return index < 0 ? shown.length : index;
  };
  return [...placements].sort((a, b) => rank(a) - rank(b));
}

/** What the user is doing with a suitcase. */
export type Mode =
  | { readonly kind: "idle" }
  | { readonly kind: "selected"; readonly id: string }
  /** The next tap on the picture is its place. */
  | { readonly kind: "placing"; readonly id: string };

export const IDLE: Mode = { kind: "idle" };

/** After a change, maybe from another device: what is gone is no longer chosen. */
export function nextMode(
  mode: Mode,
  snapshot: Snapshot,
  place: Place,
  canWrite: boolean,
): Mode {
  switch (mode.kind) {
    case "idle":
      return mode;
    case "selected":
      return placementOf(snapshot, mode.id)?.place === place ? mode : IDLE;
    case "placing":
      return canWrite && placeable(snapshot).some((s) => s.id === mode.id)
        ? mode
        : IDLE;
  }
}

/** A move goes on unless its number left this picture. */
export function isStillThere(
  snapshot: Snapshot,
  id: string,
  place: Place,
): boolean {
  return placementOf(snapshot, id)?.place === place;
}
