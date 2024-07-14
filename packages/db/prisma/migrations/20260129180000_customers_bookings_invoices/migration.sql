-- CreateEnum
CREATE TYPE "customer_kind" AS ENUM ('business', 'private', 'association');

-- CreateEnum
CREATE TYPE "payment_terms" AS ENUM ('on_booking', 'net_8', 'net_14', 'net_30', 'current_month_30');

-- CreateEnum
CREATE TYPE "booking_status" AS ENUM ('confirmed', 'awaiting_payment', 'requested', 'linked', 'cancelled');

-- CreateEnum
CREATE TYPE "invoice_status" AS ENUM ('draft', 'booked', 'sent', 'paid');

-- CreateEnum
CREATE TYPE "invoice_event_kind" AS ENUM ('created', 'booked', 'sent', 'paid');

-- CreateEnum
CREATE TYPE "integration_provider" AS ENUM ('dinero', 'economic', 'billy', 'uniconta', 'mobilepay', 'stripe', 'google_calendar', 'outlook');

-- DropForeignKey
ALTER TABLE "resources" DROP CONSTRAINT "resources_resource_type_id_fkey";

-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "bank_account_number" VARCHAR(10),
ADD COLUMN     "bank_reg_number" VARCHAR(4),
ADD COLUMN     "default_payment_terms" "payment_terms" NOT NULL DEFAULT 'net_8',
ADD COLUMN     "invoice_email" CITEXT,
ADD COLUMN     "invoice_sequence" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "invoice_sequence_year" INTEGER;

-- CreateTable
CREATE TABLE "product_addons" (
    "product_id" UUID NOT NULL,
    "addon_id" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_addons_pkey" PRIMARY KEY ("product_id","addon_id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "customer_kind" NOT NULL DEFAULT 'private',
    "email" CITEXT,
    "phone" TEXT,
    "address" TEXT,
    "postal_city" TEXT,
    "cvr" CHAR(8),
    "ean" CHAR(13),
    "payment_terms" "payment_terms" NOT NULL DEFAULT 'net_8',
    "accounting_provider" "integration_provider",
    "accounting_id" TEXT,
    "booking_count" INTEGER NOT NULL DEFAULT 0,
    "last_booked_on" DATE,
    "revenue" INTEGER NOT NULL DEFAULT 0,
    "open_invoices_total" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "resource_id" UUID NOT NULL,
    "product_id" UUID,
    "customer_id" UUID,
    "invoice_id" UUID,
    "title" TEXT NOT NULL,
    "status" "booking_status" NOT NULL DEFAULT 'confirmed',
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3) NOT NULL,
    "blocked" tstzrange NOT NULL,
    "exclusive" BOOLEAN NOT NULL DEFAULT true,
    "units" INTEGER NOT NULL DEFAULT 1,
    "participants" INTEGER NOT NULL DEFAULT 1,
    "price_lines" JSONB NOT NULL DEFAULT '[]',
    "subtotal" INTEGER NOT NULL DEFAULT 0,
    "vat" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "vat_rate_percent" INTEGER NOT NULL DEFAULT 25,
    "internal_note" TEXT NOT NULL DEFAULT '',
    "external_id" TEXT,
    "cancelled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "status" "invoice_status" NOT NULL DEFAULT 'draft',
    "issued_on" DATE NOT NULL,
    "due_on" DATE NOT NULL,
    "payment_terms_days" INTEGER NOT NULL DEFAULT 8,
    "currency" CHAR(3) NOT NULL DEFAULT 'DKK',
    "customer_name" TEXT NOT NULL,
    "seller" JSONB NOT NULL,
    "buyer" JSONB NOT NULL,
    "subtotal" INTEGER NOT NULL DEFAULT 0,
    "vat" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL DEFAULT 0,
    "vat_rate_percent" INTEGER NOT NULL DEFAULT 25,
    "accounting_provider" "integration_provider",
    "accounting_id" TEXT,
    "booked_at" TIMESTAMPTZ(3),
    "sent_at" TIMESTAMPTZ(3),
    "paid_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_lines" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "booking_id" UUID,
    "position" INTEGER NOT NULL DEFAULT 0,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(12,2) NOT NULL DEFAULT 1,
    "unit" TEXT NOT NULL DEFAULT 'stk.',
    "unit_price" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,

    CONSTRAINT "invoice_lines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_events" (
    "id" UUID NOT NULL,
    "invoice_id" UUID NOT NULL,
    "kind" "invoice_event_kind" NOT NULL,
    "actor" TEXT,
    "at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invoice_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integrations" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "provider" "integration_provider" NOT NULL,
    "account_label" TEXT,
    "credentials" BYTEA,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "options" JSONB NOT NULL DEFAULT '{}',
    "connected_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_synced_at" TIMESTAMPTZ(3),

    CONSTRAINT "integrations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_addons_addon_id_idx" ON "product_addons"("addon_id");

-- CreateIndex
CREATE INDEX "customers_organization_id_id_idx" ON "customers"("organization_id", "id" DESC);

-- CreateIndex
CREATE INDEX "customers_organization_id_kind_id_idx" ON "customers"("organization_id", "kind", "id" DESC);

-- CreateIndex
CREATE INDEX "bookings_organization_id_starts_at_idx" ON "bookings"("organization_id", "starts_at");

-- CreateIndex
CREATE INDEX "bookings_customer_id_starts_at_idx" ON "bookings"("customer_id", "starts_at");

-- CreateIndex
CREATE INDEX "bookings_invoice_id_idx" ON "bookings"("invoice_id");

-- CreateIndex
CREATE INDEX "invoices_organization_id_id_idx" ON "invoices"("organization_id", "id" DESC);

-- CreateIndex
CREATE INDEX "invoices_organization_id_status_id_idx" ON "invoices"("organization_id", "status", "id" DESC);

-- CreateIndex
CREATE INDEX "invoices_customer_id_id_idx" ON "invoices"("customer_id", "id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "invoices_organization_id_number_key" ON "invoices"("organization_id", "number");

-- CreateIndex
CREATE INDEX "invoice_lines_invoice_id_position_idx" ON "invoice_lines"("invoice_id", "position");

-- CreateIndex
CREATE INDEX "invoice_events_invoice_id_at_idx" ON "invoice_events"("invoice_id", "at");

-- CreateIndex
CREATE UNIQUE INDEX "integrations_organization_id_provider_key" ON "integrations"("organization_id", "provider");

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_resource_type_id_fkey" FOREIGN KEY ("resource_type_id") REFERENCES "resource_types"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_addons" ADD CONSTRAINT "product_addons_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_addons" ADD CONSTRAINT "product_addons_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resources"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_events" ADD CONSTRAINT "invoice_events_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "integrations" ADD CONSTRAINT "integrations_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ─── Hand-written: what Prisma can't express ────────────────────────────────

-- Trigram indexes make the list searches ("Søg navn, e-mail eller CVR", "Søg nr. eller kunde")
-- an index scan for ILIKE '%term%' instead of a sequential scan.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- The overlap guarantee: a unique resource can't be busy twice at once. Linked calendar
-- events and cancelled bookings are left out (a collision with a linked event is shown, not
-- refused), and stock resources (exclusive = false) are checked against their quantity.
-- The GiST index behind it also serves availability lookups per resource.
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_no_overlap" EXCLUDE USING gist ("resource_id" WITH =, "blocked" WITH &&)
  WHERE ("exclusive" AND "status" IN ('confirmed', 'awaiting_payment', 'requested'));

-- Linked events and stock bookings aren't in the exclusion index; this one finds them per
-- resource for the timeline's collisions and for stock capacity.
CREATE INDEX "bookings_resource_blocked_idx" ON "bookings" USING gist ("resource_id", "blocked")
  WHERE ("status" <> 'cancelled');

-- "Klar til fakturering": finished, uninvoiced customer bookings, per organization and customer.
CREATE INDEX "bookings_ready_to_invoice_idx" ON "bookings" ("organization_id", "customer_id", "ends_at")
  WHERE "invoice_id" IS NULL AND "customer_id" IS NOT NULL
    AND "status" IN ('confirmed', 'awaiting_payment');

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_time_ordered" CHECK ("ends_at" > "starts_at"),
  ADD CONSTRAINT "bookings_blocked_covers_booking"
    CHECK ("blocked" @> tstzrange("starts_at", "ends_at", '[)')),
  ADD CONSTRAINT "bookings_counts_positive" CHECK ("units" > 0 AND "participants" > 0),
  ADD CONSTRAINT "bookings_amounts_non_negative"
    CHECK ("subtotal" >= 0 AND "vat" >= 0 AND "total" >= 0 AND "vat_rate_percent" >= 0),
  ADD CONSTRAINT "bookings_price_lines_is_array" CHECK (jsonb_typeof("price_lines") = 'array'),
  ADD CONSTRAINT "bookings_customer_unless_linked"
    CHECK ("status" = 'linked' OR "customer_id" IS NOT NULL);

-- Customer search over name, e-mail and CVR in one expression.
CREATE INDEX "customers_search_idx" ON "customers" USING gin (
  ("name" || ' ' || coalesce("email"::text, '') || ' ' || coalesce("cvr"::text, '')) gin_trgm_ops
);

-- Customer pickers list everyone by name.
CREATE INDEX "customers_organization_id_name_idx" ON "customers" ("organization_id", "name");

ALTER TABLE "customers"
  ADD CONSTRAINT "customers_cvr_digits" CHECK ("cvr" ~ '^\d{8}$'),
  ADD CONSTRAINT "customers_ean_digits" CHECK ("ean" ~ '^\d{13}$'),
  ADD CONSTRAINT "customers_private_without_cvr"
    CHECK ("kind" <> 'private' OR ("cvr" IS NULL AND "ean" IS NULL)),
  ADD CONSTRAINT "customers_counters_non_negative"
    CHECK ("booking_count" >= 0 AND "revenue" >= 0 AND "open_invoices_total" >= 0);

-- Invoice search over number and customer name.
CREATE INDEX "invoices_search_idx" ON "invoices" USING gin (("number" || ' ' || "customer_name") gin_trgm_ops);

-- Outstanding and overdue totals: booked or sent invoices by due date.
CREATE INDEX "invoices_open_due_idx" ON "invoices" ("organization_id", "due_on")
  WHERE "status" IN ('booked', 'sent');

ALTER TABLE "invoices"
  ADD CONSTRAINT "invoices_due_after_issue" CHECK ("due_on" >= "issued_on"),
  ADD CONSTRAINT "invoices_amounts_non_negative"
    CHECK ("subtotal" >= 0 AND "vat" >= 0 AND "total" >= 0 AND "vat_rate_percent" >= 0),
  ADD CONSTRAINT "invoices_parties_are_objects"
    CHECK (jsonb_typeof("seller") = 'object' AND jsonb_typeof("buyer") = 'object');

ALTER TABLE "invoice_lines"
  ADD CONSTRAINT "invoice_lines_quantity_positive" CHECK ("quantity" > 0);

-- Resource pickers list the active resources by name.
CREATE INDEX "resources_active_name_idx" ON "resources" ("organization_id", "name") WHERE "active";

-- Product pickers list bookable products by name.
CREATE INDEX "products_bookable_name_idx" ON "products" ("organization_id", "name")
  WHERE "type" = 'bookable' AND "status" <> 'draft';

ALTER TABLE "product_addons"
  ADD CONSTRAINT "product_addons_not_self" CHECK ("product_id" <> "addon_id");

ALTER TABLE "organizations"
  ADD CONSTRAINT "organizations_invoice_sequence_non_negative" CHECK ("invoice_sequence" >= 0),
  ADD CONSTRAINT "organizations_bank_digits"
    CHECK (("bank_reg_number" IS NULL OR "bank_reg_number" ~ '^\d{4}$')
       AND ("bank_account_number" IS NULL OR "bank_account_number" ~ '^\d{1,10}$'));

ALTER TABLE "integrations"
  ADD CONSTRAINT "integrations_json_objects"
    CHECK (jsonb_typeof("settings") = 'object' AND jsonb_typeof("options") = 'object');
