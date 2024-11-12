import type { BookingStat } from "@/types/bookings";
import "@/scss/components/bookings/booking-stats.scss";

interface BookingStatsProps {
  stats: BookingStat[];
  loading: boolean;
  onSelect: (bookingId: string) => void;
}

export function BookingStats({ stats, loading, onSelect }: BookingStatsProps) {
  return (
    <section className="booking_stats" aria-label="I dag" aria-busy={loading}>
      {stats.map((stat) => (
        <div key={stat.title} className="booking_stats_card" data-tone={stat.tone}>
          <div className="booking_stats_head">
            <h2 className="booking_stats_title">{stat.title}</h2>
            <span className="booking_stats_count">{loading ? "–" : stat.items.length}</span>
          </div>
          {loading && <span className="booking_stats_skeleton" aria-hidden="true" />}
          {!loading && stat.items.length === 0 && (
            <p className="booking_stats_empty">{stat.emptyText}</p>
          )}
          {stat.items.length > 0 && (
            <ul className="booking_stats_list">
              {stat.items.map((item) => (
                <li key={`${item.id}-${item.time}-${item.tag}`}>
                  <button
                    className="booking_stats_item"
                    type="button"
                    data-flagged={item.tag !== null}
                    onClick={() => onSelect(item.id)}
                  >
                    <span className="booking_stats_time">{item.time}</span>
                    <span className="booking_stats_what">
                      <b className="booking_stats_customer">{item.customer}</b>
                      <span className="booking_stats_products">{item.products}</span>
                    </span>
                    {item.tag && <span className="booking_stats_tag">{item.tag}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
