import type { BookingView } from "@/types/bookings";
import "@/scss/components/bookings/booking-view-switch.scss";

interface BookingViewSwitchProps {
  views: { value: BookingView; label: string; pressed: boolean }[];
  onSelect: (view: BookingView) => void;
}

export function BookingViewSwitch({ views, onSelect }: BookingViewSwitchProps) {
  return (
    <fieldset className="booking_view_switch">
      <legend className="booking_view_switch_legend">Hurtigvalg</legend>
      {views.map((view) => (
        <button
          key={view.value}
          className="booking_view_switch_option"
          type="button"
          aria-pressed={view.pressed}
          onClick={() => onSelect(view.value)}
        >
          {view.label}
        </button>
      ))}
    </fieldset>
  );
}
