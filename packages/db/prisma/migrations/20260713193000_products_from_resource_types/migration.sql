-- Products take everything that describes them from their resource type: field values in
-- `attributes`, a price per price unit of the type in `prices`. The columns that described a
-- product on its own are dropped; what they held is kept in `legacy` so nothing is lost.

CREATE TYPE "price_unit" AS ENUM ('hour', 'day', 'week', 'two_weeks', 'month');

ALTER TABLE "resource_types"
  ADD COLUMN "price_units" "price_unit"[] NOT NULL DEFAULT ARRAY['hour']::"price_unit"[],
  ADD COLUMN "min_rental_days" INTEGER NOT NULL DEFAULT 1;

UPDATE "resource_types"
SET "price_units" = CASE "rental_mode"
  WHEN 'daily' THEN ARRAY['day']::"price_unit"[]
  WHEN 'loan' THEN ARRAY['two_weeks']::"price_unit"[]
  ELSE ARRAY['hour']::"price_unit"[]
END;

ALTER TABLE "products"
  ADD COLUMN "resource_type_id" UUID,
  ADD COLUMN "attributes" JSONB NOT NULL DEFAULT '{}',
  ADD COLUMN "prices" JSONB NOT NULL DEFAULT '{}',
  ADD COLUMN "legacy" JSONB;

-- Everything but the columns that stay, so the old fields can still be read.
UPDATE "products" p
SET "legacy" = to_jsonb(p) - ARRAY[
  'id', 'organization_id', 'name', 'status', 'show_in_online_booking', 'tags',
  'accounting_providers', 'vat_class', 'created_at', 'updated_at',
  'resource_type_id', 'attributes', 'prices', 'legacy'
];

-- A product's type is the type of the first resource it was offered on ...
UPDATE "products" p
SET "resource_type_id" = (
  SELECT r."resource_type_id"
  FROM "product_resources" pr
  JOIN "resources" r ON r."id" = pr."resource_id"
  WHERE pr."product_id" = p."id"
  ORDER BY pr."position", r."id"
  LIMIT 1
);

-- ... or, offered on any resource, the organization's first type ...
UPDATE "products" p
SET "resource_type_id" = (
  SELECT t."id" FROM "resource_types" t
  WHERE t."organization_id" = p."organization_id"
  ORDER BY t."id"
  LIMIT 1
)
WHERE p."resource_type_id" IS NULL;

-- ... or, in an organization without types, a new one.
INSERT INTO "resource_types" ("id", "organization_id", "name", "updated_at")
SELECT gen_random_uuid(), p."organization_id", 'Produkter', now()
FROM "products" p
WHERE p."resource_type_id" IS NULL
GROUP BY p."organization_id";

UPDATE "products" p
SET "resource_type_id" = (
  SELECT t."id" FROM "resource_types" t
  WHERE t."organization_id" = p."organization_id"
  ORDER BY t."id"
  LIMIT 1
)
WHERE p."resource_type_id" IS NULL;

-- Hourly and daily prices carry over; the type then offers that price unit too.
UPDATE "products"
SET "prices" = jsonb_build_object(
  CASE "price_model" WHEN 'per_hour' THEN 'hour' ELSE 'day' END,
  "price"
)
WHERE "price" IS NOT NULL AND "price_model" IN ('per_hour', 'per_day');

UPDATE "resource_types" t
SET "price_units" = t."price_units" || u."unit"
FROM (VALUES ('hour'::"price_unit"), ('day'::"price_unit")) AS u("unit")
WHERE NOT (u."unit" = ANY (t."price_units"))
  AND EXISTS (
    SELECT 1 FROM "products" p
    WHERE p."resource_type_id" = t."id" AND p."prices" ? u."unit"::text
  );

-- The name and description become the values of the type's first text and long text fields.
UPDATE "products" p
SET "attributes" = p."attributes" || jsonb_build_object(field."key", p."name")
FROM (
  SELECT DISTINCT ON (t."id") t."id" AS "type_id", a.value ->> 'key' AS "key"
  FROM "resource_types" t, jsonb_array_elements(t."attributes") WITH ORDINALITY AS a(value, position)
  WHERE a.value ->> 'kind' = 'text'
  ORDER BY t."id", a.position
) field
WHERE field."type_id" = p."resource_type_id";

UPDATE "products" p
SET "attributes" = p."attributes" || jsonb_build_object(field."key", p."description")
FROM (
  SELECT DISTINCT ON (t."id") t."id" AS "type_id", a.value ->> 'key' AS "key"
  FROM "resource_types" t, jsonb_array_elements(t."attributes") WITH ORDINALITY AS a(value, position)
  WHERE a.value ->> 'kind' = 'long_text'
  ORDER BY t."id", a.position
) field
WHERE field."type_id" = p."resource_type_id" AND p."description" <> '';

ALTER TABLE "products" ALTER COLUMN "resource_type_id" SET NOT NULL;

ALTER TABLE "products" ADD CONSTRAINT "products_resource_type_id_fkey" FOREIGN KEY ("resource_type_id") REFERENCES "resource_types"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

CREATE INDEX "products_resource_type_id_idx" ON "products"("resource_type_id");

CREATE INDEX "products_attributes_idx" ON "products" USING GIN ("attributes" jsonb_path_ops);

ALTER TABLE "products"
  DROP COLUMN "description",
  DROP COLUMN "summary",
  DROP COLUMN "type",
  DROP COLUMN "virtual",
  DROP COLUMN "requires_confirmation",
  DROP COLUMN "price",
  DROP COLUMN "sale_price",
  DROP COLUMN "sale_starts_on",
  DROP COLUMN "sale_ends_on",
  DROP COLUMN "price_model",
  DROP COLUMN "prepayment",
  DROP COLUMN "sales_account_id",
  DROP COLUMN "sku",
  DROP COLUMN "barcode",
  DROP COLUMN "track_stock",
  DROP COLUMN "backorders",
  DROP COLUMN "duration_mode",
  DROP COLUMN "fixed_duration_minutes",
  DROP COLUMN "min_duration_minutes",
  DROP COLUMN "max_duration_minutes",
  DROP COLUMN "buffer_before_minutes",
  DROP COLUMN "buffer_after_minutes",
  DROP COLUMN "capacity",
  DROP COLUMN "lead_time_minutes",
  DROP COLUMN "horizon_days",
  DROP COLUMN "cancellation",
  DROP COLUMN "auto_assign_resource";

DROP TYPE "product_type";
DROP TYPE "price_model";
DROP TYPE "prepayment";
DROP TYPE "backorder_policy";
DROP TYPE "duration_mode";
DROP TYPE "cancellation_policy";
