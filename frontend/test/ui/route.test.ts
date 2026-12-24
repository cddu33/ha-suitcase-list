import { describe, expect, it } from "vitest";
import {
  describeDelay,
  momentOf,
  splitDelay,
} from "../../src/ui/reminders/moments";
import { loadTexts } from "../../src/ui/i18n";
import { locationOf } from "../../src/ui/route";

describe("the address", () => {
  it("opens a page, and the thing that it names", () => {
    expect(locationOf({ prefix: "/x", path: "" }, "")).toMatchObject({
      page: "suitcases",
      id: null,
    });
    expect(locationOf({ prefix: "/x", path: "/items/a1" }, "")).toMatchObject({
      page: "items",
      id: "a1",
    });
    expect(locationOf({ prefix: "/x", path: "/unknown" }, "").page).toBe(
      "suitcases",
    );
  });
});

describe("a reminder before the departure", () => {
  const relative = { scheduledAt: null, minutesBeforeDeparture: 30 };

  it("follows the departure", () => {
    expect(momentOf(relative, "2026-07-04T00:10")).toBe("2026-07-03T23:40");
    expect(momentOf(relative, null)).toBeNull();
  });

  it("is said with the largest unit", async () => {
    expect(splitDelay(120)).toEqual({ count: 2, unit: "hours" });
    expect(splitDelay(90)).toEqual({ count: 90, unit: "minutes" });
    expect(describeDelay(await loadTexts("fr"), 1440)).toBe(
      "1 jour avant le départ",
    );
  });
});
