export const MINUTE_MS = 60_000;
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** Free times offered on the same resource when the asked-for one is taken. */
export const SAME_RESOURCE_SUGGESTIONS = 2;

export const OVERLAP_CONSTRAINT = "bookings_no_overlap";

/** Statuses the overlap constraint holds; linked calendar events only show as collisions. */
export const HELD_STATUSES = ["confirmed", "awaiting_payment", "requested"] as const;

/** Customer bookings that have ended and wait for an invoice. */
export const INVOICEABLE_STATUSES = ["confirmed", "awaiting_payment"] as const;

export const STANDARD_VAT_PERCENT = 25;
