CREATE TABLE "owned_mascots" (
    "user_id" TEXT NOT NULL REFERENCES "users"("id"),
    "mascot" TEXT NOT NULL CHECK ("mascot" IN ('mars', 'venus', 'sun')),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("user_id", "mascot")
);

-- Preserve mascots selected before ownership was introduced.
INSERT INTO "owned_mascots" ("user_id", "mascot")
SELECT "id", "mascot_type" FROM "users" WHERE "mascot_type" IN ('mars', 'venus', 'sun');
