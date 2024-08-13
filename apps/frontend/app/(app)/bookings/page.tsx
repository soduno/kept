import type { Metadata } from "next";
import { connection } from "next/server";
import { BookingOverview } from "@/components/bookings/booking-overview";
import { todayIso } from "@/lib/format/date";

export const metadata: Metadata = {
  title: "Bookinger · Kept",
};

export default async function BookingsPage() {
  await connection();
  return <BookingOverview today={todayIso()} />;
}
