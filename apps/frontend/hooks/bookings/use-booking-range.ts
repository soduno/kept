"use client";

import { useState } from "react";
import { BOOKING_VIEWS } from "@/constants/bookings/bookings.constants";
import { bookingPeriodHref } from "@/lib/bookings/booking-period-link";
import { monthOf } from "@/lib/calendar/date-ranges";
import { addDays, formatLongDate, formatPeriodHeading, formatWeekday } from "@/lib/format/date";
import type { BookingView } from "@/types/bookings";
import type { DateRange } from "@/types/calendar";

function viewRange(view: BookingView, today: string): DateRange {
  switch (view) {
    case "today":
      return { from: today, to: today };
    case "week":
      return { from: today, to: addDays(today, 6) };
    case "two_weeks":
      return { from: today, to: addDays(today, 13) };
    case "month":
      return monthOf(today);
  }
}

/** The period the overview shows, kept in the address so a reload or a shared link shows it too. */
export function useBookingRange(initial: DateRange, today: string) {
  const [range, setRange] = useState(initial);

  function changeRange(next: DateRange) {
    setRange(next);
    window.history.replaceState(null, "", bookingPeriodHref(next));
  }

  return {
    range,
    changeRange,
    todayHeading: `I dag er ${formatWeekday(today, 0)} ${formatLongDate(today)}`,
    periodHeading: `Udlejninger ${formatPeriodHeading(range.from, range.to)}`,
    views: BOOKING_VIEWS.map((view) => {
      const viewed = viewRange(view.value, today);
      return {
        value: view.value,
        label: view.label,
        pressed: viewed.from === range.from && viewed.to === range.to,
      };
    }),
    selectView: (view: BookingView) => changeRange(viewRange(view, today)),
  };
}
