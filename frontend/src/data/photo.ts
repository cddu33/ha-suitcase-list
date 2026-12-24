// Makes any image acceptable for the server: a JPEG that says nothing about where
// it was taken.
import { ListError } from "./types";

export const MAX_SIDE = 2048;
export const MAX_BYTES = 900 * 1024;

const QUALITIES = [0.85, 0.75, 0.65];
/** Never reached by a real photo: only stops a wrong encoder. */
const MIN_SIDE = 256;

type Encode = (
  width: number,
  height: number,
  quality: number,
) => Promise<Uint8Array>;

export async function reducePhoto(image: Blob): Promise<Uint8Array> {
  const source = await decode(image);
  const canvas = document.createElement("canvas");
  try {
    return await fit(source.width, source.height, async (w, h, quality) => {
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext("2d");
      if (!context) throw new ListError("unknown");
      // A JPEG has no transparency: it would become black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, w, h);
      context.imageSmoothingQuality = "high";
      context.drawImage(source.image, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", quality);
      });
      if (!blob) throw new ListError("invalid");
      return new Uint8Array(await blob.arrayBuffer());
    });
  } finally {
    source.close();
    // Safari keeps the memory of a canvas for a long time.
    canvas.width = canvas.height = 0;
  }
}

interface Source {
  image: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

/** With an element: it applies the orientation of the photo in every browser. */
async function decode(blob: Blob): Promise<Source> {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new ListError("invalid");
  }
  const { naturalWidth: width, naturalHeight: height } = image;
  if (width === 0 || height === 0) {
    URL.revokeObjectURL(url);
    throw new ListError("invalid");
  }
  return { image, width, height, close: () => URL.revokeObjectURL(url) };
}

/** Lowers the quality first, then the size, until the photo is light enough. */
export async function fit(
  width: number,
  height: number,
  encode: Encode,
): Promise<Uint8Array> {
  const longSide = Math.max(width, height);
  let side = Math.min(MAX_SIDE, longSide);
  let step = 0;
  while (side >= Math.min(MIN_SIDE, longSide)) {
    const scaled = (length: number) =>
      Math.max(1, Math.round((length * side) / longSide));
    const quality = QUALITIES[Math.min(step, QUALITIES.length - 1)]!;
    const jpeg = withoutMetadata(
      await encode(scaled(width), scaled(height), quality),
    );
    if (jpeg.length <= MAX_BYTES) return jpeg;
    step++;
    if (step >= QUALITIES.length) {
      // The weight follows the surface.
      const ratio = Math.min(0.9, Math.sqrt(MAX_BYTES / jpeg.length));
      side = Math.floor(side * ratio);
    }
  }
  throw new ListError("invalid");
}

/** The only blocks APP0 to APP15 that the server accepts. */
const ALLOWED: Partial<Record<number, string>> = {
  0xe0: "JFIF\0",
  0xe2: "ICC_PROFILE\0",
  0xee: "Adobe",
};

/**
 * Some browsers add an EXIF block to the image of a canvas, and the server refuses
 * the whole photo for it.
 */
export function withoutMetadata(jpeg: Uint8Array): Uint8Array {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new ListError("invalid");
  const kept = [jpeg.subarray(0, 2)];
  let position = 2;
  while (position + 4 <= jpeg.length && jpeg[position] === 0xff) {
    const marker = jpeg[position + 1]!;
    if (marker === 0xff) {
      // Only fills a gap, and the server does not expect it.
      position++;
      continue;
    }
    let end = position + 2 + ((jpeg[position + 2]! << 8) | jpeg[position + 3]!);
    if (marker === 0xda) end = endOfPixels(jpeg, end);
    const isApp = marker >= 0xe0 && marker <= 0xef;
    if (
      marker !== 0xfe &&
      (!isApp || startsWith(jpeg, position + 4, ALLOWED[marker]))
    ) {
      kept.push(jpeg.subarray(position, end));
    }
    position = end;
    if (jpeg[position] === 0xff && jpeg[position + 1] === 0xd9) {
      // Nothing after the end: phones put a second image there.
      kept.push(jpeg.subarray(position, position + 2));
      return join(kept);
    }
  }
  throw new ListError("invalid");
}

/** 00 and the restart markers belong to the pixels. */
function endOfPixels(jpeg: Uint8Array, start: number): number {
  let position = jpeg.indexOf(0xff, start);
  while (position >= 0 && position + 1 < jpeg.length) {
    const next = jpeg[position + 1]!;
    if (next !== 0 && (next < 0xd0 || next > 0xd7)) return position;
    position = jpeg.indexOf(0xff, position + 2);
  }
  return jpeg.length;
}

function startsWith(bytes: Uint8Array, at: number, text?: string): boolean {
  return (
    text !== undefined &&
    Array.from(text).every((char, i) => bytes[at + i] === char.charCodeAt(0))
  );
}

function join(parts: Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let position = 0;
  for (const part of parts) {
    all.set(part, position);
    position += part.length;
  }
  return all;
}

// The messages of Home Assistant are texts.

export function toBase64(bytes: Uint8Array): string {
  let text = "";
  // All at once would be too many arguments.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(text);
}

export function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0));
}
