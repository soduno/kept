"use client";

import { useState } from "react";
import { BOOKING_VIEWS } from "@/constants/bookings/bookings.constants";
import { useBookingDay } from "@/hooks/bookings/use-booking-day";
import { useBookingDayData } from "@/hooks/bookings/use-booking-day-data";
import { bookingStats } from "@/lib/bookings/booking-stats";
import { findCollisions } from "@/lib/bookings/collisions";
import { dayView } from "@/lib/bookings/day-view";
import { newBookingHref } from "@/lib/bookings/new-booking-link";
import { buildTimelineRows, TIMELINE_HOURS } from "@/lib/bookings/timeline";
import { minutesOnDay } from "@/lib/bookings/zoned-time";
import { formatHour, formatTimeRange } from "@/lib/format/time";
import type { BookingView } from "@/types/bookings";

export function useBookingOverview(today: string) {
  const day = useBookingDay(today);
  const [view, setView] = useState<BookingView>("day");
  const { data, isPending } = useBookingDayData(day.date);

  const { resources, bookings } = data ? dayView(data) : { resources: [], bookings: [] };
  const conflict = data?.conflicts[0];
  const conflictRange = conflict && {
    start: minutesOnDay(conflict.startsAt, day.date),
    end: minutesOnDay(conflict.endsAt, day.date),
  };

  return {
    ...day,
    views: BOOKING_VIEWS.map((option) => ({ ...option, pressed: option.value === view })),
    setView,
    loading: isPending,
    stats: data ? bookingStats(data) : [],
    hours: TIMELINE_HOURS.map(formatHour),
    rows: buildTimelineRows(resources, bookings, findCollisions(resources, bookings)),
    collision: conflict &&
      conflictRange && {
        heading: `Kollision i ${conflict.resourceName}, ${formatTimeRange(conflictRange)}.`,
        detail: `${conflict.bookingTitle} overlapper med ${conflict.overlapsTitle}.`,
        solveHref: newBookingHref({
          resourceId: conflict.resourceId,
          date: day.date,
          ...conflictRange,
        }),
      },
  };
}
