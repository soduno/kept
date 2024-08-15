import { Icon } from "@/components/ui/icon";
import type { SlotSuggestion } from "@/types/bookings";
import "@/scss/components/bookings/new-booking-clash.scss";

interface NewBookingClashProps {
  resourceName: string;
  clashLabel: string;
  suggestions: SlotSuggestion[];
  onPick: (suggestion: SlotSuggestion) => void;
}

export function NewBookingClash({
  resourceName,
  clashLabel,
  suggestions,
  onPick,
}: NewBookingClashProps) {
  return (
    <div className="new_booking_clash" role="alert">
      <div className="new_booking_clash_message">
        <span className="new_booking_clash_icon">
          <Icon name="alert" size="notice" square />
        </span>
        <div className="new_booking_clash_text">
          <b>Kollision:</b> {resourceName} er optaget {clashLabel}.
        </div>
      </div>
      <div className="new_booking_clash_heading">Forslag</div>
      <div className="new_booking_clash_suggestions">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.label}
            className="new_booking_clash_suggestion"
            type="button"
            onClick={() => onPick(suggestion)}
          >
            {suggestion.label}
          </button>
        ))}
      </div>
    </div>
  );
}
