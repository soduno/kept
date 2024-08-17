import "@/scss/components/bookings/new-booking-plan.scss";

interface PlanPosition {
  left: number;
  width: number;
}

interface NewBookingPlanProps {
  heading: string;
  hours: string[];
  bookings: (PlanPosition & { id: string; title: string })[];
  newBooking: PlanPosition;
  hasClash: boolean;
}

export function NewBookingPlan({
  heading,
  hours,
  bookings,
  newBooking,
  hasClash,
}: NewBookingPlanProps) {
  return (
    <section className="new_booking_plan">
      <h2 className="new_booking_plan_heading">{heading}</h2>
      <p className="new_booking_plan_hint">
        Grå er eksisterende bookinger. Din booking vises i farve.
      </p>
      <div className="new_booking_plan_hours">
        {hours.map((hour) => (
          <span key={hour}>{hour}</span>
        ))}
      </div>
      <div className="new_booking_plan_track">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="new_booking_plan_existing"
            style={{ left: `${booking.left}%`, width: `${booking.width}%` }}
          >
            {booking.title}
          </div>
        ))}
        <div
          className="new_booking_plan_new"
          data-clash={hasClash}
          style={{ left: `${newBooking.left}%`, width: `${newBooking.width}%` }}
        >
          Ny booking
        </div>
      </div>
    </section>
  );
}
