import {
  DAY_END_HOUR,
  DAY_START_HOUR,
  MINUTES_PER_HOUR,
} from "@/constants/bookings/bookings.constants";
import { formatTimeRange } from "@/lib/format/time";
import type {
  Booking,
  BookingCollision,
  Resource,
  TimelineBlock,
  TimelineRow,
  TimeRange,
} from "@/types/bookings";

const DAY_START = DAY_START_HOUR * MINUTES_PER_HOUR;
const DAY_LENGTH = (DAY_END_HOUR - DAY_START_HOUR) * MINUTES_PER_HOUR;

export const TIMELINE_HOURS = Array.from(
  { length: DAY_END_HOUR - DAY_START_HOUR },
  (_, index) => DAY_START_HOUR + index,
);

/** One row per resource for a day's bookings. */
export function buildTimelineRows(
  resources: Resource[],
  bookings: Booking[],
  collisions: BookingCollision[],
): TimelineRow[] {
  return resources.map((resource) => {
    const rowCollisions = collisions.filter((collision) => collision.resource.id === resource.id);

    return {
      resource,
      meta: rowCollisions.length > 0 ? collisionCount(rowCollisions.length) : resource.description,
      blocks: bookings
        .filter((booking) => booking.resourceId === resource.id)
        .map((booking) => timelineBlock(booking, rowCollisions)),
      overlaps: rowCollisions.map(position),
      hasCollision: rowCollisions.length > 0,
    };
  });
}

function timelineBlock(booking: Booking, collisions: BookingCollision[]): TimelineBlock {
  const lane = bookingLane(booking, collisions);
  const compact = lane !== "full" || booking.end - booking.start <= MINUTES_PER_HOUR;

  return {
    id: booking.id,
    title: booking.title,
    time: formatTimeRange(booking, compact),
    status: booking.status,
    ...position(booking),
    lane,
    colliding: lane === "lower",
  };
}

function bookingLane(booking: Booking, collisions: BookingCollision[]): TimelineBlock["lane"] {
  if (collisions.some((collision) => collision.booking.id === booking.id)) return "lower";
  if (collisions.some((collision) => collision.overlapsWith.id === booking.id)) return "upper";
  return "full";
}

/** Left offset and width as percentages of the visible day. */
export function position(range: TimeRange): { left: number; width: number } {
  return {
    left: ((range.start - DAY_START) / DAY_LENGTH) * 100,
    width: ((range.end - range.start) / DAY_LENGTH) * 100,
  };
}

function collisionCount(count: number): string {
  return count === 1 ? "1 kollision" : `${count} kollisioner`;
}
