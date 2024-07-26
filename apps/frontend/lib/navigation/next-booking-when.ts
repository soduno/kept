import { formatShortDateTime } from "@/lib/format/date-time";

const MINUTE_MS = 60 * 1000;
const SOON_MINUTES = 60;

/** "om 25 min" within the hour, "nu" once it has started, otherwise "7/12 13:00". */
export function nextBookingWhen(startsAt: string, now: number): string {
  const minutes = Math.ceil((Date.parse(startsAt) - now) / MINUTE_MS);
  if (minutes <= 0) return "nu";
  if (minutes < SOON_MINUTES) return `om ${minutes} min`;
  return formatShortDateTime(startsAt);
}
