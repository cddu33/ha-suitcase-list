import { describe, expect, test } from "vitest";
import { parseText, splitQuantity } from "../../src/transfer/parse";

const short = (text: string, isTable = false) =>
  parseText(text, isTable).entries.map((entry) =>
    entry.kind === "heading"
      ? `# ${entry.name}`
      : [
          entry.quantity,
          entry.name,
          entry.checked && "x",
          entry.person,
          entry.suitcase,
        ]
          .filter(Boolean)
          .join("|"),
  );

test.each([
  ["2 x pull", 2, "Pull"],
  ["2x pull", 2, "Pull"],
  ["2 × pull", 2, "Pull"],
  ["x2 pull", 2, "Pull"],
  ["chaussettes x5", 5, "Chaussettes"],
  ["chaussettes X 5", 5, "Chaussettes"],
  ["pantalon (2)", 2, "Pantalon"],
  ["pantalon (x2)", 2, "Pantalon"],
  ["pantalon : 2", 2, "Pantalon"],
  ["5 t-shirts", 5, "T-shirts"],
  ["3 paires de chaussettes", 3, "Chaussettes"],
  ["1 paire d'écouteurs", 1, "Écouteurs"],
  ["2 pairs of socks", 2, "Socks"],
  ["crème SPF 50", 1, "Crème SPF 50"],
  ["livre 1984", 1, "Livre 1984"],
  ["1984", 1, "1984"],
  ["500 ml d'eau", 1, "500 ml d'eau"],
  ["3 en 1", 1, "3 en 1"],
  ["2XL t-shirt", 1, "2XL t-shirt"],
  ["2 à 3 pulls", 1, "2 à 3 pulls"],
  ["4 livres", 4, "Livres"],
  ["2 montres", 2, "Montres"],
  ["0 pull", 1, "0 pull"],
  ["iPad", 1, "iPad"],
  ["e-book", 1, "e-book"],
])("%s", (text, quantity, name) => {
  expect(splitQuantity(text)).toEqual({ name, quantity });
});

describe("a text", () => {
  test("from Google Keep, with ticks", () => {
    expect(
      short("[ ] passeport\n[x] 2 chargeurs\n[X] doudou\n[] brosse"),
    ).toEqual(["1|Passeport", "2|Chargeurs|x", "1|Doudou|x", "1|Brosse"]);
    expect(short("☐ passeport\n☑ chargeur\n✅ doudou\n☑️ livre")).toEqual([
      "1|Passeport",
      "1|Chargeur|x",
      "1|Doudou|x",
      "1|Livre|x",
    ]);
  });

  test("with dashes, bullets, numbers and Markdown", () => {
    expect(
      short(
        "- [x] pull\r\n• short\n\n---\n1. 2 livres\n2) lampe\n* **gourde**",
      ),
    ).toEqual(["1|Pull|x", "1|Short", "2|Livres", "1|Lampe", "1|Gourde"]);
  });

  test("with titles", () => {
    expect(
      short("## Valise bleue\npull\nPour Léa :\nshort\nchapeau: 2"),
    ).toEqual([
      "# Valise bleue",
      "1|Pull",
      "# Pour Léa",
      "1|Short",
      "2|Chapeau",
    ]);
  });

  test("with commas stays a text", () => {
    expect(short("pull, short\ngants, bonnet")).toEqual([
      "1|Pull, short",
      "1|Gants, bonnet",
    ]);
  });

  test("keeps the number of the line, and the tags as text", () => {
    const { entries } = parseText("\n\n<img src=x onerror=alert(1)>");
    expect(entries).toMatchObject([
      { line: 3, name: "<img src=x onerror=alert(1)>" },
    ]);
  });

  test("without anything, or with too much", () => {
    expect(() => parseText(" \n---\n")).toThrow("empty");
    expect(() => parseText("Valise :")).toThrow("empty");
    expect(() => parseText("a\n".repeat(1001))).toThrow("too_many_lines");
  });

  test("is read quickly even if it is strange", () => {
    const start = performance.now();
    for (const piece of ["(", " x", " :", "1 ", "**", "[ ] ", "\u200b "]) {
      try {
        parseText(piece.repeat(100_000));
      } catch {
        // Empty.
      }
    }
    expect(performance.now() - start).toBeLessThan(3000);
  });
});

describe("a table", () => {
  test("with titles in any order", () => {
    const csv =
      'Valise;Qté;Nom;Pour qui;Coché;Prix\nBleue;2;"Pull; ""chaud""";Léa;oui;10\n;;Short;;;';
    expect(short(csv, true)).toEqual([
      '2|Pull; "chaud"|x|Léa|Bleue',
      "1|Short",
    ]);
    expect(parseText(csv, true).ignoredColumns).toBe(1);
  });

  test("in English, with commas or tabs", () => {
    expect(short("item,quantity,person\nSocks,3,Tom", true)).toEqual([
      "3|Socks|Tom",
    ]);
    expect(short("item\tquantity\nSocks\t3")).toEqual(["3|Socks"]);
  });

  test("without titles", () => {
    expect(short("2;pull\n1;short", true)).toEqual(["2|pull", "1|short"]);
    expect(short("pull\t2\nshort\t1")).toEqual(["2|pull", "1|short"]);
    expect(short("nom\n2 pulls\nshort", true)).toEqual(["2|Pulls", "1|Short"]);
  });

  test("with a wrong quantity asks for a correction", () => {
    const { entries } = parseText(
      "nom;quantité\npull;beaucoup\nshort;3,00",
      true,
    );
    expect(entries).toMatchObject([{ quantity: Number.NaN }, { quantity: 3 }]);
  });

  test("with a quote that never ends", () => {
    expect(() => parseText('nom;quantité\n"pull;2\nshort;1', true)).toThrow(
      "open_quote",
    );
  });
});
