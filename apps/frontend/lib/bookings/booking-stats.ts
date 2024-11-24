import type { BookingToday, TodayBooking } from "@kept/contracts";
import { bookingDays } from "@/lib/bookings/booking-days";
import { productSummary } from "@/lib/bookings/product-summary";
import { formatShortDay } from "@/lib/format/date";
import { formatClockOf } from "@/lib/format/date-time";
import type { BookingStat, BookingStatItem } from "@/types/bookings";

function statItem(booking: TodayBooking, time: string, tag: string | null): BookingStatItem {
  return {
    id: booking.id,
    time,
    customer: booking.title,
    products: productSummary(booking.products),
    tag,
  };
}

/** An overdue rental shows the day it was due back; a collision the day it starts. */
function attentionItem(booking: TodayBooking): BookingStatItem {
  const days = bookingDays(booking);
  if (booking.overdue) return statItem(booking, formatShortDay(days.to), "Forsinket");
  return statItem(booking, formatShortDay(days.from), "Kollision");
}

export function bookingStats(today: BookingToday): BookingStat[] {
  return [
    {
      title: "Udlevering i dag",
      tone: "default",
      items: today.handOuts.map((booking) =>
        statItem(booking, formatClockOf(booking.startsAt), booking.conflict ? "Kollision" : null),
      ),
      emptyText: "Intet skal udleveres i dag.",
    },
    {
      title: "Retur i dag",
      tone: "default",
      items: today.returns.map((booking) => statItem(booking, formatClockOf(booking.endsAt), null)),
      emptyText: "Intet kommer retur i dag.",
    },
    {
      title: "Kræver handling",
      tone: "warning",
      items: today.attention.map(attentionItem),
      emptyText: "Intet kræver handling lige nu.",
    },
  ];
}
