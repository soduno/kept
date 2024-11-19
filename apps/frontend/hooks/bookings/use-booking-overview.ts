"use client";

import { useState } from "react";
import {
  TIMELINE_DAY_MIN_WIDTH,
  TIMELINE_LANE_HEIGHT,
} from "@/constants/bookings/bookings.constants";
import { useBookingPeriod } from "@/hooks/bookings/use-booking-period";
import { useBookingRange } from "@/hooks/bookings/use-booking-range";
import { useBookingToday } from "@/hooks/bookings/use-booking-today";
import { bookingStats } from "@/lib/bookings/booking-stats";
import { timelineBars, timelineDays } from "@/lib/bookings/timeline";
import type { DateRange } from "@/types/calendar";

const NO_TODAY = { handOuts: [], returns: [], attention: [] };

/** Lanes the empty and loading overview keeps room for. */
const PLACEHOLDER_LANES = 3;

export function useBookingOverview(today: string, period: DateRange) {
  const { range, changeRange, todayHeading, periodHeading, views, selectView } = useBookingRange(
    period,
    today,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const todayQuery = useBookingToday();
  const periodQuery = useBookingPeriod(range);
  const days = timelineDays(range, today);
  const { bars, lanes } = timelineBars(periodQuery.data?.bookings ?? [], range, today);

  return {
    range,
    changeRange,
    todayHeading,
    periodHeading,
    views,
    selectView,
    statsLoading: todayQuery.isPending,
    stats: bookingStats(todayQuery.data ?? NO_TODAY),
    timelineLoading: periodQuery.isPending,
    days,
    bars,
    timelineMinWidth: days.length * TIMELINE_DAY_MIN_WIDTH,
    timelineColumns: `repeat(${days.length}, minmax(0, 1fr))`,
    timelineHeight: (lanes || PLACEHOLDER_LANES) * TIMELINE_LANE_HEIGHT,
    laneHeight: TIMELINE_LANE_HEIGHT,
    selectedId,
    select: setSelectedId,
    closeBooking: () => setSelectedId(null),
  };
}
