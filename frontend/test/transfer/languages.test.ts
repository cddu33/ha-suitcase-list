import { describe, expect, test } from "vitest";
import { createDraft, type HeadingDraft } from "../../src/transfer/draft";
import { parseText, splitQuantity } from "../../src/transfer/parse";
import { texts as lists } from "../../src/ui/lists/texts";
import { plural } from "../../src/ui/transfer/kit";
import { texts as transfer } from "../../src/ui/transfer/texts";
import { Replica } from "../../src/data/replica";
import { buildSnapshot } from "../../src/data/snapshot";
import type { Snapshot } from "../../src/data/types";

/** A list without anything. */
const EMPTY = buildSnapshot(new Replica(), () => 0);

type Dictionary = Record<string, string>;
const LANGUAGES = ["fr", "en", "de", "es", "it", "nl", "pl", "pt"] as const;

const placeholders = (text = "") => (text.match(/\{\w*\}/g) ?? []).sort();
const formOf = (category: string) =>
  category.charAt(0).toUpperCase() + category.slice(1);

describe.each([
  ["lists", lists],
  ["transfer", transfer],
])("the texts of %s", (_, texts) => {
  const all = texts as Record<string, Dictionary>;
  const english = all["en"]!;
  const counted = Object.keys(english)
    .filter((key) => key.endsWith("One"))
    .map((key) => key.slice(0, -3))
    .filter((key) => `${key}Other` in english);

  test("exist in every language", () => {
    expect(Object.keys(all).sort()).toEqual([...LANGUAGES].sort());
  });

  test.each(LANGUAGES)(
    "have the same keys and placeholders: %s",
    (language) => {
      const own = all[language]!;
      const extra = counted.flatMap((key) => [`${key}Few`, `${key}Many`]);
      const keys = Object.keys(own).filter((key) => !extra.includes(key));
      expect(keys).toEqual(Object.keys(english));
      for (const [key, text] of Object.entries(own)) {
        const model =
          english[key] ?? english[key.replace(/(Few|Many)$/, "Other")];
        expect(text.trim(), key).toBe(text);
        expect(text, key).not.toBe("");
        expect(placeholders(text), key).toEqual(placeholders(model));
      }
    },
  );

  test.each(LANGUAGES)(
    "have the forms of the numbers up to 999: %s",
    (language) => {
      const rules = new Intl.PluralRules(language);
      const used = new Set(
        Array.from({ length: 1000 }, (__, count) =>
          formOf(rules.select(count)),
        ),
      );
      for (const key of counted) {
        for (const form of used)
          expect(all[language]).toHaveProperty(key + form);
      }
    },
  );
});

test("the form follows the rules of the language, or is Other", () => {
  const translate =
    (language: string) =>
    (key: string, args = {}) =>
      (
        (transfer as Record<string, Dictionary>)[language]?.[key] ?? key
      ).replace(/\{(\w+)\}/g, (_, name: string) =>
        String((args as Record<string, unknown>)[name]),
      );
  const suitcases = (language: string, count: number) =>
    plural(translate(language), language, "transferFileSuitcases", count);
  expect([1, 2, 5, 12, 22, 25].map((count) => suitcases("pl", count))).toEqual([
    "1 walizka",
    "2 walizki",
    "5 walizek",
    "12 walizek",
    "22 walizki",
    "25 walizek",
  ]);
  // "Many" in Spanish, where nobody wrote it.
  expect(suitcases("es", 1_000_000)).toBe("1000000 maletas");
});

describe("a pasted list", () => {
  test.each(LANGUAGES)("reads the example of the screen: %s", (language) => {
    const parsed = parseText(transfer[language].transferTextExample);
    const draft = createDraft(parsed, EMPTY);
    expect(draft).toMatchObject([
      { kind: "heading", meaning: "suitcase" },
      { quantity: 5, packed: false },
      { quantity: 3, packed: false },
      { quantity: 1, packed: false },
      { quantity: 1, packed: true },
    ]);
  });

  test.each([
    ["3 Paar Socken", 3, "Socken"],
    ["2 pares de calcetines", 2, "Calcetines"],
    ["1 par de sapatos", 1, "Sapatos"],
    ["2 paia di scarpe", 2, "Scarpe"],
    ["1 paio di guanti", 1, "Guanti"],
    ["3 paar sokken", 3, "Sokken"],
    ["2 pary skarpet", 2, "Skarpet"],
    ["5 par skarpet", 5, "Skarpet"],
    ["1 para butów", 1, "Butów"],
    ["2 x Hose", 2, "Hose"],
    ["2 para la playa", 2, "Para la playa"],
    ["3 em 1", 1, "3 em 1"],
    ["2 oder 3 Pullover", 1, "2 oder 3 Pullover"],
    ["6 miesięcy", 1, "6 miesięcy"],
    ["2 Taschenlampen", 2, "Taschenlampen"],
    ["2 orologi", 2, "Orologi"],
    ["2 parasole", 2, "Parasole"],
  ])("%s", (text, quantity, name) => {
    expect(splitQuantity(text)).toEqual({ name, quantity });
  });

  const headingOf = (title: string, snapshot: Snapshot = EMPTY) =>
    createDraft(parseText(`${title}:\nx`), snapshot)[0] as HeadingDraft;

  test.each([
    "Pour Nina",
    "For Nina",
    "Für Nina",
    "Para Nina",
    "Per Nina",
    "Voor Nina",
    "Sachen von Nina",
    "Coisas da Nina",
  ])("%s is about a person", (title) => {
    expect(headingOf(title)).toMatchObject({
      meaning: "person",
      target: { id: null, name: "Nina" },
    });
  });

  test("the end of a Polish name changes", () => {
    const persons = [
      { id: "nina", name: "Nina", colorKey: null },
      { id: "tom", name: "Tom", colorKey: null },
    ];
    const list = { ...EMPTY, persons };
    expect(headingOf("Dla Niny", list).target.id).toBe("nina");
    expect(headingOf("Dla Toma", list).target.id).toBe("tom");
    expect(headingOf("Dla Leny", list)).toMatchObject({
      meaning: "person",
      target: { id: null, name: "Leny" },
    });
  });

  test.each([
    "Pour la plage",
    "For the beach",
    "Formal wear",
    "Pourboires",
    "Für den Strand",
    "Para la playa",
    "Per il mare",
    "Voor het strand",
    "Im Kofferraum",
    "Perfumes",
  ])("%s is only a title", (title) => {
    expect(headingOf(title).meaning).toBe("title");
  });

  test.each([
    "Roter Reisekoffer",
    "Mochila de Tom",
    "Zaino",
    "Rode koffer",
    "Czerwona walizka",
    "Mala vermelha",
  ])("%s is a suitcase", (title) => {
    expect(headingOf(title).meaning).toBe("suitcase");
  });
});

test.each([
  ["fr", "Nom;Nombre;Personne;Valise;Coché", "oui"],
  ["en", "Name;Quantity;Person;Suitcase;Checked", "yes"],
  ["de", "Name;Menge;Für wen?;Koffer;Abgehakt", "WAHR"],
  ["es", "Nombre;Cantidad;¿Para quién?;Maleta;Marcado", "sí"],
  ["it", "Nome;Quantità;Per chi?;Valigia;Spuntato", "VERO"],
  ["nl", "Naam;Aantal;Voor wie?;Koffer;Aangevinkt", "ja"],
  ["pl", "Nazwa;Ilość;Właściciel;Walizka;Zaznaczone", "tak"],
  ["pt", "Nome;Quantidade;Para quem?;Mala;Marcado", "sim"],
])("the titles of a table in %s", (_, titles, yes) => {
  const { entries, ignoredColumns } = parseText(
    `${titles}\nabc;2;Léa;Rouge;${yes}`,
    true,
  );
  expect(ignoredColumns).toBe(0);
  expect(entries).toMatchObject([
    {
      name: "abc",
      quantity: 2,
      person: "Léa",
      suitcase: "Rouge",
      checked: true,
    },
  ]);
});
