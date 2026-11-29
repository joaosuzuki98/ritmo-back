ALTER TABLE "users" ADD COLUMN "cosmic_dust" INTEGER NOT NULL DEFAULT 0 CHECK ("cosmic_dust" >= 0);

CREATE TABLE "cosmic_wallets" (
    "user_id" TEXT NOT NULL PRIMARY KEY REFERENCES "users"("id"),
    "balance" INTEGER NOT NULL DEFAULT 0 CHECK ("balance" >= 0)
);

CREATE TABLE "cosmic_transactions" (
    "id" UUID NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL REFERENCES "users"("id"),
    "amount" INTEGER NOT NULL CHECK ("amount" <> 0),
    "kind" TEXT NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "request_hash" TEXT NOT NULL,
    "balance_after" INTEGER NOT NULL CHECK ("balance_after" >= 0),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "cosmic_transactions_user_id_idempotency_key_key" UNIQUE ("user_id", "idempotency_key")
);

CREATE INDEX "cosmic_transactions_user_id_created_at_idx" ON "cosmic_transactions"("user_id", "created_at");

CREATE TABLE "redeem_codes" (
    "id" UUID NOT NULL PRIMARY KEY,
    "code_hash" TEXT NOT NULL UNIQUE,
    "amount" INTEGER NOT NULL CHECK ("amount" > 0),
    "active" BOOLEAN NOT NULL DEFAULT TRUE,
    "max_uses" INTEGER NOT NULL DEFAULT 100 CHECK ("max_uses" BETWEEN 1 AND 100),
    "used_count" INTEGER NOT NULL DEFAULT 0 CHECK ("used_count" >= 0 AND "used_count" <= "max_uses"),
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "code_redemptions" (
    "id" UUID NOT NULL PRIMARY KEY,
    "code_id" UUID NOT NULL REFERENCES "redeem_codes"("id"),
    "user_id" TEXT NOT NULL REFERENCES "users"("id"),
    "transaction_id" UUID NOT NULL UNIQUE REFERENCES "cosmic_transactions"("id"),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "code_redemptions_code_id_user_id_key" UNIQUE ("code_id", "user_id")
);
