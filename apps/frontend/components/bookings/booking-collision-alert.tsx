import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import "@/scss/components/bookings/booking-collision-alert.scss";

interface BookingCollisionAlertProps {
  heading: string;
  detail: string;
  solveHref: string;
}

export function BookingCollisionAlert({ heading, detail, solveHref }: BookingCollisionAlertProps) {
  return (
    <section className="booking_collision_alert" role="alert">
      <Icon name="alert" size="notice" square />
      <div className="booking_collision_alert_text">
        <b>{heading}</b> {detail}
      </div>
      <Link className="booking_collision_alert_action" href={solveHref}>
        Løs kollision
      </Link>
    </section>
  );
}
