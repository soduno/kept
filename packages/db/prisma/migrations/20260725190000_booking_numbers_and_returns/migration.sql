-- AlterTable
ALTER TABLE "organizations" ADD COLUMN "booking_sequence" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN "number" INTEGER,
ADD COLUMN "returnable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "returned_at" TIMESTAMPTZ(3);

-- Existing customer bookings are numbered in the order they were made, from 1001 per
-- organization like new ones, and the sequence continues after the highest.
WITH numbered AS (
  SELECT id, 1000 + row_number() OVER (PARTITION BY organization_id ORDER BY created_at, id) AS number
  FROM "bookings"
  WHERE status <> 'linked'
)
UPDATE "bookings" b SET number = numbered.number FROM numbered WHERE numbered.id = b.id;

UPDATE "organizations" o
SET booking_sequence = coalesce((SELECT max(number) FROM "bookings" WHERE organization_id = o.id), 1000);

-- Daily and loan rentals are handed back. Those already over are taken as returned on time,
-- since nobody could register a return before now.
UPDATE "bookings" b
SET returnable = true,
    returned_at = CASE WHEN b.ends_at < now() THEN b.ends_at END
FROM "resources" r
JOIN "resource_types" rt ON rt.id = r.resource_type_id
WHERE r.id = b.resource_id AND rt.rental_mode IN ('daily', 'loan') AND b.status <> 'linked';

-- CreateIndex
CREATE UNIQUE INDEX "bookings_organization_id_number_key" ON "bookings"("organization_id", "number");

-- The period overview: an organization's bookings that overlap a range of days.
CREATE INDEX "bookings_organization_id_period_idx" ON "bookings"
  USING gist ("organization_id", tstzrange("starts_at", "ends_at"));

-- Overdue returns: only rentals still out, so the index stays small.
CREATE INDEX "bookings_organization_id_overdue_idx" ON "bookings"("organization_id", "ends_at")
  WHERE "returnable" AND "returned_at" IS NULL AND "status" <> 'cancelled';
