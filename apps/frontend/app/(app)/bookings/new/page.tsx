import type { Metadata } from "next";
import { connection } from "next/server";
import { NewBooking } from "@/components/bookings/new-booking";
import { todayIso } from "@/lib/format/date";

export const metadata: Metadata = {
  title: "Ny booking · Kept",
};

export default async function NewBookingPage() {
  await connection();
  return <NewBooking today={todayIso()} />;
}
