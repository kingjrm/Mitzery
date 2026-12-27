import { prisma } from "@/lib/prisma";
import type { SocialPlatform } from "@prisma/client";

export interface PublicSiteSettings {
  submissionsEnabled: boolean;
  submissionsPausedMessage: string;
  heroGreeting: string;
  bannerMessage: string | null;
  maxStoryLength: number;
}

export interface PublicAnnouncement {
  id: string;
  title: string;
  body: string;
  kind: "ANNOUNCEMENT" | "EVENT" | "GIVEAWAY";
  eventDate: string | null;
  eventLocation: string | null;
  isPinned: boolean;
  showAsPopup: boolean;
  imageUrl: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  popupExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string | null;
  description: string | null;
  url: string;
  sortOrder: number;
}

export const FALLBACK_SETTINGS: PublicSiteSettings = {
  submissionsEnabled: true,
  submissionsPausedMessage:
    "The midnight mailbox is resting right now. Check back soon or drop by Discord, lovely dangos.",
  heroGreeting: "Hi, lovely dangos!",
  bannerMessage: null,
  maxStoryLength: 5000,
};

/**
 * Verified social links extracted directly from https://ln.ki/mitzuki.exe.
 * Used strictly as a read-only fallback if the database has not been seeded yet.
 */
export const VERIFIED_FALLBACK_SOCIALS: PublicSocialLink[] = [
  {
    id: "fallback-tiktok",
    platform: "TIKTOK",
    label: "TikTok",
    handle: "@mitzuki.exe",
    description: "Late-night storytelling, spooky threads, and cozy chaos.",
    url: "https://www.tiktok.com/@mitzuki.exe",
    sortOrder: 1,
  },
  {
    id: "fallback-instagram",
    platform: "INSTAGRAM",
    label: "Instagram",
    handle: "@mitzuki.exe",
    description: "Cosplay frames, behind-the-scenes sketches, and midnight snapshots.",
    url: "https://instagram.com/mitzuki.exe",
    sortOrder: 2,
  },
  {
    id: "fallback-discord",
    platform: "DISCORD",
    label: "Discord Server",
    handle: "Dango Community",
    description: "Our cozy lounge for watch nights, stories, and quiet company.",
    url: "https://discord.gg/yTuGHmDNgC",
    sortOrder: 3,
  },
  {
    id: "fallback-tipbox",
    platform: "TIP_BOX",
    label: "Dango Tip Box",
    handle: "Support Mitzuki",
    description: "Leave a little treat for the late-night lantern keeper.",
    url: "https://forms.gle/g6FuEm6uRUvTcEeR9",
    sortOrder: 4,
  },
  {
    id: "fallback-form",
    platform: "FORM",
    label: "Mitztery Form Archive",
    handle: "Original Google Form",
    description: "The original anonymous submission slip where our threads began.",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSdjCPt04cSzBC0FZWNAfTo5U9qi82qiCbxIMuMP9s62yktM-w/viewform?usp=header",
    sortOrder: 5,
  },
];

export async function getPublicSiteData(): Promise<{
  settings: PublicSiteSettings;
  announcements: PublicAnnouncement[];
  socialLinks: PublicSocialLink[];
}> {
  try {
    const [settingsRow, announcementsRows, socialRows] = await Promise.all([
      prisma.siteSetting.findUnique({ where: { id: "default" } }),
      prisma.announcement.findMany({
        where: { isPublished: true },
        orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          body: true,
          kind: true,
          eventDate: true,
          eventLocation: true,
          isPinned: true,
          showAsPopup: true,
          imageUrl: true,
          ctaLabel: true,
          ctaUrl: true,
          popupExpiresAt: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.socialLink.findMany({
        where: { isVisible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          platform: true,
          label: true,
          handle: true,
          description: true,
          url: true,
          sortOrder: true,
        },
      }),
    ]);

    return {
      settings: settingsRow
        ? {
            submissionsEnabled: settingsRow.submissionsEnabled,
            submissionsPausedMessage: settingsRow.submissionsPausedMessage,
            heroGreeting: settingsRow.heroGreeting,
            bannerMessage: settingsRow.bannerMessage,
            maxStoryLength: settingsRow.maxStoryLength,
          }
        : FALLBACK_SETTINGS,
      announcements: announcementsRows.map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        kind: item.kind,
        eventDate: item.eventDate ? item.eventDate.toISOString() : null,
        eventLocation: item.eventLocation,
        isPinned: item.isPinned,
        showAsPopup: item.showAsPopup,
        imageUrl: item.imageUrl,
        ctaLabel: item.ctaLabel,
        ctaUrl: item.ctaUrl,
        popupExpiresAt: item.popupExpiresAt ? item.popupExpiresAt.toISOString() : null,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
      socialLinks:
        socialRows.length > 0 ? socialRows : VERIFIED_FALLBACK_SOCIALS,
    };
  } catch {
    return {
      settings: FALLBACK_SETTINGS,
      announcements: [],
      socialLinks: VERIFIED_FALLBACK_SOCIALS,
    };
  }
}
