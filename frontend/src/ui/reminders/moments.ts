import type { Reminder } from "../../data/types";
import { addMinutes } from "../dates";
import type { Translate } from "../i18n";

/** When it rings, or null while the departure is not known. */
export function momentOf(
  reminder: Pick<Reminder, "scheduledAt" | "minutesBeforeDeparture">,
  departure: string | null,
): string | null {
  if (reminder.scheduledAt !== null) return reminder.scheduledAt;
  return departure === null
    ? null
    : addMinutes(departure, -(reminder.minutesBeforeDeparture ?? 0));
}

export const UNITS = { minutes: 1, hours: 60, days: 24 * 60 } as const;
export type Unit = keyof typeof UNITS;

/** 120 minutes are shown as 2 hours, but 90 as 90 minutes. */
export function splitDelay(minutes: number): { count: number; unit: Unit } {
  const unit =
    (["days", "hours"] as const).find(
      (one) => minutes > 0 && minutes % UNITS[one] === 0,
    ) ?? "minutes";
  return { count: minutes / UNITS[unit], unit };
}

export function describeDelay(t: Translate, minutes: number): string {
  if (minutes === 0) return t("reminderAtDeparture");
  const { count, unit } = splitDelay(minutes);
  const keys = {
    minutes: "reminderMinutes",
    hours: "reminderHours",
    days: "reminderDays",
  };
  return t(keys[unit], { count });
}
