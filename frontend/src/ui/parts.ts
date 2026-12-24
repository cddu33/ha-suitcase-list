// What several screens show the same way.
import { html, nothing } from "lit";
import type { Item, Reminder, Snapshot } from "../data/types";
import type { Translate } from "./i18n";
import { icon } from "./kit/ha";
import { type IconName, icons } from "./kit/icons";

export const CATEGORIES = [
  "clothing",
  "shoes",
  "accessories",
  "toiletries",
  "health",
  "baby",
  "kids",
  "electronics",
  "documents",
  "beach",
  "winter",
  "camping",
  "bedding",
  "games",
  "kitchen",
  "pets",
  "sports",
  "other",
] as const;

/** A category that a later version added is shown as "Other". */
export function categoryOf(key: string): (typeof CATEGORIES)[number] {
  return CATEGORIES.find((one) => one === key) ?? "other";
}

export function categoryName(t: Translate, key: string): string {
  const name = categoryOf(key);
  return t(`category${name[0]!.toUpperCase()}${name.slice(1)}`);
}

export function categoryBadge(key: string) {
  const name: IconName = categoryOf(key);
  return html`<span class="badge"
    >${name in icons ? icon(name) : nothing}</span
  >`;
}

export function itemTitle(t: Translate, item: Item): string {
  const { name, plannedQuantity: count } = item;
  return count > 1 ? t("itemTimes", { name, count }) : name;
}

export function ownerName(t: Translate, item: Item): string {
  return item.owner?.name ?? t("ownerShared");
}

/** "Reste 2 à ranger", "Tout est rangé", or how many too many. */
export function itemStatus(t: Translate, item: Item) {
  const excess = item.packedQuantity - item.plannedQuantity;
  if (item.remaining > 0) {
    return html`<span class="strong"
      >${t("remaining", { count: item.remaining })}</span
    >`;
  }
  return excess > 0
    ? html`<span class="warn">${t("excess", { count: excess })}</span>`
    : html`<span class="muted">${t("packedAll")}</span>`;
}

/** Pieces planned in the whole list, and those still to pack. */
export function progressOf(items: Item[]): {
  planned: number;
  remaining: number;
} {
  const sum = (count: (item: Item) => number) =>
    items.reduce((total, item) => total + count(item), 0);
  return {
    planned: sum((item) => item.plannedQuantity),
    remaining: sum((item) => item.remaining),
  };
}

export function progressBar(label: string, done: number, total: number) {
  const percent = total > 0 ? Math.round((100 * done) / total) : 0;
  return html`<div
    class="bar"
    role="progressbar"
    aria-label=${label}
    aria-valuenow=${percent}
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div style="width:${percent}%"></div>
  </div>`;
}

export interface Contents {
  /** Items that are inside, and how many of them. */
  inside: { item: Item; quantity: number }[];
  pieces: number;
  /** Still to pack, and planned for this suitcase. */
  expected: Item[];
  expectedPieces: number;
  /** Still to pack, without a planned suitcase or with another one. */
  others: Item[];
}

export function contentsOf(data: Snapshot, suitcaseId: string): Contents {
  const inside = data.items.flatMap((item) => {
    const link = item.packed.find((one) => one.suitcase.id === suitcaseId);
    return link ? [{ item, quantity: link.quantity }] : [];
  });
  const left = data.items.filter((item) => item.remaining > 0 && !item.isLoose);
  const isExpected = (item: Item) => item.plannedSuitcase?.id === suitcaseId;
  const expected = left.filter(isExpected);
  return {
    inside,
    pieces: inside.reduce((sum, one) => sum + one.quantity, 0),
    expected,
    expectedPieces: progressOf(expected).remaining,
    others: left.filter((item) => !isExpected(item)),
  };
}

/** The text of the user, or the names of its items. */
export function reminderTitle(t: Translate, reminder: Reminder): string {
  if (reminder.label) return reminder.label;
  if (reminder.items.length > 0) {
    const names = reminder.items.map((item) =>
      item.owner ? `${item.name} (${item.owner.name})` : item.name,
    );
    return t("reminderTake", { items: names.join(", ") });
  }
  return t(reminder.onlyIfMissing ? "reminderMissingName" : "reminderUnnamed");
}
