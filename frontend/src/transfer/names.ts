/** Same name for a person who reads it: without accents, capitals, nor plural. */
export function sameKey(name: string): string {
  return plain(name)
    .split(" ")
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, "") : word))
    .join(" ");
}

/** Lower case, without accents nor signs. */
export function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** One line, without useless spaces nor invisible characters. */
export function clean(text: string): string {
  return text
    .replace(/[\p{Cc}\s]+/gu, " ")
    .replace(/[\u200b\u2060\ufeff]/g, "")
    .trim();
}

/** Characters as Home Assistant counts them. */
export const lengthOf = (text: string): number => [...text].length;
