import type { IsoDate } from "@kept/contracts";

/** A `@db.Date` column as `YYYY-MM-DD`; Prisma reads those as UTC midnight. */
export function toIsoDate(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

/** A `YYYY-MM-DD` date as the `Date` Prisma writes to a `@db.Date` column. */
export function fromIsoDate(date: IsoDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** 1 January of the current year, UTC. */
export function startOfYear(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
}
