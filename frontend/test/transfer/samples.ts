/** Same format as custom_components/suitcase_list/export.py, with an invented family. */

export const id = (number: number) =>
  `11111111-0000-4000-8000-${String(number).padStart(12, "0")}`;

export const toBytes = (json: unknown) =>
  new TextEncoder().encode(JSON.stringify(json));

/** The smallest structure of a JPEG of 2 by 1 pixels, with an optional segment. */
export const jpeg = (segment = "") =>
  `\xff\xd8${segment}\xff\xc0\0\x0b\x08\0\x01\0\x02\x01\x01\x11\0\xff\xda\0\x08\x01\x01\0\0\x3f\0\x7f\xff\0\xff\xd9`;

/** Of `jpeg()`: `node -e` with node:crypto gives the same. */
const SHA256 =
  "0527a82db54d93ccd0b4ca317f0055881988b70dbcd9729da8fe52e65b8bec70";

export function exportedFile() {
  return {
    format: "valise-tracker-export",
    version: 1,
    exportedAt: "2026-06-20T10:00:00.000Z",
    language: "fr",
    persons: [{ id: id(1), name: "Léa", color: "teal" }],
    suitcases: [{ id: id(2), name: "Valise bleue", location: null }],
    items: [
      {
        id: id(3),
        name: "Pull",
        nameIsCustom: true,
        catalogKey: null as string | null,
        category: "clothing",
        ownerId: id(1),
        plannedQuantity: 2,
        plannedSuitcaseId: id(2),
        isLoose: false,
        loadedQuantity: 0,
      },
      {
        id: id(4),
        name: "Poussette",
        nameIsCustom: false,
        catalogKey: "stroller",
        category: "baby",
        ownerId: null,
        plannedQuantity: 1,
        plannedSuitcaseId: null,
        isLoose: true,
        loadedQuantity: 1,
      },
    ],
    packed: [{ itemId: id(3), suitcaseId: id(2), quantity: 1 }],
    placements: [
      {
        suitcaseId: id(2),
        itemId: null,
        place: "trunk",
        number: 1,
        x: 0.5,
        y: 0.25,
      },
      {
        suitcaseId: null,
        itemId: id(4),
        place: "trunk",
        number: 2,
        x: 0,
        y: 1,
      },
    ],
    departure: "2026-07-01T08:00" as string | null,
    reminders: [
      {
        id: id(5),
        label: "",
        scheduledAt: null,
        minutesBeforeDeparture: 30,
        isDone: false,
        isPersonal: false,
        itemIds: [id(3)],
      },
      {
        id: id(6),
        label: "Billets",
        scheduledAt: "2026-06-30T18:00",
        minutesBeforeDeparture: null,
        isDone: false,
        isPersonal: true,
        itemIds: [],
      },
    ],
    photos: [
      {
        id: id(7),
        place: "trunk",
        mimeType: "image/jpeg",
        width: 2,
        height: 1,
        sha256: SHA256,
        data: btoa(jpeg()),
      },
    ],
  };
}
