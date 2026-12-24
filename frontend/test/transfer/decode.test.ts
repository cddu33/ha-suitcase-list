import { expect, test } from "vitest";
import { decodeText, MAX_TEXT_BYTES } from "../../src/transfer/decode";

const bytes = (...values: number[]) => new Uint8Array(values);
const utf16 = (text: string, big = false) =>
  Uint8Array.from(
    [...text].flatMap((char) => {
      const code = char.charCodeAt(0);
      return big ? [code >> 8, code & 255] : [code & 255, code >> 8];
    }),
  );

test("reads the usual encodings", () => {
  const text = "Été;2\nPull;1";
  const utf8 = new TextEncoder().encode(text);
  expect(decodeText(utf8)).toBe(text);
  expect(decodeText(Uint8Array.from([0xef, 0xbb, 0xbf, ...utf8]))).toBe(text);
  expect(decodeText(Uint8Array.from([0xff, 0xfe, ...utf16(text)]))).toBe(text);
  expect(decodeText(Uint8Array.from([0xfe, 0xff, ...utf16(text, true)]))).toBe(
    text,
  );
  expect(decodeText(utf16(text))).toBe(text);
  expect(decodeText(utf16(text, true))).toBe(text);
  // Windows-1252: é, €, œ
  expect(decodeText(bytes(0xe9, 0x74, 0xe9, 0x20, 0x80, 0x9c))).toBe("été €œ");
});

test("refuses what is not text, or too much of it", () => {
  expect(() => decodeText(bytes(0x50, 0x4b, 3, 4, 0, 0, 8, 0, 1))).toThrow(
    "unreadable",
  );
  expect(() => decodeText(new Uint8Array(MAX_TEXT_BYTES + 1))).toThrow(
    "too_large",
  );
});
