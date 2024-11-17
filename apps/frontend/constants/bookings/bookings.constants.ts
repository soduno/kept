import {
  BOOKING_TIME_ZONE as API_TIME_ZONE,
  type BookingStatus,
  type PriceUnit,
} from "@kept/contracts";
import type { StatusTone } from "@/components/ui/status-pill";
import type { BookingLegendItem, QuickPeriod } from "@/types/bookings";

/** The overview's quick periods, each starting today. */
export const BOOKING_VIEWS = [
  { value: "today", label: "I dag" },
  { value: "week", label: "7 dage" },
  { value: "two_weeks", label: "14 dage" },
  { value: "month", label: "Måned" },
] as const;

/** Days the overview shows from today until another period is picked. */
export const DEFAULT_PERIOD_DAYS = 14;

/** The narrowest a day column gets before the overview scrolls, and the height of a lane. */
export const TIMELINE_DAY_MIN_WIDTH = 72;
export const TIMELINE_LANE_HEIGHT = 64;

/** A short booking is still drawn this many days wide, so its text can be read. */
export const TIMELINE_MIN_BAR_DAYS = 0.9;

export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export const BOOKING_TIME_ZONE = API_TIME_ZONE;

/** The new booking's times go in half hours; it starts as a day from 10:00. */
export const BOOKING_TIME_STEP_MINUTES = 30;
export const DEFAULT_HAND_OUT_MINUTES = 10 * MINUTES_PER_HOUR;
export const DEFAULT_RENTAL_DAYS = 1;
/** "Kun i dag" returns at the end of the working day. */
export const SAME_DAY_RETURN_MINUTES = 17 * MINUTES_PER_HOUR;

export const QUICK_PERIODS: QuickPeriod[] = [
  { value: "same_day", label: "Kun i dag", days: 0, months: 0 },
  { value: "day", label: "1 dag", days: 1, months: 0 },
  { value: "three_days", label: "3 dage", days: 3, months: 0 },
  { value: "week", label: "1 uge", days: 7, months: 0 },
  { value: "two_weeks", label: "14 dage", days: 14, months: 0 },
  { value: "month", label: "1 måned", days: 0, months: 1 },
];

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  hour: "pr. time",
  day: "pr. dag",
  week: "pr. uge",
  two_weeks: "pr. 14 dage",
  month: "pr. måned",
};

/** The customers and products a search field lists at most. */
export const SEARCH_MATCHES_MAX = 6;

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: "Bekræftet",
  requested: "Afventer bekræftelse",
  awaiting_payment: "Ubetalt",
  linked: "Fra kalender",
  cancelled: "Aflyst",
};

export const BOOKING_STATUS_TONES: Record<BookingStatus, StatusTone> = {
  confirmed: "success",
  requested: "notice",
  awaiting_payment: "info",
  linked: "neutral",
  cancelled: "neutral",
};

/** What the overview's colours mean, in the order the design lists them. */
export const BOOKING_LEGEND: BookingLegendItem[] = [
  { kind: "confirmed", label: BOOKING_STATUS_LABELS.confirmed },
  { kind: "requested", label: BOOKING_STATUS_LABELS.requested },
  { kind: "awaiting_payment", label: BOOKING_STATUS_LABELS.awaiting_payment },
  { kind: "collision", label: "Kollision" },
  { kind: "overdue", label: "Forsinket" },
];

/** Asks for a new price once the form has stopped changing for this long. */
export const QUOTE_DEBOUNCE_MS = 200;
