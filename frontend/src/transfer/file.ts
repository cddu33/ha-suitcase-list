import type { Place } from "../data/types";
import { jpegSize, MAX_PHOTO_BYTES } from "./jpeg";
import type { ImportedRow } from "./needs";
import {
  areValid,
  isLocalTime,
  isPlace,
  type Collection,
  type Fields,
} from "./schema";

/** Of `export.py`. */
const FORMAT = "valise-tracker-export";
const VERSION = 1;

/** Three photos in base64, and far more rows than any family has. */
export const MAX_FILE_BYTES = 16 * 1024 * 1024;
const MAX_ROWS = 20_000;

export type FileIssue =
  "not_an_export" | "too_recent" | "too_large" | "damaged";

export class FileError extends Error {
  constructor(readonly issue: FileIssue) {
    super(issue);
  }
}

export interface ExportedFile {
  /** Milliseconds: the version of every row, since the file has a single date. */
  exportedAt: number;
  /** Each kind after the ones it refers to. */
  rows: ImportedRow[];
  photos: { place: Place; image: Blob }[];
  /** Photos that cannot be used: the lists still can. */
  unusablePhotos: number;
  counts: {
    suitcases: number;
    items: number;
    persons: number;
    reminders: number;
  };
  departure: string | null;
  /** Reminders that only concerned one person: here, everybody would see them. */
  personalReminders: number;
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Reads a file made by "Export all data". One wrong row refuses it all. */
export async function readExport(bytes: Uint8Array): Promise<ExportedFile> {
  if (bytes.length > MAX_FILE_BYTES) throw new FileError("too_large");
  let file: unknown;
  try {
    file = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new FileError("not_an_export");
  }
  if (!isObject(file) || file["format"] !== FORMAT)
    throw new FileError("not_an_export");
  const version = file["version"];
  if (!Number.isInteger(version)) throw new FileError("damaged");
  if ((version as number) > VERSION) throw new FileError("too_recent");
  if (version !== VERSION) throw new FileError("damaged");
  const exportedAt =
    typeof file["exportedAt"] === "string"
      ? Date.parse(file["exportedAt"])
      : Number.NaN;
  if (!(exportedAt > 0)) throw new FileError("damaged");

  const read = (key: string): Json[] => {
    const rows = file[key];
    if (!Array.isArray(rows) || !rows.every(isObject))
      throw new FileError("damaged");
    return rows;
  };
  const rows: ImportedRow[] = [];
  const known = new Set<string>();
  const add = (collection: Collection, id: unknown, fields: Fields) => {
    const key = `${collection} ${String(id)}`;
    if (
      typeof id !== "string" ||
      known.has(key) ||
      !areValid(collection, id, fields)
    ) {
      throw new FileError("damaged");
    }
    known.add(key);
    rows.push({ collection, id, fields });
    if (rows.length > MAX_ROWS) throw new FileError("too_large");
  };

  for (const { id, name, color } of read("persons")) {
    add("persons", id, { name, colorKey: color });
  }
  const suitcases = read("suitcases");
  for (const { id, name, location } of suitcases)
    add("suitcases", id, { name, location });
  // A row that names a missing one is left out by `planImport`.
  const items = read("items");
  // An item that goes in no suitcase has one of its own, with its identifier.
  const loose = items.filter((item) => item["isLoose"] === true);
  for (const { id, name } of loose)
    add("suitcases", id, { name, location: null });
  for (const item of items) {
    if (typeof item["isLoose"] !== "boolean") throw new FileError("damaged");
    add("items", item["id"], {
      name: item["name"],
      nameIsCustom: item["nameIsCustom"],
      ownerId: item["ownerId"],
      catalogKey: item["catalogKey"],
      categoryKey: item["category"],
      plannedQuantity: item["plannedQuantity"],
      plannedSuitcaseId: item["plannedSuitcaseId"],
    });
  }
  for (const { itemId, suitcaseId, quantity } of read("packed")) {
    add("itemSuitcases", `${String(itemId)}_${String(suitcaseId)}`, {
      quantity,
    });
  }
  for (const { id, loadedQuantity } of loose) {
    if (loadedQuantity === 0) continue;
    add("itemSuitcases", `${String(id)}_${String(id)}`, {
      quantity: loadedQuantity,
    });
  }
  for (const { suitcaseId, itemId, number, x, y, place } of read(
    "placements",
  )) {
    const id = suitcaseId ?? itemId;
    add("trunkPlacements", id, { number, x, y, place });
  }
  const departure = file["departure"] ?? null;
  if (departure !== null) {
    if (!isLocalTime(departure)) throw new FileError("damaged");
    add("departures", "departure", { leavesAt: departure });
  }
  const reminders = read("reminders");
  const shared = reminders.filter(
    (reminder) => reminder["isPersonal"] !== true,
  );
  for (const {
    id,
    label,
    scheduledAt,
    minutesBeforeDeparture,
    isDone,
    itemIds,
  } of shared) {
    add("reminders", id, {
      label,
      scheduledAt,
      minutesBeforeDeparture,
      isDone,
    });
    if (!Array.isArray(itemIds)) throw new FileError("damaged");
    for (const itemId of itemIds as unknown[]) {
      add("reminderItems", `${String(id)}_${String(itemId)}`, {});
    }
  }

  const photos: ExportedFile["photos"] = [];
  const stored = file["photos"] === undefined ? [] : read("photos");
  for (const photo of stored) {
    if (!isPlace(photo["place"])) throw new FileError("damaged");
    const place = photo["place"] as Place;
    if (photos.some((other) => other.place === place))
      throw new FileError("damaged");
    const image = await imageOf(photo);
    if (image) photos.push({ place, image });
  }
  return {
    exportedAt,
    rows,
    photos,
    unusablePhotos: stored.length - photos.length,
    counts: {
      suitcases: suitcases.length,
      items: items.length,
      persons: read("persons").length,
      reminders: shared.length,
    },
    departure: departure as string | null,
    personalReminders: reminders.length - shared.length,
  };
}

async function imageOf(photo: Json): Promise<Blob | null> {
  const { data, sha256 } = photo;
  if (typeof data !== "string" || data.length > (MAX_PHOTO_BYTES * 4) / 3 + 4)
    return null;
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
  const size = jpegSize(bytes);
  if (!size || size.width !== photo["width"] || size.height !== photo["height"])
    return null;
  // Missing on a page that is not served over HTTPS: the image itself was checked.
  if (globalThis.crypto.subtle as SubtleCrypto | undefined) {
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const hex = Array.from(digest, (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    if (hex !== sha256) return null;
  }
  return new Blob([bytes], { type: "image/jpeg" });
}
