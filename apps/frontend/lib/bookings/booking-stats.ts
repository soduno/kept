import type { BookingDay } from "@kept/contracts";
import type { BookingStat } from "@/types/bookings";

/** The four numbers above the timeline, as the API counted them for the day. */
export function bookingStats(day: BookingDay): BookingStat[] {
  const collisions = day.conflicts.length;

  return [
    { label: "Bookinger i dag", value: String(day.bookingCount), tone: "default" },
    { label: "Belægning", value: `${day.occupancyPercent} %`, tone: "default" },
    {
      label: "Kollisioner",
      value: String(collisions),
      tone: collisions > 0 ? "warning" : "default",
    },
    { label: "Klar til fakturering", value: String(day.readyToInvoiceCount), tone: "default" },
  ];
}
