-- A product created as an item in an accounting system keeps the item's id there.
ALTER TYPE "integration_sync_kind" ADD VALUE 'product_created' AFTER 'invoice_booked';

ALTER TABLE "products" ADD COLUMN "accounting_ids" JSONB NOT NULL DEFAULT '{}';
