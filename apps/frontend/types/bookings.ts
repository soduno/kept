import type { BookingStatus } from "@kept/contracts";
import type { StatusTone } from "@/components/ui/status-pill";
import type { BOOKING_VIEWS } from "@/constants/bookings/bookings.constants";
import type { AvatarTint } from "@/types/customers";

export type { BookingStatus };
export type BookingView = (typeof BOOKING_VIEWS)[number]["value"];

/** A time of day as minutes after midnight in the booking time zone. */
export interface TimeRange {
  start: number;
  end: number;
}

/** One day column of the period overview. */
export interface TimelineDay {
  date: string;
  /** "I dag", or the weekday, "Tor". */
  weekday: string;
  /** "17", or "1. jan" on the first of a month. */
  number: string;
  today: boolean;
  weekend: boolean;
}

/** A booking's bar from hand-out to return, as percentages of the period's width. */
export interface TimelineBar {
  id: string;
  /** The row of the overview it is drawn in, shared with bookings it doesn't overlap. */
  lane: number;
  left: number;
  width: number;
  kind: BookingLegendKind;
  customer: string;
  /** "#1032 · 9.–11. dec". */
  reference: string;
  /** The booking runs on before or after the period; that end of the bar is cut flat. */
  cutStart: boolean;
  cutEnd: boolean;
}

/** When a booking or one of its lines is handed out and returned: dates and minutes of the day. */
export interface BookingWindow {
  fromDate: string;
  fromTime: number;
  toDate: string;
  toTime: number;
}

export interface QuickPeriod {
  value: string;
  label: string;
  /** Days after hand-out that it comes back; 0 days and 0 months is the same day. */
  days: number;
  months: number;
}

/** One product on the new booking, with its own period for when periods differ per product. */
export interface NewBookingLine {
  key: number;
  productId: string;
  quantity: number;
  window: BookingWindow;
}

export interface CustomerMatch {
  id: string;
  initials: string;
  /** The name split around the typed text, so the match can be marked. */
  before: string;
  match: string;
  after: string;
  contact: string;
}

export interface ProductMatch {
  id: string;
  name: string;
  detail: string;
}

/** A product line of the new booking as the form shows it. */
export interface NewBookingLineView {
  key: number;
  name: string;
  initials: string;
  typeName: string;
  priceLabel: string;
  quantity: number;
  canAdd: boolean;
  canRemove: boolean;
  /** "2 af 3 ledige hele perioden", or how few are free when it collides. */
  availability: string;
  clash: boolean;
  /** "Optaget: udlejet til Holm & Co til og med 10. dec kl. 12:00." */
  busyText: string | null;
  freeFromLabel: string | null;
  alternative: { id: string; label: string } | null;
  /** "3 dage × 195 kr.", what the line's price is made of. */
  calculation: string;
  total: string;
  window: BookingWindow;
  windowLabel: string;
}

export interface SummaryRow {
  label: string;
  value: string;
}

export type BookingLegendKind = BookingStatus | "collision" | "overdue";

export interface BookingLegendItem {
  kind: BookingLegendKind;
  label: string;
}

export interface BookingDetailRow {
  label: string;
  value: string;
  tone: "default" | "warning";
}

export interface BookingDetail {
  status: { label: string; tone: StatusTone };
  title: string;
  /** "Booking #1033 · 8.–11. dec". */
  reference: string;
  overlap: string | null;
  /** `taken` marks a product the booking collides on. */
  products: {
    name: string;
    typeName: string;
    quantity: string;
    taken: boolean;
    /** The product's own hand-out and return, when they differ from the booking's. */
    period: string | null;
  }[];
  bookingRows: BookingDetailRow[];
  customer: {
    name: string;
    initials: string;
    tint: AvatarTint;
    contact: string[];
  } | null;
  paymentRows: BookingDetailRow[];
  note: string;
  invoiceHref: string | null;
  invoiceLabel: string;
  cancellable: boolean;
  /** A rental that has been handed out and not yet registered as returned. */
  returnable: boolean;
}

export interface BookingStatItem {
  id: string;
  time: string;
  customer: string;
  products: string;
  tag: string | null;
}

/** One of the overview's cards for today: a count and the bookings behind it. */
export interface BookingStat {
  title: string;
  tone: "default" | "warning";
  items: BookingStatItem[];
  emptyText: string;
}
