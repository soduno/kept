import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  DEFAULT_BOOKING_MINUTES,
  MINUTES_PER_HOUR,
  SLOT_MINUTES,
} from "@/constants/bookings/bookings.constants";
import { NEW_BOOKING_HREF } from "@/constants/navigation/navigation.constants";
import { formatClock, parseClock } from "@/lib/format/time";
import type { TimeRange } from "@/types/bookings";

const DAY_START = DAY_START_HOUR * MINUTES_PER_HOUR;
const DAY_END = DAY_END_HOUR * MINUTES_PER_HOUR;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface NewBookingPrefill extends TimeRange {
  /** Empty when the link names none; the form then starts on the first resource. */
  resourceId: string;
  date: string;
}

/** A link that opens the booking form on a resource, day and time. */
export function newBookingHref({ resourceId, date, start, end }: NewBookingPrefill): string {
  const query = new URLSearchParams({
    resource: resourceId,
    date,
    start: formatClock(start),
    end: formatClock(end),
  });
  return `${NEW_BOOKING_HREF}?${query}`;
}

/** Reads the form's starting point from the URL; anything missing or invalid falls back. */
export function readNewBookingPrefill(
  params: Record<string, string | string[] | undefined>,
  today: string,
): NewBookingPrefill {
  const start = Math.min(slotFromParam(params.start) ?? DAY_START, DAY_END - SLOT_MINUTES);
  const end = slotFromParam(params.end) ?? start + DEFAULT_BOOKING_MINUTES;
  const resource = typeof params.resource === "string" ? params.resource : "";
  const date = typeof params.date === "string" ? params.date : "";

  return {
    resourceId: UUID_PATTERN.test(resource) ? resource : "",
    date: ISO_DATE_PATTERN.test(date) ? date : today,
    start,
    end: end > start ? Math.min(end, DAY_END) : start + SLOT_MINUTES,
  };
}

/** Every half hour of the working day, for the from and to pickers. */
export function slotOptions(): { value: number; label: string }[] {
  const options = [];
  for (let minutes = DAY_START; minutes <= DAY_END; minutes += SLOT_MINUTES) {
    options.push({ value: minutes, label: formatClock(minutes) });
  }
  return options;
}

function slotFromParam(value: string | string[] | undefined): number | null {
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return null;
  const minutes = parseClock(value);
  const onSlot = minutes % SLOT_MINUTES === 0;
  return onSlot && minutes >= DAY_START && minutes <= DAY_END ? minutes : null;
}
