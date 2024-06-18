-- Case-insensitive e-mail (citext is a trusted extension; the DB owner can create it).
CREATE EXTENSION IF NOT EXISTS citext;

-- GiST support for plain columns, so the bookings exclusion constraint can combine
-- "same resource" with "overlapping tstzrange".
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "member_role" AS ENUM ('admin', 'staff', 'bookkeeper');

-- CreateEnum
CREATE TYPE "week_start" AS ENUM ('monday', 'sunday');

-- CreateEnum
CREATE TYPE "rental_mode" AS ENUM ('hourly', 'daily', 'loan');

-- CreateEnum
CREATE TYPE "unit_mode" AS ENUM ('unique', 'stock');

-- CreateEnum
CREATE TYPE "product_type" AS ENUM ('bookable', 'simple', 'variable', 'bundle', 'gift_card');

-- CreateEnum
CREATE TYPE "product_status" AS ENUM ('draft', 'published', 'private');

-- CreateEnum
CREATE TYPE "vat_class" AS ENUM ('standard', 'exempt');

-- CreateEnum
CREATE TYPE "price_model" AS ENUM ('per_booking', 'per_hour', 'per_participant', 'per_day');

-- CreateEnum
CREATE TYPE "prepayment" AS ENUM ('none', 'deposit', 'full');

-- CreateEnum
CREATE TYPE "backorder_policy" AS ENUM ('deny', 'notify');

-- CreateEnum
CREATE TYPE "duration_mode" AS ENUM ('fixed', 'customer');

-- CreateEnum
CREATE TYPE "cancellation_policy" AS ENUM ('free_until_48h', 'none');

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "cvr" CHAR(8),
    "address" TEXT,
    "postal_city" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" CITEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL DEFAULT '',
    "phone" TEXT,
    "avatar_url" TEXT,
    "password_hash" TEXT NOT NULL,
    "locale" VARCHAR(8) NOT NULL DEFAULT 'da',
    "time_zone" TEXT NOT NULL DEFAULT 'Europe/Copenhagen',
    "week_starts_on" "week_start" NOT NULL DEFAULT 'monday',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "memberships" (
    "user_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "role" "member_role" NOT NULL DEFAULT 'staff',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "memberships_pkey" PRIMARY KEY ("user_id","organization_id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "family" UUID NOT NULL,
    "user_agent" TEXT,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resource_types" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "rental_mode" "rental_mode" NOT NULL DEFAULT 'hourly',
    "unit_mode" "unit_mode" NOT NULL DEFAULT 'unique',
    "attributes" JSONB NOT NULL DEFAULT '[]',
    "default_duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "deposit" INTEGER,
    "turnaround_minutes" INTEGER NOT NULL DEFAULT 0,
    "resource_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "resource_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resources" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "resource_type_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "attributes" JSONB NOT NULL DEFAULT '{}',
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "summary" TEXT NOT NULL DEFAULT '',
    "type" "product_type" NOT NULL DEFAULT 'bookable',
    "status" "product_status" NOT NULL DEFAULT 'draft',
    "virtual" BOOLEAN NOT NULL DEFAULT false,
    "requires_confirmation" BOOLEAN NOT NULL DEFAULT false,
    "show_in_online_booking" BOOLEAN NOT NULL DEFAULT true,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "accounting_providers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "price" INTEGER,
    "sale_price" INTEGER,
    "sale_starts_on" DATE,
    "sale_ends_on" DATE,
    "vat_class" "vat_class" NOT NULL DEFAULT 'standard',
    "price_model" "price_model" NOT NULL DEFAULT 'per_booking',
    "prepayment" "prepayment" NOT NULL DEFAULT 'none',
    "sales_account_id" TEXT,
    "sku" TEXT NOT NULL DEFAULT '',
    "barcode" TEXT NOT NULL DEFAULT '',
    "track_stock" BOOLEAN NOT NULL DEFAULT false,
    "backorders" "backorder_policy" NOT NULL DEFAULT 'deny',
    "duration_mode" "duration_mode" NOT NULL DEFAULT 'fixed',
    "fixed_duration_minutes" INTEGER,
    "min_duration_minutes" INTEGER,
    "max_duration_minutes" INTEGER,
    "buffer_before_minutes" INTEGER NOT NULL DEFAULT 0,
    "buffer_after_minutes" INTEGER NOT NULL DEFAULT 0,
    "capacity" INTEGER,
    "lead_time_minutes" INTEGER NOT NULL DEFAULT 0,
    "horizon_days" INTEGER NOT NULL DEFAULT 180,
    "cancellation" "cancellation_policy" NOT NULL DEFAULT 'free_until_48h',
    "auto_assign_resource" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_resources" (
    "product_id" UUID NOT NULL,
    "resource_id" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_resources_pkey" PRIMARY KEY ("product_id","resource_id")
);

-- CreateTable
CREATE TABLE "product_categories" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_category_links" (
    "product_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,

    CONSTRAINT "product_category_links_pkey" PRIMARY KEY ("product_id","category_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "memberships_organization_id_idx" ON "memberships"("organization_id");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_family_idx" ON "refresh_tokens"("family");

-- CreateIndex
CREATE UNIQUE INDEX "resource_types_organization_id_name_key" ON "resource_types"("organization_id", "name");

-- CreateIndex
CREATE INDEX "resources_organization_id_resource_type_id_id_idx" ON "resources"("organization_id", "resource_type_id", "id" DESC);

-- CreateIndex
CREATE INDEX "products_organization_id_id_idx" ON "products"("organization_id", "id" DESC);

-- CreateIndex
CREATE INDEX "product_resources_resource_id_idx" ON "product_resources"("resource_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_categories_organization_id_name_key" ON "product_categories"("organization_id", "name");

-- CreateIndex
CREATE INDEX "product_category_links_category_id_idx" ON "product_category_links"("category_id");

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "memberships" ADD CONSTRAINT "memberships_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resource_types" ADD CONSTRAINT "resource_types_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resources" ADD CONSTRAINT "resources_resource_type_id_fkey" FOREIGN KEY ("resource_type_id") REFERENCES "resource_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_resources" ADD CONSTRAINT "product_resources_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_resources" ADD CONSTRAINT "product_resources_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_category_links" ADD CONSTRAINT "product_category_links_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_category_links" ADD CONSTRAINT "product_category_links_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "product_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Resource listings filter on attribute values (`attributes @> '{"genre":"Krimi"}'`).
CREATE INDEX "resources_attributes_idx" ON "resources" USING GIN ("attributes" jsonb_path_ops);

-- Attribute definitions are an array and values an object; the API validates the rest.
ALTER TABLE "resource_types"
  ADD CONSTRAINT "resource_types_attributes_is_array" CHECK (jsonb_typeof("attributes") = 'array'),
  ADD CONSTRAINT "resource_types_rules_non_negative" CHECK (
    "default_duration_minutes" > 0
    AND "turnaround_minutes" >= 0
    AND ("deposit" IS NULL OR "deposit" >= 0)
  ),
  ADD CONSTRAINT "resource_types_resource_count_non_negative" CHECK ("resource_count" >= 0);

ALTER TABLE "resources"
  ADD CONSTRAINT "resources_attributes_is_object" CHECK (jsonb_typeof("attributes") = 'object'),
  ADD CONSTRAINT "resources_quantity_positive" CHECK ("quantity" > 0);

-- Money is øre and never negative; a sale ends after it starts.
ALTER TABLE "products"
  ADD CONSTRAINT "products_prices_non_negative" CHECK (
    ("price" IS NULL OR "price" >= 0) AND ("sale_price" IS NULL OR "sale_price" >= 0)
  ),
  ADD CONSTRAINT "products_sale_period_ordered" CHECK (
    "sale_starts_on" IS NULL OR "sale_ends_on" IS NULL OR "sale_starts_on" <= "sale_ends_on"
  );
