import { TextError } from "./decode";

const SEPARATORS = [";", "\t", ","] as const;

/** The separator that cuts the most lines in the same number of columns. */
export function separatorOf(text: string): string | null {
  let best: string | null = null;
  let bestScore = 0;
  for (const separator of SEPARATORS) {
    let rows: string[][];
    try {
      rows = parseCsv(text, separator).slice(0, 50);
    } catch {
      continue;
    }
    const width = rows[0]?.length ?? 0;
    if (width < 2) continue;
    const score =
      rows.filter((row) => row.length === width).length / rows.length;
    if (score > bestScore) [best, bestScore] = [separator, score];
  }
  return best;
}

/** Rows of cells, without the empty rows. A cell between quotes can hold anything. */
export function parseCsv(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let isQuoted = false;
  const endRow = () => {
    row.push(cell);
    if (row.some((value) => value.trim())) rows.push(row);
    row = [];
    cell = "";
  };
  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i);
    if (isQuoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else isQuoted = false;
    } else if (char === '"' && !cell.trim()) {
      isQuoted = true;
      cell = "";
    } else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else cell += char;
  }
  if (isQuoted) throw new TextError("open_quote");
  endRow();
  return rows;
}
