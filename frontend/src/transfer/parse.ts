import { parseCsv, separatorOf } from "./csv";
import { TextError } from "./decode";
import { clean, plain } from "./names";

export const MAX_LINES = 1000;
export const MAX_QUANTITY = 999;

export interface ParsedItem {
  kind: "item";
  /** Line in the text, from 1. */
  line: number;
  name: string;
  /** Not checked here: a table can hold anything. */
  quantity: number;
  /** The box was ticked. */
  checked: boolean;
  /** From the columns of a table; null: none. */
  person: string | null;
  suitcase: string | null;
}

/** A line such as "Blue suitcase:", about the ones under it. */
export interface ParsedHeading {
  kind: "heading";
  line: number;
  name: string;
}

export interface ParsedText {
  entries: (ParsedItem | ParsedHeading)[];
  /** Columns that mean nothing to us. */
  ignoredColumns: number;
}

/** Reads a list typed or copied by somebody. Throws a TextError. */
export function parseText(text: string, isTable = false): ParsedText {
  const parsed = parseTable(text, isTable) ?? {
    entries: parseLines(text),
    ignoredColumns: 0,
  };
  if (!parsed.entries.some((entry) => entry.kind === "item"))
    throw new TextError("empty");
  if (parsed.entries.length > MAX_LINES) throw new TextError("too_many_lines");
  return parsed;
}

// Lines of text

const BULLET = /^[-–—*•·▪▫◦‣►➤+>]\s+/u;
const BOX = /^(?:\[(?<mark>[ xX✓✔]?)\]|(?<sign>[☐☑☒✅✓✔❑❏◻⬜□■▢]))\uFE0F?\s*/u;
const TICKED = /[xX✓✔☑☒✅■]/u;
const NUMBERING = /^\d{1,3}[.)]\s+/;

function parseLines(text: string): ParsedText["entries"] {
  const entries: ParsedText["entries"] = [];
  text.split(/\r\n|[\n\r\u2028\u2029\u0085]/).forEach((raw, index) => {
    const line = index + 1;
    let rest = clean(raw);
    const title = /^#{1,6}\s+(.+)$/.exec(rest)?.[1];
    rest = (title ?? rest).replace(BULLET, "");
    const box = BOX.exec(rest);
    if (box) rest = rest.slice(box[0].length);
    else rest = rest.replace(NUMBERING, "");
    // Bold text, as some notes copy it.
    rest = rest.replace(/^(\*\*|__)(.+)\1(\s*:)?$/, "$2$3");
    // A line of dashes separates, it is not an item.
    if (!/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(rest)) return;
    const heading = title
      ? rest.replace(/\s*:$/, "")
      : /^(.*\S)\s*:$/.exec(rest)?.[1];
    if (heading) {
      entries.push({ kind: "heading", line, name: heading });
      return;
    }
    const checked = TICKED.test(
      box?.groups?.["mark"] ?? box?.groups?.["sign"] ?? "",
    );
    entries.push({
      kind: "item",
      line,
      ...splitQuantity(rest),
      checked,
      person: null,
      suitcase: null,
    });
  });
  return entries;
}

const NUMBER = String.raw`(?<count>\d{1,3})`;
// What follows a number that belongs to the name: "500 ml d'eau", "3 en 1".
const NOT_COUNTED =
  /^(?:(?:[mcdk]?l|[mk]?g|[mck]?m|mah|[kmgt][bo]|go|mo|to|w|v|h|min|mn|ans?|mois|years?|months?|heures?|hours?|jours?|days?|litres?|liters?|en|in|er|e|ème|eme|st|nd|rd|th|et|and|à|a|ou|or)(?![\p{L}\p{N}])|[%°€$£/.,:'’+-])/iu;
const PAIR = /^(?:paires?|pairs?)\s+(?:de\s+|d['’]\s*|of\s+)(.+)$/iu;

// "2 pulls"
const BARE_NUMBER = new RegExp(`^${NUMBER}\\s+(?<name>.+)$`, "u");

const QUANTITIES: RegExp[] = [
  // "2 x pull", "2x pull", "2× pull"
  new RegExp(`^${NUMBER}\\s*[x×*]\\s+(?<name>.+)$`, "iu"),
  // "x2 pull"
  new RegExp(`^[x×]\\s?${NUMBER}\\s+(?<name>.+)$`, "iu"),
  // "pull x2", "pull × 2"
  new RegExp(`^(?<name>.*\\S)\\s+[x×*]\\s?${NUMBER}$`, "iu"),
  // "pull (2)", "pull (x2)"
  new RegExp(
    `^(?<name>.*\\S)\\s*[([]\\s*[x×]?\\s?${NUMBER}\\s*[x×]?\\s*[)\\]]$`,
    "iu",
  ),
  // "pull : 2", "pull = 2"
  new RegExp(`^(?<name>.*[^\\s\\d])\\s*[:=]\\s*${NUMBER}$`, "u"),
  BARE_NUMBER,
];

/** Takes the quantity out of a name. A number that belongs to it stays there. */
export function splitQuantity(text: string): {
  name: string;
  quantity: number;
} {
  for (const pattern of QUANTITIES) {
    const { name, count } = pattern.exec(text)?.groups ?? {};
    if (!name || !Number(count)) continue;
    if (pattern === BARE_NUMBER && NOT_COUNTED.test(name)) continue;
    return { name: withoutPair(name), quantity: Number(count) };
  }
  return { name: capitalized(text), quantity: 1 };
}

/** "3 pairs of socks" are three times socks. */
const withoutPair = (name: string): string =>
  capitalized(PAIR.exec(name)?.[1] ?? name);

const capitalized = (name: string): string => {
  const [first = ""] = name;
  // "iPad" and "e-book" are written as such.
  return /^(?![ei]-)\p{Ll}(?!\p{Lu})/u.test(name)
    ? first.toUpperCase() + name.slice(first.length)
    : name;
};

// Tables

type Column = "name" | "quantity" | "person" | "suitcase" | "checked";

const COLUMNS: Record<Column, string[]> = {
  name: "nom objet objets article articles affaire affaires libelle designation name item items article thing".split(
    " ",
  ),
  quantity:
    "quantite quantites qte nombre nb quantity qty count number amount".split(
      " ",
    ),
  person: [
    ..."personne personnes proprietaire qui person people owner who".split(" "),
    ..."pour qui|a qui|pour|for|for whom".split("|"),
  ],
  suitcase: "valise valises bagage sac suitcase suitcases bag luggage".split(
    " ",
  ),
  checked: "coche fait range emballe prepare checked done packed".split(" "),
};

const YES = new Set("x oui o yes y vrai true 1 ok fait done".split(" "));

function columnOf(title: string): Column | null {
  const key = plain(title);
  for (const [column, titles] of Object.entries(COLUMNS) as [
    Column,
    string[],
  ][]) {
    if (titles.includes(key)) return column;
  }
  return null;
}

/** Null if the text is not a table. */
function parseTable(text: string, isTable: boolean): ParsedText | null {
  const separator = separatorOf(text);
  if (!separator) {
    if (!isTable) return null;
    // A single column. An open quote is reported, rather than read wrongly.
    const rows = parseCsv(text, ";");
    return rows.length
      ? fromRows(rows, columnOf(rows[0]?.[0] ?? "") === "name")
      : null;
  }
  const rows = parseCsv(text, separator);
  const titles = (rows[0] ?? []).map(columnOf);
  const hasHeader = titles.includes("name") && new Set(titles).size > 1;
  // In a pasted text, commas are only commas; tabs come from a spreadsheet.
  if (!isTable && !hasHeader && separator !== "\t") return null;
  return fromRows(rows, hasHeader || (isTable && titles[0] === "name"));
}

function fromRows(rows: string[][], hasHeader: boolean): ParsedText {
  const width = Math.max(...rows.map((row) => row.length));
  const columns: (Column | null)[] = Array.from({ length: width }, () => null);
  if (hasHeader) {
    rows[0]?.forEach((title, index) => {
      const column = columnOf(title);
      // The first one, if two have the same title.
      if (column && !columns.includes(column)) columns[index] = column;
    });
  } else guessColumns(rows, columns);
  const entries: ParsedItem[] = [];
  rows.forEach((row, index) => {
    if (hasHeader && index === 0) return;
    const cell = (column: Column) => clean(row[columns.indexOf(column)] ?? "");
    const typed = cell("quantity");
    // A quantity in the name counts if the table has no column for it.
    const { name, quantity } = columns.includes("quantity")
      ? { name: cell("name"), quantity: typed ? numberOf(typed) : 1 }
      : splitQuantity(cell("name"));
    if (!name) return;
    entries.push({
      kind: "item",
      line: index + 1,
      name,
      quantity,
      checked:
        YES.has(plain(cell("checked"))) || /[✓✔☑✅]/u.test(cell("checked")),
      person: cell("person") || null,
      suitcase: cell("suitcase") || null,
    });
  });
  const used = rows.some((row) => row.length > 1) ? columns : ["name"];
  return { entries, ignoredColumns: used.filter((column) => !column).length };
}

/** Without titles, only the name and the quantity can be recognized. */
function guessColumns(rows: string[][], columns: (Column | null)[]): void {
  const share = (index: number, test: RegExp) =>
    rows.filter((row) => test.test(row[index]?.trim() ?? "")).length /
    rows.length;
  const name = columns.findIndex((_, index) => share(index, /\p{L}/u) > 0.5);
  columns[Math.max(name, 0)] = "name";
  const quantity = columns.findIndex(
    (c, index) => !c && share(index, /^\d{1,3}$/) > 0.5,
  );
  if (quantity >= 0) columns[quantity] = "quantity";
}

/** NaN if it is not a whole number: the line then asks for a correction. */
function numberOf(text: string): number {
  return /^\d{1,9}(?:[.,]0+)?$/.test(text)
    ? Number.parseInt(text, 10)
    : Number.NaN;
}
