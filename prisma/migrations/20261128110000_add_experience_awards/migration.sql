CREATE TABLE "experience_awards" (
    "user_id" TEXT NOT NULL,
    "habit_id" TEXT NOT NULL,
    "date" BIGINT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "experience_awards_pkey" PRIMARY KEY ("habit_id", "date"),
    CONSTRAINT "experience_awards_user_id_fkey" FOREIGN KEY ("user_id")
        REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "experience_awards_user_id_idx" ON "experience_awards"("user_id");
CREATE INDEX "users_total_points_id_idx" ON "users"("total_points" DESC, "id" ASC);
CREATE INDEX "completion_records_habit_id_date_updated_at_id_idx"
    ON "completion_records"("habit_id", "date", "updated_at" DESC, "id" DESC);

-- Match the latest completion for each habit and stored day, including
-- incomplete records so older duplicate completions do not earn XP.
INSERT INTO "experience_awards" ("user_id", "habit_id", "date", "active")
SELECT "user_id", "habit_id", "date", "status" = 'completed'
FROM (
    SELECT DISTINCT ON (c."habit_id", c."date")
        h."user_id", c."habit_id", c."date", c."status"
    FROM "completion_records" c
    JOIN "habits" h ON h."id" = c."habit_id"
    ORDER BY c."habit_id", c."date", c."updated_at" DESC, c."id" DESC
) latest;

UPDATE "users" u SET "total_points" = (
    SELECT COUNT(*) * 10 FROM "experience_awards" a
    WHERE a."user_id" = u."id" AND a."active"
);

UPDATE "sync_states" SET "timestamp" = GREATEST(
    "timestamp" + 1, (EXTRACT(EPOCH FROM clock_timestamp()) * 1000)::bigint
);
INSERT INTO "sync_changes" ("id", "user_id", "table_name", "record_id", "operation", "changed_at")
SELECT gen_random_uuid(), "user_id", 'users', "user_id", 'updated', "timestamp"
FROM "sync_states";
