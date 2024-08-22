import type { Booking, BookingCollision, Resource, TimeRange } from "@/types/bookings";

/** The shared part of two time ranges, or null when they only touch or don't meet. */
export function overlap(first: TimeRange, second: TimeRange): TimeRange | null {
  const start = Math.max(first.start, second.start);
  const end = Math.min(first.end, second.end);
  return start < end ? { start, end } : null;
}

/** Every pair of one day's bookings on the same resource that overlap, later booking first. */
export function findCollisions(resources: Resource[], bookings: Booking[]): BookingCollision[] {
  const collisions: BookingCollision[] = [];

  for (const resource of resources) {
    const onResource = bookings
      .filter((booking) => booking.resourceId === resource.id)
      .toSorted((first, second) => first.start - second.start);

    onResource.forEach((booking, index) => {
      for (const earlier of onResource.slice(0, index)) {
        const shared = overlap(earlier, booking);
        if (shared) {
          collisions.push({ ...shared, resource, booking, overlapsWith: earlier });
        }
      }
    });
  }

  return collisions;
}
