import { describe, expect, it } from "vitest";
import { translator } from "../../src/ui/i18n";
import { de } from "../../src/ui/i18n/de";
import { en } from "../../src/ui/i18n/en";
import { es } from "../../src/ui/i18n/es";
import { fr } from "../../src/ui/i18n/fr";
import { it as italian } from "../../src/ui/i18n/it";
import { nl } from "../../src/ui/i18n/nl";
import { pl } from "../../src/ui/i18n/pl";
import { pt } from "../../src/ui/i18n/pt";
import { texts as lists } from "../../src/ui/lists/texts";
import { texts as transfer } from "../../src/ui/transfer/texts";
import { texts as trunk } from "../../src/ui/trunk/texts";

const languages = { de, en, es, fr, it: italian, nl, pl, pt };
const holes = (text: unknown) =>
  [...new Set(JSON.stringify(text).match(/\{\w+\}/g))].sort();

describe("the texts", () => {
  it.each(Object.keys(languages))(
    "have the same values to fill in %s",
    (code) => {
      const texts = languages[code as keyof typeof languages];
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(holes(texts[key]), key).toEqual(holes(en[key]));
      }
    },
  );

  it("use a key only once in the whole page", () => {
    const keys = [en, lists.en, transfer.en, trunk.en].flatMap(Object.keys);
    expect(keys.filter((key, index) => keys.indexOf(key) !== index)).toEqual(
      [],
    );
  });

  it("follow the plural of the language", () => {
    const t = translator("pl-PL");
    expect(
      [0, 1, 2, 5, 22].map((count) => t("suitcaseItems", { count })),
    ).toEqual(["Pusta", "1 rzecz", "2 rzeczy", "5 rzeczy", "22 rzeczy"]);
    expect(t("reminderDays", { count: 1 })).toBe("1 dzień przed wyjazdem");
  });

  it("are in English for a language that is not there", () => {
    expect(translator("sv")("cancel")).toBe("Cancel");
  });
});
