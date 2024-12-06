import { type DevSeed, type DevSeedRow, type DevSeedTable, uuidv7 } from "@kept/db";

/**
 * The tables a demo copy takes from the template organization, parents first, each with the
 * column that ties its rows to the organization or to a parent already taken. Integrations are
 * left out: their stored keys belong to the template's real accounts.
 */
export const DEMO_COPY_TABLES = [
  ["resource_types", "organization_id"],
  ["resources", "organization_id"],
  ["products", "organization_id"],
  ["product_resources", "product_id"],
  ["product_categories", "organization_id"],
  ["product_category_links", "product_id"],
  ["product_addons", "product_id"],
  ["customers", "organization_id"],
  ["invoices", "organization_id"],
  ["invoice_lines", "invoice_id"],
  ["invoice_events", "invoice_id"],
  ["bookings", "organization_id"],
  ["booking_lines", "booking_id"],
] as const satisfies readonly (readonly [DevSeedTable, string])[];

export type DemoCopyTable = (typeof DEMO_COPY_TABLES)[number][0];

export interface DemoCopy {
  organization: DevSeedRow;
  organizationId: string;
  firstName: string;
  lastName: string;
  tables: [DemoCopyTable, DevSeedRow[]][];
}

function idOf(row: DevSeedRow): string | null {
  return typeof row.id === "string" ? row.id : null;
}

/** Swaps every column holding a template id for the copy's id; ids only point inside the copy. */
function remapped(row: DevSeedRow, newIds: Map<string, string>): DevSeedRow {
  return Object.fromEntries(
    Object.entries(row).map(([column, value]) => [
      column,
      typeof value === "string" ? (newIds.get(value) ?? value) : value,
    ]),
  );
}

/**
 * The template account's organization and everything in it, with fresh ids. New ids are handed
 * out in the order of the old ones, so lists sorted by id keep their order.
 */
export function demoCopy(seed: DevSeed, templateEmail: string): DemoCopy | null {
  const email = templateEmail.toLowerCase();
  const user = seed.users.find((row) => String(row.email).toLowerCase() === email);
  const membership = user && seed.memberships.find((row) => row.user_id === user.id);
  const organization =
    membership && seed.organizations.find((row) => row.id === membership.organization_id);
  if (!user || !organization) return null;

  const templateId = String(organization.id);
  const owned = new Set([templateId]);
  const tables = DEMO_COPY_TABLES.map(([table, ownerColumn]): [DemoCopyTable, DevSeedRow[]] => {
    const rows = seed[table].filter((row) => owned.has(String(row[ownerColumn])));
    for (const row of rows) {
      const id = idOf(row);
      if (id) owned.add(id);
    }
    return [table, rows];
  });
  owned.delete(templateId);

  const start = Date.now();
  const organizationId = uuidv7(start);
  const newIds = new Map([...owned].sort().map((id, index) => [id, uuidv7(start + 1 + index)]));
  newIds.set(templateId, organizationId);

  return {
    organization: remapped(organization, newIds),
    organizationId,
    firstName: String(user.first_name),
    lastName: String(user.last_name),
    tables: tables.map(([table, rows]) => [table, rows.map((row) => remapped(row, newIds))]),
  };
}
