-- AlterTable
ALTER TABLE "organizations" ADD COLUMN "invoice_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "draft_invoice_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "open_invoice_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "open_invoice_total" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "paid_invoice_count" INTEGER NOT NULL DEFAULT 0;

-- The invoice list's tabs and totals read these; counted once here, then kept by the API.
UPDATE "organizations" SET
  "invoice_count" = counts.total_count,
  "draft_invoice_count" = counts.draft_count,
  "open_invoice_count" = counts.open_count,
  "open_invoice_total" = counts.open_total,
  "paid_invoice_count" = counts.paid_count
FROM (
  SELECT
    "organization_id",
    count(*)::int AS total_count,
    count(*) FILTER (WHERE "status" = 'draft')::int AS draft_count,
    count(*) FILTER (WHERE "status" IN ('booked', 'sent'))::int AS open_count,
    coalesce(sum("total") FILTER (WHERE "status" IN ('booked', 'sent')), 0)::int AS open_total,
    count(*) FILTER (WHERE "status" = 'paid')::int AS paid_count
  FROM "invoices"
  GROUP BY "organization_id"
) AS counts
WHERE counts."organization_id" = "organizations"."id";

ALTER TABLE "organizations"
  ADD CONSTRAINT "organizations_invoice_counters_non_negative"
    CHECK ("invoice_count" >= 0 AND "draft_invoice_count" >= 0 AND "open_invoice_count" >= 0
       AND "open_invoice_total" >= 0 AND "paid_invoice_count" >= 0);

-- "Betalt i <måned>": paid invoices of an organization by when they were paid.
CREATE INDEX "invoices_paid_at_idx" ON "invoices" ("organization_id", "paid_at")
  WHERE "status" = 'paid';
