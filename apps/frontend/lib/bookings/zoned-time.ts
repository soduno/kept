import {
  BOOKING_TIME_ZONE,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
} from "@/constants/bookings/bookings.constants";
import { formatClock } from "@/lib/format/time";

const PARTS = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: BOOKING_TIME_ZONE,
});

const OFFSET = new Intl.DateTimeFormat("en-US", {
  timeZone: BOOKING_TIME_ZONE,
  timeZoneName: "longOffset",
});

function parts(instant: Date): Partial<Record<string, string>> {
  return Object.fromEntries(PARTS.formatToParts(instant).map((part) => [part.type, part.value]));
}

/** The `YYYY-MM-DD` date of an ISO date-time in the booking time zone. */
export function zonedDate(isoDateTime: string): string {
  const local = parts(new Date(isoDateTime));
  return `${local.year}-${local.month}-${local.day}`;
}

/**
 * Minutes after midnight on `isoDate` in the booking time zone. A time before the day reads
 * as 0 and one after it as the end of the day, so a booking spanning midnight is cut to the day.
 */
export function minutesOnDay(isoDateTime: string, isoDate: string): number {
  const local = parts(new Date(isoDateTime));
  const date = zonedDate(isoDateTime);
  if (date < isoDate) return 0;
  if (date > isoDate) return MINUTES_PER_DAY;
  return Number(local.hour) * MINUTES_PER_HOUR + Number(local.minute);
}

/** The ISO date-time, with the zone's offset, of `minutes` after midnight on `isoDate`. */
export function zonedIso(isoDate: string, minutes: number): string {
  const clock = formatClock(minutes);
  const guess = new Date(`${isoDate}T${clock}:00Z`);
  const zone = OFFSET.formatToParts(guess).find((part) => part.type === "timeZoneName")?.value;
  const offset = zone === undefined || zone === "GMT" ? "+00:00" : zone.replace("GMT", "");
  return `${isoDate}T${clock}:00${offset}`;
}
