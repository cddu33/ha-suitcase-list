import { describe, expect, it } from "vitest";
import { texts } from "../../../src/ui/trunk/texts";

const values = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe.each(Object.entries(texts))("texts in %s", (_, language) => {
  it("have the same keys, all of this feature", () => {
    expect(Object.keys(language)).toEqual(Object.keys(texts.fr));
    for (const key of Object.keys(language)) expect(key).toMatch(/^trunk[A-Z]/);
  });

  it("are written, with the same values", () => {
    for (const [key, text] of Object.entries(texts.fr)) {
      const here = language[key as keyof typeof language];
      expect(here.trim(), key).not.toBe("");
      expect(values(here), key).toEqual(values(text));
    }
  });
});

it("covers the languages of the page of today", () => {
  expect(Object.keys(texts).sort()).toEqual([
    "de",
    "en",
    "es",
    "fr",
    "it",
    "nl",
    "pl",
    "pt",
  ]);
});
