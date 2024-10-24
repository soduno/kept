-- A booking holds one or more products, each line with its own period and quantity, and a
-- product's stock says how many can be out at once.

-- AlterTable
ALTER TABLE "products" ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 1;

-- A product's stock starts as the units of the resources it was booked through.
UPDATE "products" p
SET stock = greatest(coalesce((
  SELECT sum(r.quantity)
  FROM "product_resources" pr
  JOIN "resources" r ON r.id = pr.resource_id
  WHERE pr.product_id = p.id
), 1), 1);

ALTER TABLE "products" ADD CONSTRAINT "products_stock_non_negative" CHECK ("stock" >= 0);

-- CreateTable
CREATE TABLE "booking_lines" (
    "id" UUID NOT NULL,
    "booking_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3) NOT NULL,
    "blocked" tstzrange NOT NULL,
    "price_lines" JSONB NOT NULL DEFAULT '[]',
    "total" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "booking_lines_pkey" PRIMARY KEY ("id")
);

-- Every existing booking becomes one line. A linked event had no product, only a resource;
-- it takes the product booked through that resource. Stop rather than lose a booking.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "bookings" b
    WHERE b.product_id IS NULL
      AND NOT EXISTS (SELECT 1 FROM "product_resources" pr WHERE pr.resource_id = b.resource_id)
  ) THEN
    RAISE EXCEPTION 'A booking has no product and its resource belongs to none; give it one first';
  END IF;
END $$;

INSERT INTO "booking_lines" (
  id, booking_id, product_id, quantity, starts_at, ends_at, blocked, price_lines, total
)
SELECT
  b.id, b.id,
  coalesce(b.product_id, (
    SELECT pr.product_id FROM "product_resources" pr
    WHERE pr.resource_id = b.resource_id
    ORDER BY pr.position, pr.product_id
    LIMIT 1
  )),
  b.units, b.starts_at, b.ends_at, b.blocked, b.price_lines, b.total
FROM "bookings" b;

-- What moved to the lines leaves the booking, with the constraints on it.
ALTER TABLE "bookings"
  DROP CONSTRAINT "bookings_no_overlap",
  DROP CONSTRAINT "bookings_blocked_covers_booking",
  DROP CONSTRAINT "bookings_counts_positive",
  DROP CONSTRAINT "bookings_price_lines_is_array";

DROP INDEX "bookings_resource_blocked_idx";

ALTER TABLE "bookings" DROP CONSTRAINT "bookings_product_id_fkey";
ALTER TABLE "bookings" DROP CONSTRAINT "bookings_resource_id_fkey";

-- AlterTable
ALTER TABLE "bookings" DROP COLUMN "blocked",
DROP COLUMN "exclusive",
DROP COLUMN "price_lines",
DROP COLUMN "product_id",
DROP COLUMN "resource_id",
DROP COLUMN "units";

ALTER TABLE "bookings" ADD CONSTRAINT "bookings_participants_positive" CHECK ("participants" > 0);

-- CreateIndex
CREATE INDEX "booking_lines_booking_id_position_idx" ON "booking_lines"("booking_id", "position");

-- AddForeignKey
ALTER TABLE "booking_lines" ADD CONSTRAINT "booking_lines_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_lines" ADD CONSTRAINT "booking_lines_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

ALTER TABLE "booking_lines"
  ADD CONSTRAINT "booking_lines_time_ordered" CHECK ("ends_at" > "starts_at"),
  ADD CONSTRAINT "booking_lines_blocked_covers_line"
    CHECK ("blocked" @> tstzrange("starts_at", "ends_at", '[)')),
  ADD CONSTRAINT "booking_lines_quantity_positive" CHECK ("quantity" > 0),
  ADD CONSTRAINT "booking_lines_total_non_negative" CHECK ("total" >= 0),
  ADD CONSTRAINT "booking_lines_price_lines_is_array" CHECK (jsonb_typeof("price_lines") = 'array');

-- Availability and collisions: a product's lines whose time away overlaps a range.
CREATE INDEX "booking_lines_product_blocked_idx" ON "booking_lines" USING gist ("product_id", "blocked");
