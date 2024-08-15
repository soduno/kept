import { BookingBlock } from "@/components/bookings/booking-block";
import type { TimelineRow } from "@/types/bookings";
import "@/scss/components/bookings/booking-timeline.scss";

interface BookingTimelineProps {
  hours: string[];
  rows: TimelineRow[];
  loading: boolean;
}

export function BookingTimeline({ hours, rows, loading }: BookingTimelineProps) {
  return (
    <section className="booking_timeline" aria-label="Timeline" aria-busy={loading}>
      <div className="booking_timeline_grid">
        <div className="booking_timeline_head">
          <div className="booking_timeline_corner">Ressource</div>
          <div className="booking_timeline_hours">
            {hours.map((hour) => (
              <div key={hour} className="booking_timeline_hour">
                {hour}
              </div>
            ))}
          </div>
        </div>
        {!loading && rows.length === 0 && (
          <p className="booking_timeline_empty">
            Ingen ressourcer endnu. Opret dem under Ressourcetyper.
          </p>
        )}
        {rows.map((row) => (
          <div
            key={row.resource.id}
            className="booking_timeline_row"
            data-collision={row.hasCollision}
          >
            <div className="booking_timeline_resource">
              <div className="booking_timeline_name">{row.resource.name}</div>
              <div className="booking_timeline_meta">{row.meta}</div>
            </div>
            <div className="booking_timeline_track">
              {row.blocks.map((block) => (
                <BookingBlock key={block.id} block={block} />
              ))}
              {row.overlaps.map((overlap) => (
                <div
                  key={overlap.left}
                  className="booking_timeline_overlap"
                  aria-hidden="true"
                  style={{ left: `${overlap.left}%`, width: `${overlap.width}%` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
