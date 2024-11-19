"use client";

import { useState } from "react";
import { applyQuickPeriod, defaultWindow } from "@/lib/bookings/booking-window";
import type { BookingWindow, QuickPeriod } from "@/types/bookings";

/** The new booking's shared period, and whether each product gets its own instead. */
export function useBookingWindow(today: string) {
  const [window, setWindow] = useState(() => defaultWindow(today));
  const [perLine, setPerLine] = useState(false);

  return {
    window,
    perLine,
    setPerLine,
    changeWindow: (change: Partial<BookingWindow>) =>
      setWindow((current) => ({ ...current, ...change })),
    moveWindow: setWindow,
    pickQuick: (period: QuickPeriod) => setWindow((current) => applyQuickPeriod(current, period)),
  };
}
