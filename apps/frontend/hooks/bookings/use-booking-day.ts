"use client";

import { useState } from "react";
import { addDays, formatDayHeading } from "@/lib/format/date";

/** The day the overview shows, stepped a day at a time from today. */
export function useBookingDay(today: string) {
  const [dayOffset, setDayOffset] = useState(0);

  return {
    date: addDays(today, dayOffset),
    dayHeading: formatDayHeading(today, dayOffset),
    previousDay: () => setDayOffset((offset) => offset - 1),
    nextDay: () => setDayOffset((offset) => offset + 1),
    goToToday: () => setDayOffset(0),
  };
}
