import { describe, expect, it } from "vitest";
import {
  MAX_SCALE,
  between,
  clampScale,
  scrollTo,
  under,
  wheelFactor,
} from "../../../src/ui/trunk/zoom";

describe("zoom", () => {
  it("goes from the normal size to the largest one", () => {
    expect(clampScale(0)).toBe(1);
    expect(clampScale(1.02)).toBe(1);
    expect(clampScale(2)).toBe(2);
    expect(clampScale(99)).toBe(MAX_SCALE);
    expect(clampScale(NaN)).toBe(1);
  });

  it("follows the wheel, up to grow, without a jump", () => {
    expect(wheelFactor(-100, 0)).toBeGreaterThan(1);
    expect(wheelFactor(100, 0)).toBeLessThan(1);
    expect(wheelFactor(-9999, 0)).toBe(wheelFactor(-60, 0));
    expect(wheelFactor(3, 1)).toBe(wheelFactor(48, 0));
  });

  it("measures two fingers", () => {
    expect(
      between({ clientX: 0, clientY: 0 }, { clientX: 30, clientY: 40 }),
    ).toEqual({ clientX: 15, clientY: 20, distance: 50 });
  });

  it("keeps the same thing under the finger", () => {
    const at = { clientX: 110, clientY: 60 };
    const part = under(at, { left: 10, top: 10, width: 400, height: 200 });
    expect(part).toEqual({ x: 0.25, y: 0.25 });
    // Twice as large: it is now 100 and 50 pixels further.
    const larger = { left: 10, top: 10, width: 800, height: 400 };
    expect(scrollTo(at, part, larger)).toEqual({ left: 100, top: 50 });
  });
});
