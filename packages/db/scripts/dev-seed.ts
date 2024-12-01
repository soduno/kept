import { fileURLToPath } from "node:url";
import pg from "pg";

/** The committed copy of the dev database that `db:seed` loads and `db:seed:save` writes. */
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

export type DevSeed = Record<(typeof DEV_SEED_TABLES)[number], unknown[]>;

/** A client on the dev database; refuses production and the test database. */
export async function connectDevDatabase(script: string): Promise<pg.Client> {
  if (process.env.NODE_ENV === "production") throw new Error(`${script} runs in development only`);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (new URL(url).pathname.endsWith("_test")) {
    throw new Error(`${script} never touches a test database`);
  }

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  return client;
}
