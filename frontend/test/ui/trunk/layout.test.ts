import { describe, expect, it } from "vitest";
import type {
  Place,
  Placement,
  Snapshot,
  Suitcase,
} from "../../../src/data/types";
import {
  DRAG_THRESHOLD,
  IDLE,
  LARGE_STEP,
  STEP,
  duplicates,
  isStillThere,
  keepOrder,
  moveByKey,
  moveDrag,
  nextMode,
  placementsIn,
  startDrag,
  toPicture,
  unplaced,
} from "../../../src/ui/trunk/layout";

const suitcase = (id: string): Suitcase => ({ id, name: id, location: null });
const placed = (
  id: string,
  number: number,
  place: Place = "trunk",
  x = 0.5,
  y = 0.5,
): Placement => ({
  suitcase: suitcase(id),
  number,
  place,
  x,
  y,
});
const snapshot = (suitcases: string[], placements: Placement[]): Snapshot => ({
  persons: [],
  suitcases: suitcases.map(suitcase),
  items: [],
  reminders: [],
  placements,
  photos: {},
  departure: null,
});

describe("toPicture", () => {
  it("gives the same place whatever the size", () => {
    expect(
      toPicture(110, 70, { left: 10, top: 20, width: 400, height: 200 }),
    ).toEqual({
      x: 0.25,
      y: 0.25,
    });
    expect(
      toPicture(210, 120, { left: 10, top: 20, width: 800, height: 400 }),
    ).toEqual({
      x: 0.25,
      y: 0.25,
    });
  });

  it("stays in the picture", () => {
    const box = { left: 0, top: 0, width: 100, height: 100 };
    expect(toPicture(-5, 300, box)).toEqual({ x: 0, y: 1 });
  });

  it("refuses a picture without a size", () => {
    expect(
      toPicture(1, 1, { left: 0, top: 0, width: 0, height: 0 }),
    ).toBeNull();
  });
});

describe("moveByKey", () => {
  it("moves by a small or a large step", () => {
    const from = { x: 0.5, y: 0.5 };
    expect(moveByKey(from, "ArrowLeft", false)).toEqual({
      x: 0.5 - STEP,
      y: 0.5,
    });
    expect(moveByKey(from, "ArrowDown", true)).toEqual({
      x: 0.5,
      y: 0.5 + LARGE_STEP,
    });
  });

  it("stops at the edges and ignores the other keys", () => {
    expect(moveByKey({ x: 1, y: 0 }, "ArrowRight", true)).toEqual({
      x: 1,
      y: 0,
    });
    expect(moveByKey({ x: 1, y: 0 }, "ArrowUp", false)).toEqual({ x: 1, y: 0 });
    expect(moveByKey({ x: 1, y: 0 }, "a", false)).toBeNull();
  });

  it("adds no rounding error", () => {
    let at = { x: 0, y: 0 };
    for (let i = 0; i < 70; i++) at = moveByKey(at, "ArrowRight", false) ?? at;
    expect(at.x).toBe(0.7);
  });
});

describe("drag", () => {
  const box = { left: 0, top: 0, width: 400, height: 300 };
  // The finger is 10 pixels right of the middle of the number.
  const start = () =>
    startDrag(
      placed("a", 1),
      { pointerId: 7, clientX: 210, clientY: 150 },
      box,
    );

  it("ignores a finger that trembles", () => {
    expect(moveDrag(start(), 210 + DRAG_THRESHOLD - 1, 150, box).moved).toBe(
      false,
    );
  });

  it("follows the finger without a jump, and comes back near the start", () => {
    let drag = moveDrag(start(), 310, 150, box);
    expect(drag).toMatchObject({ moved: true, at: { x: 0.75, y: 0.5 } });
    drag = moveDrag(drag, 211, 150, box);
    expect(drag.at.x).toBeCloseTo(0.5025);
  });

  it("follows a page that scrolled", () => {
    expect(moveDrag(start(), 210, 150, { ...box, top: -30 }).moved).toBe(false);
    expect(moveDrag(start(), 220, 150, { ...box, top: -30 }).at).toEqual({
      x: 0.525,
      y: 0.6,
    });
  });

  it("does not go out of the picture", () => {
    expect(moveDrag(start(), 9999, -9999, box).at).toEqual({ x: 1, y: 0 });
  });
});

describe("lists", () => {
  const data = snapshot(
    ["a", "b", "c", "d"],
    [placed("b", 2), placed("a", 1), placed("c", 1, "car")],
  );

  it("sorts each place by number and finds what is not placed", () => {
    expect(placementsIn(data, "trunk").map((p) => p.suitcase.id)).toEqual([
      "a",
      "b",
    ]);
    expect(placementsIn(data, "roofBox")).toEqual([]);
    expect(unplaced(data).map((s) => s.id)).toEqual(["d"]);
  });

  it("also places what goes without a suitcase", () => {
    const loose = { ...data, loose: [suitcase("stroller")] };
    expect(unplaced(loose).map((s) => s.id)).toEqual(["d", "stroller"]);
    const mode = { kind: "placing", id: "stroller" } as const;
    expect(nextMode(mode, loose, "trunk", true)).toBe(mode);
  });

  it("finds the numbers given twice", () => {
    expect(
      duplicates([
        placed("a", 1),
        placed("b", 1),
        placed("c", 1),
        placed("d", 2),
      ]),
    ).toEqual([1]);
  });

  it("keeps the order during a drag", () => {
    const now = [placed("new", 1), placed("a", 2), placed("b", 3)];
    expect(
      keepOrder(["b", "gone", "a"], now).map((p) => p.suitcase.id),
    ).toEqual(["b", "a", "new"]);
  });
});

describe("nextMode", () => {
  const selected = { kind: "selected", id: "a" } as const;
  const placing = { kind: "placing", id: "a" } as const;

  it("goes on while the suitcase is there", () => {
    const data = snapshot(["a"], [placed("a", 1)]);
    expect(nextMode(selected, data, "trunk", false)).toBe(selected);
    expect(nextMode(placing, data, "trunk", true)).toBe(placing);
  });

  it("stops when another device moved or deleted the suitcase", () => {
    expect(
      nextMode(
        selected,
        snapshot(["a"], [placed("a", 1, "car")]),
        "trunk",
        true,
      ),
    ).toBe(IDLE);
    expect(nextMode(selected, snapshot(["a"], []), "trunk", true)).toBe(IDLE);
    expect(nextMode(placing, snapshot([], []), "trunk", true)).toBe(IDLE);
  });

  it("stops placing without the right to write", () => {
    expect(nextMode(placing, snapshot(["a"], []), "trunk", false)).toBe(IDLE);
  });

  it("ends a drag only if the number left this picture", () => {
    expect(isStillThere(snapshot(["a"], [placed("a", 9)]), "a", "trunk")).toBe(
      true,
    );
    expect(
      isStillThere(snapshot(["a"], [placed("a", 1, "car")]), "a", "trunk"),
    ).toBe(false);
  });
});
