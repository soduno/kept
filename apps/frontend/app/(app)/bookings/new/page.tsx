import type { Metadata } from "next";
import { connection } from "next/server";
import { NewBooking } from "@/components/bookings/new-booking";
import { readNewBookingPrefill } from "@/lib/bookings/new-booking-link";
import { todayIso } from "@/lib/format/date";

export const metadata: Metadata = {
  title: "Ny booking · Kept",
};

export default async function NewBookingPage({ searchParams }: PageProps<"/bookings/new">) {
  await connection();
  return <NewBooking prefill={readNewBookingPrefill(await searchParams, todayIso())} />;
}
