/** Why a text or a file cannot be read. The screens have a sentence for each. */
export type TextIssue =
  "too_large" | "too_many_lines" | "unreadable" | "open_quote" | "empty";

export class TextError extends Error {
  constructor(readonly issue: TextIssue) {
    super(issue);
  }
}

export const MAX_TEXT_BYTES = 1024 * 1024;

/** What no text contains, but any other kind of file does. */
// eslint-disable-next-line no-control-regex
const BINARY = /[\u0000-\u0008\u000e-\u001a]/;

/** Reads a text file saved by any usual program: UTF-8, UTF-16 or Windows-1252. */
export function decodeText(bytes: Uint8Array): string {
  if (bytes.length > MAX_TEXT_BYTES) throw new TextError("too_large");
  const text = decode(bytes);
  if (BINARY.test(text)) throw new TextError("unreadable");
  return text;
}

function decode(bytes: Uint8Array): string {
  // Each decoder removes its own byte order mark.
  const utf16 = utf16Label(bytes);
  if (utf16) return new TextDecoder(utf16).decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function utf16Label(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return "utf-16le";
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return "utf-16be";
  if (bytes.length < 4 || bytes.length % 2) return null;
  // Without the mark: in our languages, almost every second byte is zero.
  const sample = bytes.subarray(0, 2000);
  const zeros = [0, 0] as [number, number];
  sample.forEach((byte, index) => {
    if (byte === 0) zeros[(index % 2) as 0 | 1]++;
  });
  const enough = sample.length * 0.3;
  if (zeros[1] > enough && zeros[0] === 0) return "utf-16le";
  if (zeros[0] > enough && zeros[1] === 0) return "utf-16be";
  return null;
}
