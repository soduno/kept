import { BOOKING_LEGEND } from "@/constants/bookings/bookings.constants";
import "@/scss/components/bookings/booking-legend.scss";

export function BookingLegend() {
  return (
    <ul className="booking_legend" aria-label="Forklaring">
      {BOOKING_LEGEND.map((item) => (
        <li key={item.kind} className="booking_legend_item">
          <span className="booking_legend_swatch" data-kind={item.kind} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
