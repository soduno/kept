-- AlterTable
ALTER TABLE "users" ADD COLUMN "activated_at" TIMESTAMPTZ(3);

-- Accounts made before activation existed keep signing in.
UPDATE "users" SET "activated_at" = "created_at";

-- CreateTable
CREATE TABLE "activation_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "used_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activation_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "activation_tokens_token_hash_key" ON "activation_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "activation_tokens_user_id_idx" ON "activation_tokens"("user_id");

-- AddForeignKey
ALTER TABLE "activation_tokens" ADD CONSTRAINT "activation_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Like reset tokens: looked up once by the unique hash, expiry checked in the consuming UPDATE.
ALTER TABLE "activation_tokens" ADD CONSTRAINT "activation_tokens_expiry_check" CHECK ("expires_at" > "created_at");
