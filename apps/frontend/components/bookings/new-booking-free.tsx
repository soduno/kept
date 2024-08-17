import { Icon } from "@/components/ui/icon";
import "@/scss/components/bookings/new-booking-free.scss";

export function NewBookingFree({
  resourceName,
  rangeLabel,
}: {
  resourceName: string;
  rangeLabel: string;
}) {
  return (
    <div className="new_booking_free" role="status">
      <Icon name="check" size="notice" square />
      <span>
        <b>{resourceName} er ledig</b> {rangeLabel}. Ingen kollisioner.
      </span>
    </div>
  );
}
