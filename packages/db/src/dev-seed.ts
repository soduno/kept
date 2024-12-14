import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SEED_TIME_ZONE = "Europe/Copenhagen";
const DAYS_PER_WEEK = 7;
const MS_PER_DAY = 86_400_000;

/** The committed copy of the dev database: `db:seed` loads it and demo accounts are copied from it. */
export const DEV_SEED_FILE = fileURLToPath(new URL("../seed/dev-seed.json", import.meta.url));

/**
 * Every table the seed holds, parents before children so rows insert in this order.
 * Bookings point at invoices, so invoices come first. Login tokens are left out on purpose.
 */
export const DEV_SEED_TABLES = [
  "organizations",
  "users",
  "memberships",
  "resource_types",
  "resources",
  "products",
  "product_resources",
  "product_categories",
  "product_category_links",
  "product_addons",
  "customers",
  "invoices",
  "invoice_lines",
  "invoice_events",
  "bookings",
  "booking_lines",
  "integrations",
  "integration_sync_entries",
] as const;

export type DevSeedTable = (typeof DEV_SEED_TABLES)[number];

/** A row as Postgres' `to_jsonb` writes it: column names in snake_case. */
export type DevSeedRow = Record<string, unknown>;

/** The rows of every table, and the day they were saved. */
export type DevSeed = { savedOn: string } & Record<DevSeedTable, DevSeedRow[]>;

export async function readDevSeed(): Promise<DevSeed> {
  return JSON.parse(await readFile(DEV_SEED_FILE, "utf8"));
}

/** Today in Copenhagen as `YYYY-MM-DD`. */
export function seedToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SEED_TIME_ZONE }).format(new Date());
}

/**
 * How many days to move the seed's dates so its bookings sit around today: whole weeks, so a
 * Monday's bookings stay on a Monday.
 */
export function seedShiftDays(savedOn: string): number {
  const days = (Date.parse(seedToday()) - Date.parse(savedOn)) / MS_PER_DAY;
  return Math.round(days / DAYS_PER_WEEK) * DAYS_PER_WEEK;
}
