import type { BookingDetailRow } from "@/types/bookings";
import "@/scss/components/bookings/booking-detail-rows.scss";

export function BookingDetailRows({ rows }: { rows: BookingDetailRow[] }) {
  return (
    <dl className="booking_detail_rows">
      {rows.map((row) => (
        <div key={row.label} className="booking_detail_rows_row">
          <dt className="booking_detail_rows_label">{row.label}</dt>
          <dd className="booking_detail_rows_value" data-tone={row.tone}>
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
