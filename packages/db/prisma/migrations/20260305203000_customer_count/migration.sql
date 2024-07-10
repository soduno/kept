-- AlterTable
ALTER TABLE "organizations" ADD COLUMN "customer_count" INTEGER NOT NULL DEFAULT 0;

-- The header shows how many customers there are; counted once here, then kept by the API.
UPDATE "organizations" SET "customer_count" = (
    SELECT count(*) FROM "customers" WHERE "customers"."organization_id" = "organizations"."id"
);
