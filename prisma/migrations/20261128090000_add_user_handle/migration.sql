ALTER TABLE "users" ADD COLUMN "handle" TEXT;

-- Existing accounts receive deterministic, unique handles without exposing email addresses.
WITH numbered AS (
    SELECT "id", row_number() OVER (ORDER BY "id") AS number FROM "users"
)
UPDATE "users" SET "handle" = 'ritmo_' || numbered.number::text
FROM numbered WHERE "users"."id" = numbered."id";

ALTER TABLE "users" ALTER COLUMN "handle" SET NOT NULL;
ALTER TABLE "users" ADD CONSTRAINT "users_handle_format_check"
    CHECK ("handle" ~ '^[a-z0-9_.]{3,30}$');
CREATE UNIQUE INDEX "users_handle_key" ON "users"("handle");

-- Make the backfill visible to clients with an existing sync cursor.
UPDATE "sync_states" SET "timestamp" = GREATEST(
    "timestamp" + 1, (EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::bigint
);
INSERT INTO "sync_changes" ("id", "user_id", "table_name", "record_id", "operation", "changed_at")
SELECT gen_random_uuid(), "user_id", 'users', "user_id", 'updated', "timestamp"
FROM "sync_states";
