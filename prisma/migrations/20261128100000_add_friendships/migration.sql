CREATE TABLE "friendships" (
    "id" UUID NOT NULL,
    "sender_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "user_low" TEXT NOT NULL,
    "user_high" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "friendships_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "friendships_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "friendships_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "friendships_status_check" CHECK ("status" IN ('pending', 'accepted')),
    CONSTRAINT "friendships_pair_check" CHECK ("user_low" < "user_high" AND (("sender_id" = "user_low" AND "recipient_id" = "user_high") OR ("sender_id" = "user_high" AND "recipient_id" = "user_low")))
);
CREATE UNIQUE INDEX "friendships_user_low_user_high_key" ON "friendships"("user_low", "user_high");
CREATE INDEX "friendships_recipient_id_status_idx" ON "friendships"("recipient_id", "status");
CREATE INDEX "friendships_sender_id_status_idx" ON "friendships"("sender_id", "status");
