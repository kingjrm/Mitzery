-- CreateEnum
CREATE TYPE "AnnouncementKind" AS ENUM ('ANNOUNCEMENT', 'EVENT');

-- CreateEnum
CREATE TYPE "SocialPlatform" AS ENUM ('DISCORD', 'INSTAGRAM', 'TIKTOK', 'TIP_BOX', 'FORM', 'YOUTUBE', 'TWITCH', 'OTHER');

-- CreateTable
CREATE TABLE "Owner" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL DEFAULT 'Mitzuki',
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'OWNER',
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Owner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorySubmission" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "codename" VARCHAR(80) NOT NULL,
    "story" TEXT NOT NULL,
    "contentHash" VARCHAR(64),
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StorySubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Announcement" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(140) NOT NULL,
    "body" TEXT NOT NULL,
    "kind" "AnnouncementKind" NOT NULL DEFAULT 'ANNOUNCEMENT',
    "eventDate" TIMESTAMP(3),
    "eventLocation" VARCHAR(140),
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "authorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Announcement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialLink" (
    "id" TEXT NOT NULL,
    "platform" "SocialPlatform" NOT NULL DEFAULT 'OTHER',
    "label" VARCHAR(80) NOT NULL,
    "handle" VARCHAR(80),
    "description" VARCHAR(220),
    "url" VARCHAR(500) NOT NULL,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "submissionsEnabled" BOOLEAN NOT NULL DEFAULT true,
    "submissionsPausedMessage" TEXT NOT NULL DEFAULT 'The midnight mailbox is resting right now. Check back soon or drop by Discord, lovely dangos.',
    "heroGreeting" VARCHAR(120) NOT NULL DEFAULT 'Hi, lovely dangos!',
    "bannerMessage" VARCHAR(240),
    "maxStoryLength" INTEGER NOT NULL DEFAULT 5000,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimitBucket" (
    "keyHash" VARCHAR(64) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("keyHash")
);

-- CreateIndex
CREATE UNIQUE INDEX "Owner_email_key" ON "Owner"("email");

-- CreateIndex
CREATE UNIQUE INDEX "StorySubmission_referenceCode_key" ON "StorySubmission"("referenceCode");

-- CreateIndex
CREATE INDEX "StorySubmission_createdAt_idx" ON "StorySubmission"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "StorySubmission_isRead_isArchived_idx" ON "StorySubmission"("isRead", "isArchived");

-- CreateIndex
CREATE INDEX "StorySubmission_isFeatured_isArchived_idx" ON "StorySubmission"("isFeatured", "isArchived");

-- CreateIndex
CREATE INDEX "StorySubmission_contentHash_createdAt_idx" ON "StorySubmission"("contentHash", "createdAt");

-- CreateIndex
CREATE INDEX "Announcement_isPublished_isPinned_sortOrder_createdAt_idx" ON "Announcement"("isPublished", "isPinned", "sortOrder", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "SocialLink_platform_url_key" ON "SocialLink"("platform", "url");

-- CreateIndex
CREATE INDEX "SocialLink_isVisible_sortOrder_idx" ON "SocialLink"("isVisible", "sortOrder");

-- CreateIndex
CREATE INDEX "RateLimitBucket_resetAt_idx" ON "RateLimitBucket"("resetAt");

-- AddForeignKey
ALTER TABLE "Announcement" ADD CONSTRAINT "Announcement_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Owner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SocialLink" ADD CONSTRAINT "SocialLink_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "Owner"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteSetting" ADD CONSTRAINT "SiteSetting_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "Owner"("id") ON DELETE SET NULL ON UPDATE CASCADE;
