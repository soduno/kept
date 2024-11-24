import type { PeriodBooking } from "@kept/contracts";
import { MINUTES_PER_DAY, TIMELINE_MIN_BAR_DAYS } from "@/constants/bookings/bookings.constants";
import { bookingDays } from "@/lib/bookings/booking-days";
import { minutesOnDay, zonedDate } from "@/lib/bookings/zoned-time";
import { rangeLength } from "@/lib/calendar/date-ranges";
import { addDays, formatDayRange, formatShortDay } from "@/lib/format/date";
import { formatClockOf } from "@/lib/format/date-time";
import type { BookingLegendKind, TimelineBar, TimelineDay } from "@/types/bookings";
import type { DateRange } from "@/types/calendar";

const WEEKDAY = new Intl.DateTimeFormat("da-DK", { weekday: "short", timeZone: "UTC" });

function weekdayOf(date: string): string {
  const weekday = WEEKDAY.format(new Date(`${date}T12:00:00Z`)).replace(/\.$/, "");
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}`;
}

function isWeekend(date: string): boolean {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

export function timelineDays(range: DateRange, today: string): TimelineDay[] {
  return Array.from({ length: rangeLength(range) }, (_, index) => {
    const date = addDays(range.from, index);
    const dayOfMonth = Number(date.slice(8));
    return {
      date,
      weekday: date === today ? "I dag" : weekdayOf(date),
      number: dayOfMonth === 1 ? formatShortDay(date) : String(dayOfMonth),
      today: date === today,
      weekend: isWeekend(date),
    };
  });
}

/** Where an instant falls on the period, in days from its first midnight: 12:00 is half a day. */
function dayPosition(isoDateTime: string, range: DateRange): number {
  const date = zonedDate(isoDateTime);
  const dayIndex = rangeLength({ from: range.from, to: date }) - 1;
  return dayIndex + minutesOnDay(isoDateTime, date) / MINUTES_PER_DAY;
}

function barKind(booking: PeriodBooking): BookingLegendKind {
  if (booking.overdue) return "overdue";
  if (booking.conflict) return "collision";
  return booking.status;
}

/** "#1032 · 9.–11. dec", "#1040 · 10:00–12:00" within a day, or "#1039 · forsinket". */
function referenceOf(booking: PeriodBooking): string {
  const number = booking.number === null ? "Fra kalender" : `#${booking.number}`;
  if (booking.overdue) return `${number} · forsinket`;
  const days = bookingDays(booking);
  if (days.from !== days.to) return `${number} · ${formatDayRange(days.from, days.to)}`;
  return `${number} · ${formatClockOf(booking.startsAt)}–${formatClockOf(booking.endsAt)}`;
}

interface PlacedBooking {
  booking: PeriodBooking;
  start: number;
  end: number;
  cutStart: boolean;
  cutEnd: boolean;
}

/**
 * The booking from hand-out to return, clipped to the period and at least wide enough to read.
 * An overdue rental fills today's column, where it should already have come back.
 */
function placed(booking: PeriodBooking, range: DateRange, today: string): PlacedBooking {
  const columns = rangeLength(range);
  if (booking.overdue) {
    const todayIndex = rangeLength({ from: range.from, to: today }) - 1;
    return { booking, start: todayIndex, end: todayIndex + 1, cutStart: false, cutEnd: false };
  }

  const from = dayPosition(booking.startsAt, range);
  const to = dayPosition(booking.endsAt, range);
  const end = Math.min(Math.max(to, from + TIMELINE_MIN_BAR_DAYS), columns);
  const start = Math.max(Math.min(from, end - TIMELINE_MIN_BAR_DAYS), 0);
  return { booking, start, end, cutStart: from < 0, cutEnd: to > columns };
}

/**
 * The period's bars, packed into lanes: each booking, by when it is handed out, takes the first
 * lane it doesn't overlap as drawn, or a new lane below.
 */
export function timelineBars(
  bookings: PeriodBooking[],
  range: DateRange,
  today: string,
): { bars: TimelineBar[]; lanes: number } {
  const columns = rangeLength(range);
  const laneEnds: number[] = [];
  const sorted = bookings
    .map((booking) => placed(booking, range, today))
    .sort((first, second) => first.start - second.start);

  const bars = sorted.map(({ booking, start, end, cutStart, cutEnd }) => {
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = end;

    return {
      id: booking.id,
      lane,
      left: (start / columns) * 100,
      width: ((end - start) / columns) * 100,
      kind: barKind(booking),
      customer: booking.title,
      reference: referenceOf(booking),
      cutStart,
      cutEnd,
    };
  });

  return { bars, lanes: laneEnds.length };
}
