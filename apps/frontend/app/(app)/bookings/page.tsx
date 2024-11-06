import type { Metadata } from "next";
import { connection } from "next/server";
import { BookingOverview } from "@/components/bookings/booking-overview";
import { readBookingPeriod } from "@/lib/bookings/booking-period-link";
import { todayIso } from "@/lib/format/date";

export const metadata: Metadata = {
  title: "Bookinger · Kept",
};

export default async function BookingsPage({ searchParams }: PageProps<"/bookings">) {
  await connection();
  const today = todayIso();
  return <BookingOverview today={today} period={readBookingPeriod(await searchParams, today)} />;
}
