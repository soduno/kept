"use client";

import Link from "next/link";
import { BookingDrawer } from "@/components/bookings/booking-drawer";
import { BookingStats } from "@/components/bookings/booking-stats";
import { BookingTimeline } from "@/components/bookings/booking-timeline";
import { BookingViewSwitch } from "@/components/bookings/booking-view-switch";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { NEW_BOOKING_HREF } from "@/constants/navigation/navigation.constants";
import { useBookingOverview } from "@/hooks/bookings/use-booking-overview";
import type { DateRange } from "@/types/calendar";
import "@/scss/components/bookings/booking-overview.scss";

export function BookingOverview({ today, period }: { today: string; period: DateRange }) {
  const overview = useBookingOverview(today, period);

  return (
    <>
      <header className="booking_overview_header">
        <div>
          <h1 className="booking_overview_title">Bookinger</h1>
          <p className="booking_overview_date">{overview.todayHeading}</p>
        </div>
        <div className="booking_overview_actions">
          <BookingViewSwitch views={overview.views} onSelect={overview.selectView} />
          <DateRangePicker value={overview.range} onChange={overview.changeRange} />
          <Link className="booking_overview_new" href={NEW_BOOKING_HREF}>
            + Ny booking
          </Link>
        </div>
      </header>
      <BookingStats
        stats={overview.stats}
        loading={overview.statsLoading}
        onSelect={overview.select}
      />
      <BookingTimeline
        heading={overview.periodHeading}
        days={overview.days}
        bars={overview.bars}
        minWidth={overview.timelineMinWidth}
        columns={overview.timelineColumns}
        height={overview.timelineHeight}
        laneHeight={overview.laneHeight}
        loading={overview.timelineLoading}
        selectedId={overview.selectedId}
        onSelect={overview.select}
      />
      {overview.selectedId && (
        <BookingDrawer
          key={overview.selectedId}
          bookingId={overview.selectedId}
          onClose={overview.closeBooking}
        />
      )}
    </>
  );
}
