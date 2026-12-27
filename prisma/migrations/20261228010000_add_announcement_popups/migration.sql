-- AlterEnum
ALTER TYPE "AnnouncementKind" ADD VALUE IF NOT EXISTS 'GIVEAWAY';

-- AlterTable
ALTER TABLE "Announcement"
  ADD COLUMN IF NOT EXISTS "showAsPopup" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "ctaLabel" VARCHAR(60),
  ADD COLUMN IF NOT EXISTS "ctaUrl" VARCHAR(500),
  ADD COLUMN IF NOT EXISTS "popupExpiresAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Announcement_isPublished_showAsPopup_updatedAt_idx"
  ON "Announcement"("isPublished", "showAsPopup", "updatedAt" DESC);
