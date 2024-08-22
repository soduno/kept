import type { BookingDay } from "@kept/contracts";
import { minutesOnDay } from "@/lib/bookings/zoned-time";
import type { Booking, Resource } from "@/types/bookings";

/** The day from the API as the timeline's resources and bookings, in minutes on the day. */
export function dayView(day: BookingDay): { resources: Resource[]; bookings: Booking[] } {
  const resources = day.resources.map((resource) => ({
    id: resource.id,
    name: resource.name,
    description: resource.subtitle,
  }));
  const bookings = day.resources.flatMap((resource) =>
    resource.bookings.map((booking) => ({
      id: booking.id,
      resourceId: resource.id,
      title: booking.title,
      status: booking.status,
      start: minutesOnDay(booking.startsAt, day.date),
      end: minutesOnDay(booking.endsAt, day.date),
    })),
  );
  return { resources, bookings };
}
