"use client";

import Link from "next/link";
import { BookingCollisionAlert } from "@/components/bookings/booking-collision-alert";
import { BookingStats } from "@/components/bookings/booking-stats";
import { BookingTimeline } from "@/components/bookings/booking-timeline";
import { BookingViewSwitch } from "@/components/bookings/booking-view-switch";
import { NEW_BOOKING_HREF } from "@/constants/navigation/navigation.constants";
import { useBookingOverview } from "@/hooks/bookings/use-booking-overview";
import "@/scss/components/bookings/booking-overview.scss";

export function BookingOverview({ today }: { today: string }) {
  const {
    dayHeading,
    previousDay,
    nextDay,
    goToToday,
    views,
    setView,
    loading,
    stats,
    hours,
    rows,
    collision,
  } = useBookingOverview(today);

  return (
    <>
      <header className="booking_overview_header">
        <div>
          <h1 className="booking_overview_title">Bookinger</h1>
          <p className="booking_overview_date">{dayHeading}</p>
        </div>
        <div className="booking_overview_actions">
          <BookingViewSwitch views={views} onSelect={setView} />
          <button
            className="booking_overview_step"
            type="button"
            aria-label="Forrige dag"
            onClick={previousDay}
          >
            ‹
          </button>
          <button className="booking_overview_today" type="button" onClick={goToToday}>
            I dag
          </button>
          <button
            className="booking_overview_step"
            type="button"
            aria-label="Næste dag"
            onClick={nextDay}
          >
            ›
          </button>
          <Link className="booking_overview_new" href={NEW_BOOKING_HREF}>
            + Ny booking
          </Link>
        </div>
      </header>
      <BookingStats stats={stats} />
      <BookingTimeline hours={hours} rows={rows} loading={loading} />
      {collision && (
        <BookingCollisionAlert
          heading={collision.heading}
          detail={collision.detail}
          solveHref={collision.solveHref}
        />
      )}
    </>
  );
}
