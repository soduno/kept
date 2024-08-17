import {
  BOOKING_TIME_ZONE as API_TIME_ZONE,
  BOOKING_SLOT_MINUTES,
  WORKDAY_END_HOUR,
  WORKDAY_START_HOUR,
} from "@kept/contracts";

export const BOOKING_VIEWS = [
  { value: "day", label: "Dag" },
  { value: "week", label: "Uge" },
  { value: "month", label: "Måned" },
] as const;

/** The timeline shows the working day, one column per hour. */
export const DAY_START_HOUR = WORKDAY_START_HOUR;
export const DAY_END_HOUR = WORKDAY_END_HOUR;
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export const BOOKING_TIME_ZONE = API_TIME_ZONE;

export const SLOT_MINUTES = BOOKING_SLOT_MINUTES;
export const DEFAULT_BOOKING_MINUTES = 60;
export const DEFAULT_PARTICIPANTS = 1;

export const NO_ADD_ON = "none";

/** Checks availability once the form has stopped changing for this long. */
export const AVAILABILITY_DEBOUNCE_MS = 200;
