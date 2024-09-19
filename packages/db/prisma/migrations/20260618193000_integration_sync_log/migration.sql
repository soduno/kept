-- CreateEnum
CREATE TYPE "integration_sync_kind" AS ENUM ('connected', 'synced', 'invoice_booked', 'sync_failed', 'disconnected');

-- AlterTable
ALTER TABLE "integrations" ADD COLUMN "key_hint" VARCHAR(4);

-- CreateTable
CREATE TABLE "integration_sync_entries" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "provider" "integration_provider" NOT NULL,
    "kind" "integration_sync_kind" NOT NULL,
    "detail" TEXT,
    "test" BOOLEAN NOT NULL DEFAULT false,
    "at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "integration_sync_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "integration_sync_entries_organization_id_id_idx" ON "integration_sync_entries"("organization_id", "id" DESC);

-- AddForeignKey
ALTER TABLE "integration_sync_entries" ADD CONSTRAINT "integration_sync_entries_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
