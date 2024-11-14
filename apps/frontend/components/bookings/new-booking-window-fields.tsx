import { DatePicker } from "@/components/ui/date-picker";
import type { BookingWindow } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-window-fields.scss";

interface NewBookingWindowFieldsProps {
  id: string;
  window: BookingWindow;
  timeOptions: { value: number; label: string }[];
  /** "shared" shows the period box's labelled fields; "line" a compact row under a product. */
  variant: "shared" | "line";
  onChange: (change: Partial<BookingWindow>) => void;
}

/** Hand-out and return, each a date and a time. */
export function NewBookingWindowFields({
  id,
  window,
  timeOptions,
  variant,
  onChange,
}: NewBookingWindowFieldsProps) {
  return (
    <div className="new_booking_window_fields" data-variant={variant}>
      <fieldset className="new_booking_window_fields_end">
        <legend className="new_booking_window_fields_legend">Udlevering</legend>
        <DatePicker
          id={`${id}-from-date`}
          value={window.fromDate}
          onChange={(fromDate) => onChange({ fromDate })}
        />
        <select
          className="form_field_control"
          aria-label="Udleveringstid"
          value={window.fromTime}
          onChange={(event) => onChange({ fromTime: Number(event.target.value) })}
        >
          {timeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </fieldset>
      <span className="new_booking_window_fields_arrow" aria-hidden="true">
        →
      </span>
      <fieldset className="new_booking_window_fields_end">
        <legend className="new_booking_window_fields_legend">Retur</legend>
        <DatePicker
          id={`${id}-to-date`}
          value={window.toDate}
          onChange={(toDate) => onChange({ toDate })}
        />
        <select
          className="form_field_control"
          aria-label="Returtid"
          value={window.toTime}
          onChange={(event) => onChange({ toTime: Number(event.target.value) })}
        >
          {timeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </fieldset>
    </div>
  );
}
