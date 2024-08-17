import type { PriceLine } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-price.scss";

export function NewBookingPrice({ lines, total }: { lines: PriceLine[]; total: string }) {
  return (
    <section className="new_booking_price">
      <h2 className="new_booking_price_heading">Pris</h2>
      {lines.map((line) => (
        <div key={line.label} className="new_booking_price_line" data-muted={line.muted}>
          <span>{line.label}</span>
          <span>{line.amount}</span>
        </div>
      ))}
      <div className="new_booking_price_rule" />
      <div className="new_booking_price_total">
        <span>I alt inkl. moms</span>
        <span>{total}</span>
      </div>
    </section>
  );
}
