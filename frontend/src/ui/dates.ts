// The dates of a list are hours on the clock of the house ("2026-07-04T08:00"),
// without time zone: they are compared and shown as written.
import type { Hass } from "../data/types";

const asDate = (local: string): Date => new Date(`${local}:00Z`);
const asLocal = (date: Date): string => date.toISOString().slice(0, 16);

/** What the clock of Home Assistant shows now. */
export function localNow(hass: Hass): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: hass.config.time_zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const of = (type: string) => parts.find((part) => part.type === type)!.value;
  return `${of("year")}-${of("month")}-${of("day")}T${of("hour")}:${of("minute")}`;
}

export function addMinutes(local: string, minutes: number): string {
  return asLocal(new Date(asDate(local).getTime() + minutes * 60_000));
}

/** "samedi 4 juillet, 08:00", with 12 or 24 hours as the user chose. */
export function formatMoment(hass: Hass, local: string): string {
  const isThisYear = local.startsWith(localNow(hass).slice(0, 4));
  return new Intl.DateTimeFormat(hass.language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: isThisYear ? undefined : "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: usesTwelveHours(hass),
    timeZone: "UTC",
  }).format(asDate(local));
}

/** Undefined: as usual in the language. */
function usesTwelveHours(hass: Hass): boolean | undefined {
  const { time_format: format } = hass.locale as { time_format?: string };
  if (format === "12" || format === "24") return format === "12";
  if (format !== "system") return undefined;
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
  }).resolvedOptions().hour12;
}
