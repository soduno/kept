import type { BookingStat } from "@/types/bookings";
import "@/scss/components/bookings/booking-stats.scss";

export function BookingStats({ stats }: { stats: BookingStat[] }) {
  return (
    <section className="booking_stats" aria-label="Overblik">
      {stats.map((stat) => (
        <div key={stat.label} className="booking_stats_card" data-tone={stat.tone}>
          <div className="booking_stats_label">{stat.label}</div>
          <div className="booking_stats_value">{stat.value}</div>
        </div>
      ))}
    </section>
  );
}
