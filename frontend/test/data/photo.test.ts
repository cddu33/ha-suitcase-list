import { expect, it, vi } from "vitest";
import {
  fit,
  fromBase64,
  MAX_BYTES,
  toBase64,
  withoutMetadata,
} from "../../src/data/photo";

const text = (value: string) => Array.from(value, (c) => c.charCodeAt(0));
const block = (marker: number, content: number[]) => [
  0xff,
  marker,
  (content.length + 2) >> 8,
  (content.length + 2) & 0xff,
  ...content,
];

const start = [0xff, 0xd8];
const jfif = block(0xe0, text("JFIF\0rest"));
const colors = block(0xe2, text("ICC_PROFILE\0rest"));
const size = block(0xc0, [8, 0, 1, 0, 1]);
// FF 00 and FF D0 belong to the pixels.
const pixels = [...block(0xda, [1]), 5, 0xff, 0, 7, 0xff, 0xd0, 9];
const end = [0xff, 0xd9];

it("removes what could tell where a photo was taken", () => {
  const jpeg = [
    ...start,
    ...jfif,
    ...block(0xe1, text("Exif\0\0GPS")),
    ...colors,
    ...block(0xe2, text("MPF\0other")),
    ...block(0xed, text("Photoshop")),
    ...block(0xfe, text("comment")),
    ...size,
    ...pixels,
    ...end,
    ...text("a second image"),
  ];
  expect([...withoutMetadata(new Uint8Array(jpeg))]).toEqual([
    ...start,
    ...jfif,
    ...colors,
    ...size,
    ...pixels,
    ...end,
  ]);
});

it("refuses what is not a whole JPEG", () => {
  for (const wrong of [text("PNG"), start, [...start, ...size, ...pixels]]) {
    expect(() => withoutMetadata(new Uint8Array(wrong))).toThrow("invalid");
  }
});

/** A photo of this many bytes. */
function jpegOf(length: number): Uint8Array {
  const jpeg = new Uint8Array(length);
  jpeg.set([...start, ...size, ...block(0xda, [1])]);
  jpeg.set(end, length - 2);
  return jpeg;
}

it("lowers the quality, then the size", async () => {
  const encode = vi.fn((width: number, height: number, quality: number) =>
    Promise.resolve(jpegOf(Math.round(width * height * quality))),
  );
  const jpeg = await fit(4000, 3000, encode);
  expect(jpeg.length).toBeLessThanOrEqual(MAX_BYTES);
  expect(encode.mock.calls.slice(0, 3)).toEqual([
    [2048, 1536, 0.85],
    [2048, 1536, 0.75],
    [2048, 1536, 0.65],
  ]);
  const [width, height] = encode.mock.lastCall!;
  expect(width / height).toBeCloseTo(4 / 3, 2);
  // Never larger than it was.
  await fit(100, 50, encode);
  expect(encode).toHaveBeenLastCalledWith(100, 50, 0.85);
  await expect(
    fit(4000, 3000, () => Promise.resolve(jpegOf(MAX_BYTES + 1))),
  ).rejects.toThrow("invalid");
});

it("keeps every byte in the messages", () => {
  const bytes = Uint8Array.from({ length: 100_000 }, (_, i) => i % 256);
  expect(fromBase64(toBase64(bytes))).toEqual(bytes);
});
