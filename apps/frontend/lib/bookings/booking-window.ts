import {
  BOOKING_TIME_STEP_MINUTES,
  DEFAULT_HAND_OUT_MINUTES,
  DEFAULT_RENTAL_DAYS,
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  SAME_DAY_RETURN_MINUTES,
} from "@/constants/bookings/bookings.constants";
import { minutesOnDay, zonedDate, zonedIso } from "@/lib/bookings/zoned-time";
import {
  addDays,
  addMonths,
  formatDayRange,
  formatShortDay,
  formatWeekday,
} from "@/lib/format/date";
import { formatClock } from "@/lib/format/time";
import type { BookingWindow, QuickPeriod } from "@/types/bookings";

const MINUTE_MS = 60_000;

export function defaultWindow(today: string): BookingWindow {
  return {
    fromDate: today,
    fromTime: DEFAULT_HAND_OUT_MINUTES,
    toDate: addDays(today, DEFAULT_RENTAL_DAYS),
    toTime: DEFAULT_HAND_OUT_MINUTES,
  };
}

export function windowRange(window: BookingWindow): { startsAt: string; endsAt: string } {
  return {
    startsAt: zonedIso(window.fromDate, window.fromTime),
    endsAt: zonedIso(window.toDate, window.toTime),
  };
}

function windowMinutes(window: BookingWindow): number {
  return (endOf(window) - startOf(window)) / MINUTE_MS;
}

export function isValidWindow(window: BookingWindow): boolean {
  return windowMinutes(window) > 0;
}

/** "3 dage", counted in started days, or "7 timer" within a day. */
export function windowLength(window: BookingWindow): string {
  const minutes = windowMinutes(window);
  if (minutes <= 0) return "Retur før udlevering";
  if (minutes < MINUTES_PER_DAY) {
    const hours = Math.round((minutes / MINUTES_PER_HOUR) * 2) / 2;
    return `${String(hours).replace(".", ",")} ${hours === 1 ? "time" : "timer"}`;
  }
  const days = Math.ceil(minutes / MINUTES_PER_DAY);
  return `${days} ${days === 1 ? "dag" : "dage"}`;
}

/** Hand-out stays; the return moves to the quick period's length. */
export function applyQuickPeriod(window: BookingWindow, period: QuickPeriod): BookingWindow {
  if (period.days === 0 && period.months === 0) {
    return {
      ...window,
      toDate: window.fromDate,
      toTime: Math.max(SAME_DAY_RETURN_MINUTES, window.fromTime + BOOKING_TIME_STEP_MINUTES),
    };
  }
  const toDate =
    period.months > 0
      ? addMonths(window.fromDate, period.months)
      : addDays(window.fromDate, period.days);
  return { ...window, toDate, toTime: window.fromTime };
}

export function matchesQuickPeriod(window: BookingWindow, period: QuickPeriod): boolean {
  const applied = applyQuickPeriod(window, period);
  return applied.toDate === window.toDate && applied.toTime === window.toTime;
}

/** The same length, handed out at `isoDateTime` instead. */
export function windowFrom(window: BookingWindow, isoDateTime: string): BookingWindow {
  const fromDate = zonedDate(isoDateTime);
  const fromTime = roundUpToStep(minutesOnDay(isoDateTime, fromDate));
  const start = Date.parse(zonedIso(fromDate, fromTime));
  const end = new Date(start + windowMinutes(window) * MINUTE_MS).toISOString();
  const toDate = zonedDate(end);
  return { fromDate, fromTime, toDate, toTime: minutesOnDay(end, toDate) };
}

function roundUpToStep(minutes: number): number {
  return Math.ceil(minutes / BOOKING_TIME_STEP_MINUTES) * BOOKING_TIME_STEP_MINUTES;
}

/** The earliest hand-out and the latest return of the windows. */
export function windowSpan(windows: BookingWindow[]): BookingWindow | null {
  const [first, ...rest] = windows;
  if (!first) return null;
  let earliest = first;
  let latest = first;
  for (const window of rest) {
    if (startOf(window) < startOf(earliest)) earliest = window;
    if (endOf(window) > endOf(latest)) latest = window;
  }
  return {
    fromDate: earliest.fromDate,
    fromTime: earliest.fromTime,
    toDate: latest.toDate,
    toTime: latest.toTime,
  };
}

function startOf(window: BookingWindow): number {
  return Date.parse(windowRange(window).startsAt);
}

function endOf(window: BookingWindow): number {
  return Date.parse(windowRange(window).endsAt);
}

/** "9.–11. dec": the days a window covers. */
export function windowDays(window: BookingWindow): string {
  return formatDayRange(window.fromDate, window.toDate);
}

/** "Ons 9. dec kl. 10:00". */
export function formatDayAndTime(date: string, minutes: number): string {
  const weekday = formatWeekday(date, 0).slice(0, 3);
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${formatShortDay(date)} kl. ${formatClock(minutes)}`;
}

/** "10. dec kl. 12:00" for an ISO date-time in the booking time zone. */
export function formatMoment(isoDateTime: string): string {
  const date = zonedDate(isoDateTime);
  return `${formatShortDay(date)} kl. ${formatClock(minutesOnDay(isoDateTime, date))}`;
}

/** Every half hour of the day, for the time pickers. */
export function timeOptions(): { value: number; label: string }[] {
  const options = [];
  for (let minutes = 0; minutes < MINUTES_PER_DAY; minutes += BOOKING_TIME_STEP_MINUTES) {
    options.push({ value: minutes, label: formatClock(minutes) });
  }
  return options;
}
