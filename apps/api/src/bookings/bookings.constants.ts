export const MINUTE_MS = 60_000;
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** Customer bookings that have ended and wait for an invoice. */
export const INVOICEABLE_STATUSES = ["confirmed", "awaiting_payment"] as const;

export const STANDARD_VAT_PERCENT = 25;
