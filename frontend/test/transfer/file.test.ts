/* eslint-disable -- every damage breaks the types on purpose */
import { beforeEach, describe, expect, test } from "vitest";
import { readExport } from "../../src/transfer/file";
import { isLocalTime } from "../../src/transfer/schema";
import { exportedFile, id, jpeg, toBytes } from "../helpers/samples";

type Json = Record<string, any>;
let file: Json;

beforeEach(() => {
  file = exportedFile();
});

const read = (json: unknown = file) => readExport(toBytes(json));

describe("the file", () => {
  test("gives its rows, its photos and its counts", async () => {
    const result = await read();
    expect(result.counts).toEqual({
      suitcases: 1,
      items: 2,
      persons: 1,
      reminders: 1,
    });
    expect(result.photos).toMatchObject([
      { place: "trunk", image: { type: "image/jpeg" } },
    ]);
    expect(result).toMatchObject({
      departure: "2026-07-01T08:00",
      personalReminders: 1,
      unusablePhotos: 0,
    });
    const keys = result.rows.map((row) => `${row.collection} ${row.id}`);
    // The stroller goes in no suitcase: it has one with its own identifier.
    expect(keys).toContain(`suitcases ${id(4)}`);
    expect(keys).toContain(`itemSuitcases ${id(4)}_${id(4)}`);
    expect(keys).toContain(`trunkPlacements ${id(4)}`);
    expect(keys).toContain(`reminderItems ${id(5)}_${id(3)}`);
    expect(keys).not.toContain(`reminders ${id(6)}`);
  });

  test.each<[string, string, (json: Json) => unknown]>([
    ["another format", "not_an_export", (json) => (json["format"] = "other")],
    ["a newer version", "too_recent", (json) => (json["version"] = 2)],
    ["a wrong version", "damaged", (json) => (json["version"] = 0)],
    ["a wrong date", "damaged", (json) => (json["exportedAt"] = "yesterday")],
    ["a missing kind", "damaged", (json) => delete json["items"]],
    ["a row that is not one", "damaged", (json) => json["items"].push(3)],
    [
      "a wrong identifier",
      "damaged",
      (json) => (json["persons"][0].id = "../x"),
    ],
    [
      "the same row twice",
      "damaged",
      (json) => json["persons"].push(json["persons"][0]),
    ],
    [
      "a long name",
      "damaged",
      (json) => (json["persons"][0].name = "a".repeat(41)),
    ],
    ["a name with spaces", "damaged", (json) => (json["items"][0].name = " a")],
    ["an empty name", "damaged", (json) => (json["suitcases"][0].name = "")],
    ["a wrong quantity", "damaged", (json) => (json["packed"][0].quantity = 0)],
    [
      "half an item",
      "damaged",
      (json) => (json["items"][0].plannedQuantity = 1.5),
    ],
    [
      "a text for a number",
      "damaged",
      (json) => (json["placements"][0].x = "0.5"),
    ],
    ["a place outside", "damaged", (json) => (json["placements"][0].x = 1.1)],
    [
      "an unknown place",
      "damaged",
      (json) => (json["placements"][0].place = "boat"),
    ],
    [
      "a date that does not exist",
      "damaged",
      (json) => (json["departure"] = "2026-02-30T08:00"),
    ],
    [
      "two moments",
      "damaged",
      (json) => (json["reminders"][0].scheduledAt = "2026-01-01T08:00"),
    ],
    [
      "no key of the catalog",
      "damaged",
      (json) => (json["items"][0].nameIsCustom = false),
    ],
    [
      "two photos of a place",
      "damaged",
      (json) => json["photos"].push(json["photos"][0]),
    ],
  ])("is refused with %s", async (_, issue, damage) => {
    damage(file);
    await expect(read()).rejects.toThrow(issue);
  });

  test("is refused if it is not JSON, or huge", async () => {
    await expect(readExport(new TextEncoder().encode("{"))).rejects.toThrow(
      "not_an_export",
    );
    await expect(read([])).rejects.toThrow("not_an_export");
    await expect(readExport(new Uint8Array(17 * 1024 * 1024))).rejects.toThrow(
      "too_large",
    );
  });

  test.each<[string, (photo: Json) => unknown]>([
    ["other bytes", (photo) => (photo["sha256"] = "0".repeat(64))],
    ["another size", (photo) => (photo["width"] = 3)],
    ["no image", (photo) => (photo["data"] = null)],
    [
      "metadata",
      (photo) => (photo["data"] = btoa(jpeg("\xff\xe1\0\x08Exif\0\0"))),
    ],
    ["something else", (photo) => (photo["data"] = btoa("<svg/>"))],
  ])("leaves out a photo with %s", async (_, damage) => {
    damage(file["photos"][0]);
    expect(await read()).toMatchObject({ photos: [], unusablePhotos: 1 });
  });
});

test("dates exist", () => {
  expect(["2024-02-29T00:00", "2026-12-31T23:59"].every(isLocalTime)).toBe(
    true,
  );
  expect(
    ["2023-02-29T00:00", "2026-13-01T00:00", "2026-01-01T24:00"].some(
      isLocalTime,
    ),
  ).toBe(false);
});
