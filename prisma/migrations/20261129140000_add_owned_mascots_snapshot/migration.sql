ALTER TABLE "users" ADD COLUMN "owned_mascots_snapshot" TEXT NOT NULL DEFAULT '[]';

UPDATE "users" u SET "owned_mascots_snapshot" = (
    SELECT COALESCE(json_agg(m."mascot" ORDER BY m."mascot")::text, '[]')
    FROM "owned_mascots" m WHERE m."user_id" = u."id"
);
