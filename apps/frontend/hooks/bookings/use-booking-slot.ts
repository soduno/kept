"use client";

import { useState } from "react";
import { SLOT_MINUTES } from "@/constants/bookings/bookings.constants";
import type { NewBookingPrefill } from "@/lib/bookings/new-booking-link";
import type { SlotSuggestion } from "@/types/bookings";

/** The resource and time being booked; the end always stays at least one slot after the start. */
export function useBookingSlot(prefill: NewBookingPrefill) {
  const [slot, setSlot] = useState(prefill);

  function setStart(start: number) {
    setSlot((current) => ({ ...current, start, end: Math.max(current.end, start + SLOT_MINUTES) }));
  }

  function setEnd(end: number) {
    setSlot((current) => ({ ...current, end: Math.max(end, current.start + SLOT_MINUTES) }));
  }

  return {
    slot,
    setResource: (resourceId: string) => setSlot((current) => ({ ...current, resourceId })),
    setDate: (date: string) => setSlot((current) => ({ ...current, date })),
    setStart,
    setEnd,
    pickSuggestion: ({ resourceId, start, end }: SlotSuggestion) =>
      setSlot((current) => ({ ...current, resourceId, start, end })),
  };
}
