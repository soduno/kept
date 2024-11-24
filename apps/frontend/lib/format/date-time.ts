import { BOOKING_TIME_ZONE } from "@/constants/bookings/bookings.constants";

const DATE_TIME_PARTS = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: BOOKING_TIME_ZONE,
});

const CLOCK = new Intl.DateTimeFormat("da-DK", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: BOOKING_TIME_ZONE,
});

/** "13:00" in Copenhagen time, for an ISO date-time. */
export function formatClockOf(isoDateTime: string): string {
  return CLOCK.format(new Date(isoDateTime)).replace(".", ":");
}

/** "7/12 13:00" in Copenhagen time, for an ISO date-time. */
export function formatShortDateTime(isoDateTime: string): string {
  const parts = Object.fromEntries(
    DATE_TIME_PARTS.formatToParts(new Date(isoDateTime)).map((part) => [part.type, part.value]),
  );
  return `${parts.day}/${parts.month} ${parts.hour}:${parts.minute}`;
}
