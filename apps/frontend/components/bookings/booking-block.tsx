import type { TimelineBar } from "@/types/bookings";
import "@/scss/components/bookings/booking-block.scss";

interface BookingBlockProps {
  bar: TimelineBar;
  top: number;
  selected: boolean;
  onSelect: () => void;
}

/** A booking's bar from hand-out to return, with its customer and number; it opens the booking. */
export function BookingBlock({ bar, top, selected, onSelect }: BookingBlockProps) {
  return (
    <div className="booking_block" style={{ top, left: `${bar.left}%`, width: `${bar.width}%` }}>
      <button
        className="booking_block_bar"
        type="button"
        data-kind={bar.kind}
        data-cut-start={bar.cutStart}
        data-cut-end={bar.cutEnd}
        aria-pressed={selected}
        onClick={onSelect}
      >
        <b className="booking_block_customer">
          {bar.cutStart && "‹ "}
          {bar.customer}
        </b>
        <span className="booking_block_reference">{bar.reference}</span>
      </button>
    </div>
  );
}
