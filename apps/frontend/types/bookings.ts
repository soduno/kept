import type { BookingStatus } from "@kept/contracts";
import type { BOOKING_VIEWS } from "@/constants/bookings/bookings.constants";

export type { BookingStatus };
export type BookingView = (typeof BOOKING_VIEWS)[number]["value"];

/** A time of day as minutes after midnight in the booking time zone. */
export interface TimeRange {
  start: number;
  end: number;
}

export interface Resource {
  id: string;
  name: string;
  description: string;
}

export interface Booking extends TimeRange {
  id: string;
  resourceId: string;
  title: string;
  status: BookingStatus;
}

export interface BookingCollision extends TimeRange {
  resource: Resource;
  booking: Booking;
  overlapsWith: Booking;
}

export interface TimelineBlock {
  id: string;
  title: string;
  time: string;
  status: BookingStatus;
  left: number;
  width: number;
  /** Bookings that collide are drawn in two lanes, the later one dashed in the lower lane. */
  lane: "full" | "upper" | "lower";
  colliding: boolean;
}

export interface TimelineRow {
  resource: Resource;
  meta: string;
  blocks: TimelineBlock[];
  overlaps: { left: number; width: number }[];
  hasCollision: boolean;
}

export interface SlotSuggestion extends TimeRange {
  resourceId: string;
  label: string;
}

export interface PriceLine {
  label: string;
  amount: string;
  muted: boolean;
}

export interface BookingStat {
  label: string;
  value: string;
  tone: "default" | "warning";
}
