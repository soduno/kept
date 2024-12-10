-- AlterTable
ALTER TABLE "organizations" ADD COLUMN     "demo_expires_at" TIMESTAMPTZ(3);

-- CreateIndex
CREATE INDEX "organizations_demo_expires_at_idx" ON "organizations"("demo_expires_at");
