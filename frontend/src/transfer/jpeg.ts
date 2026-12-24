/** The same checks as custom_components/suitcase_list/photos.py. */
export const MAX_PHOTO_BYTES = 900 * 1024;
const MAX_SIDE = 2048;

// The color profile and the encoding of the colors: anything else could tell where
// the photo was taken.
const ALLOWED: Record<number, string> = {
  0xe0: "JFIF\0",
  0xe2: "ICC_PROFILE\0",
  0xee: "Adobe",
};

/** The size of a JPEG that Home Assistant accepts, or null. */
export function jpegSize(
  data: Uint8Array,
): { width: number; height: number } | null {
  if (data.length > MAX_PHOTO_BYTES || data[0] !== 0xff || data[1] !== 0xd8)
    return null;
  const at = (index: number) => data[index] ?? 0;
  const word = (index: number) => at(index) * 256 + at(index + 1);
  let size: { width: number; height: number } | null = null;
  let hasPixels = false;
  let position = 2;
  while (position + 2 <= data.length) {
    if (at(position) !== 0xff) return null;
    const marker = at(position + 1);
    if (marker === 0xd9)
      return hasPixels && position + 2 === data.length ? size : null;
    const hasLength =
      marker >= 0xc0 && marker < 0xff && !(marker >= 0xd0 && marker <= 0xd8);
    let end = position + 2 + word(position + 2);
    if (!hasLength || end < position + 4) return null;
    if ((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe) {
      const signature = ALLOWED[marker];
      const start = position + 4;
      if (
        !signature ||
        ![...signature].every(
          (char, index) => at(start + index) === char.charCodeAt(0),
        )
      ) {
        return null;
      }
    } else if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marker)
    ) {
      size = { height: word(position + 5), width: word(position + 7) };
      if (
        !size.width ||
        !size.height ||
        Math.max(size.width, size.height) > MAX_SIDE
      ) {
        return null;
      }
    } else if (marker === 0xda) {
      hasPixels = true;
      // In the pixels, FF is followed by 00 or by a restart.
      while (
        end < data.length &&
        !(
          at(end) === 0xff &&
          at(end + 1) !== 0 &&
          !(at(end + 1) >= 0xd0 && at(end + 1) <= 0xd7)
        )
      ) {
        end++;
      }
    }
    position = end;
  }
  return null;
}
