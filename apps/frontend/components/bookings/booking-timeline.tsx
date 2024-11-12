import { BookingBlock } from "@/components/bookings/booking-block";
import { BookingLegend } from "@/components/bookings/booking-legend";
import type { TimelineBar, TimelineDay } from "@/types/bookings";
import "@/scss/components/bookings/booking-timeline.scss";

interface BookingTimelineProps {
  heading: string;
  days: TimelineDay[];
  bars: TimelineBar[];
  /** The grid's width before it scrolls sideways, its day columns and the lanes' height. */
  minWidth: number;
  columns: string;
  height: number;
  laneHeight: number;
  loading: boolean;
  selectedId: string | null;
  onSelect: (bookingId: string) => void;
}

/** The period's bookings as bars across the days, from hand-out to return by the clock. */
export function BookingTimeline({
  heading,
  days,
  bars,
  minWidth,
  columns,
  height,
  laneHeight,
  loading,
  selectedId,
  onSelect,
}: BookingTimelineProps) {
  return (
    <section className="booking_timeline" aria-label="Oversigt over perioden" aria-busy={loading}>
      <div className="booking_timeline_intro">
        <div>
          <h2 className="booking_timeline_heading">{heading}</h2>
          <p className="booking_timeline_explain">
            Hver bjælke er en booking fra udlevering til retur med kunde og bookingnummer. Klik for
            at se produkter og detaljer.
          </p>
        </div>
        <BookingLegend />
      </div>
      <div className="booking_timeline_scroll">
        <div className="booking_timeline_grid" style={{ minWidth }}>
          <div className="booking_timeline_days" style={{ gridTemplateColumns: columns }}>
            {days.map((day) => (
              <div
                key={day.date}
                className="booking_timeline_day"
                data-today={day.today}
                data-weekend={day.weekend}
              >
                <span className="booking_timeline_weekday">{day.weekday}</span>
                <span className="booking_timeline_number">{day.number}</span>
              </div>
            ))}
          </div>

          <div className="booking_timeline_track" style={{ height }}>
            <div
              className="booking_timeline_cells"
              style={{ gridTemplateColumns: columns }}
              aria-hidden="true"
            >
              {days.map((day) => (
                <span
                  key={day.date}
                  className="booking_timeline_cell"
                  data-today={day.today}
                  data-weekend={day.weekend}
                />
              ))}
            </div>

            {loading && (
              <div className="booking_timeline_loading" aria-hidden="true">
                <span className="booking_timeline_skeleton" />
                <span className="booking_timeline_skeleton" />
                <span className="booking_timeline_skeleton" />
              </div>
            )}

            {!loading && bars.length === 0 && (
              <p className="booking_timeline_empty">Ingen bookinger i perioden.</p>
            )}

            {bars.map((bar) => (
              <BookingBlock
                key={bar.id}
                bar={bar}
                top={bar.lane * laneHeight}
                selected={bar.id === selectedId}
                onSelect={() => onSelect(bar.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
