import { describe, expect, it } from "vitest";
import { LANGUAGES, loadTexts, type Texts } from "../../src/ui/i18n";
import { ALL } from "../helpers/languages";

const { en } = ALL;
const holes = (text: unknown) =>
  [...new Set(JSON.stringify(text).match(/\{\w*\}/g))].sort();

it("the page finds each language", async () => {
  expect([...LANGUAGES].sort()).toEqual(Object.keys(ALL).sort());
  for (const [language, texts] of Object.entries(ALL)) {
    expect((await loadTexts(language))("cancel")).toBe(texts.cancel);
  }
  expect((await loadTexts("pt-BR"))("cancel")).toBe(ALL.pt.cancel);
  expect((await loadTexts("sv"))("cancel")).toBe("Cancel");
});

describe.each(Object.entries(ALL))("the texts in %s", (language, texts) => {
  // That none is missing is checked by the compiler.
  it("are written, with the same values to fill in", () => {
    for (const key of Object.keys(en) as (keyof Texts)[]) {
      const text = texts[key];
      expect(holes(text), key).toEqual(holes(en[key]));
      for (const form of typeof text === "string" ? [text] : formsOf(text)) {
        expect(form.trim(), key).toBe(form);
        expect(form, key).not.toBe("");
      }
    }
  });

  it("have the forms of the numbers up to 999", () => {
    const rules = new Intl.PluralRules(language);
    const used = new Set(
      Array.from({ length: 1000 }, (_, count) => rules.select(count)),
    );
    for (const [key, text] of Object.entries(texts)) {
      if (typeof text === "string") continue;
      for (const form of used) expect(text, key).toHaveProperty(form);
    }
  });
});

it("the form follows the rules of the language, or is the last one", async () => {
  const polish = await loadTexts("pl-PL");
  expect(
    [0, 1, 2, 5, 12, 22].map((count) => polish("suitcaseItems", { count })),
  ).toEqual([
    "Pusta",
    "1 rzecz",
    "2 rzeczy",
    "5 rzeczy",
    "12 rzeczy",
    "22 rzeczy",
  ]);
  const suitcases = (count: number) =>
    polish("transferFileSuitcases", { count });
  expect([1, 2, 5, 12, 22, 25].map(suitcases)).toEqual([
    "1 walizka",
    "2 walizki",
    "5 walizek",
    "12 walizek",
    "22 walizki",
    "25 walizek",
  ]);
  // "Many" in Spanish, where nobody wrote it.
  const spanish = await loadTexts("es");
  expect(spanish("transferFileSuitcases", { count: 1_000_000 })).toBe(
    "1000000 maletas",
  );
});

const formsOf = (text: object) => Object.values(text) as string[];
