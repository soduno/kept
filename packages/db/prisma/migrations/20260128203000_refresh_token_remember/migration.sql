-- AlterTable
ALTER TABLE "refresh_tokens" ADD COLUMN     "remember" BOOLEAN NOT NULL DEFAULT false;

-- The sessions list and "log out everywhere" read a user's live tokens only; revoked ones pile up
-- with every rotation, so index just the live ones (Prisma can't express a partial index).
CREATE INDEX "refresh_tokens_active_idx" ON "refresh_tokens"("user_id") WHERE "revoked_at" IS NULL;
