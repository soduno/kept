import { NewBookingWindowFields } from "@/components/bookings/new-booking-window-fields";
import { SmallButton } from "@/components/ui/small-button";
import type { BookingWindow, NewBookingLineView } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-line.scss";

interface NewBookingLineProps {
  line: NewBookingLineView;
  perLine: boolean;
  timeOptions: { value: number; label: string }[];
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  onWindowChange: (change: Partial<BookingWindow>) => void;
  onMoveToFreeTime: () => void;
  onPickAlternative: () => void;
}

/** One product of the new booking: availability, quantity and price, and its own period. */
export function NewBookingLine({
  line,
  perLine,
  timeOptions,
  onIncrease,
  onDecrease,
  onRemove,
  onWindowChange,
  onMoveToFreeTime,
  onPickAlternative,
}: NewBookingLineProps) {
  return (
    <li className="new_booking_line" data-clash={line.clash}>
      <div className="new_booking_line_main">
        <span className="new_booking_line_mark">{line.initials}</span>
        <div className="new_booking_line_text">
          <b className="new_booking_line_name">{line.name}</b>
          <span className="new_booking_line_meta">
            <span className="new_booking_line_type">{line.typeName}</span>
            {line.priceLabel}
          </span>
        </div>
        <span className="new_booking_line_availability" data-clash={line.clash}>
          {line.clash ? "⚠" : "✓"} {line.availability}
        </span>
        <div className="new_booking_line_stepper">
          <button
            className="new_booking_line_step"
            type="button"
            aria-label="Færre"
            disabled={!line.canRemove}
            onClick={onDecrease}
          >
            −
          </button>
          <span className="new_booking_line_quantity" aria-live="polite">
            {line.quantity}
          </span>
          <button
            className="new_booking_line_step"
            type="button"
            aria-label="Flere"
            disabled={!line.canAdd}
            onClick={onIncrease}
          >
            +
          </button>
        </div>
        <span className="new_booking_line_total">{line.total}</span>
        <button
          className="new_booking_line_remove"
          type="button"
          aria-label={`Fjern ${line.name}`}
          onClick={onRemove}
        >
          ×
        </button>
      </div>

      {perLine && (
        <div className="new_booking_line_period">
          <NewBookingWindowFields
            id={`line-${line.key}`}
            window={line.window}
            timeOptions={timeOptions}
            variant="line"
            onChange={onWindowChange}
          />
          <span className="new_booking_line_length">{line.windowLabel}</span>
        </div>
      )}

      {line.busyText && (
        <div className="new_booking_line_clash" role="alert">
          <span className="new_booking_line_clash_text">{line.busyText}</span>
          {line.freeFromLabel && (
            <SmallButton size="small" tone="warning" onClick={onMoveToFreeTime}>
              {line.freeFromLabel}
            </SmallButton>
          )}
          {line.alternative && (
            <SmallButton size="small" tone="warning" onClick={onPickAlternative}>
              {line.alternative.label}
            </SmallButton>
          )}
        </div>
      )}
    </li>
  );
}
