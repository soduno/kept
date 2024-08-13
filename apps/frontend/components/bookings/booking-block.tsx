import Link from "next/link";
import { NEW_BOOKING_HREF } from "@/constants/navigation/navigation.constants";
import type { TimelineBlock } from "@/types/bookings";
import "@/scss/components/bookings/booking-block.scss";

export function BookingBlock({ block }: { block: TimelineBlock }) {
  const inline = block.lane !== "full";

  return (
    <Link
      className="booking_block"
      href={NEW_BOOKING_HREF}
      data-status={block.status}
      data-lane={block.lane}
      data-colliding={block.colliding}
      style={{ left: `${block.left}%`, width: `${block.width}%` }}
    >
      <b>{block.title}</b>
      {inline ? " · " : <br />}
      {block.time}
    </Link>
  );
}
