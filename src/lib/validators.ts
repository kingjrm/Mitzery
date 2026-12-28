import { z } from "zod";
import { AnnouncementKind, SocialPlatform } from "@prisma/client";
import {
  DEFAULT_MAX_STORY_LENGTH,
  MIN_STORY_LENGTH,
  MAX_CODENAME_LENGTH,
} from "@/lib/constants";

export { DEFAULT_MAX_STORY_LENGTH, MIN_STORY_LENGTH, MAX_CODENAME_LENGTH };

/**
 * Removes null bytes and dangerous ASCII control characters while preserving
 * tabs and line breaks so PostgreSQL UTF-8 storage never fails or corrupts.
 */
function stripUnsafeControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

function isSafeHttpUrlNoCreds(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export const storySubmissionSchema = z.object({
  codename: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(
      z
        .string()
        .min(1, "Please enter an anonymous codename.")
        .max(
          MAX_CODENAME_LENGTH,
          `Codename must be ${MAX_CODENAME_LENGTH} characters or less.`
        )
    ),
  story: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(
      z
        .string()
        .min(
          MIN_STORY_LENGTH,
          `Please share at least ${MIN_STORY_LENGTH} characters of your story.`
        )
        .max(8000, "Story is too long.")
    ),
  // Honeypot field — must stay empty for real visitors
  website: z.string().max(200).optional().default(""),
  // Timestamp (ms) when the form became interactive
  startedAt: z.number().finite().nonnegative().optional(),
});

export const adminStoryPatchSchema = z.object({
  isRead: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  adminNotes: z
    .string()
    .transform((v) => stripUnsafeControlChars(v))
    .pipe(z.string().max(4000))
    .nullable()
    .optional(),
});

export const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2_200_000, "Image is too large. Please use a smaller image (under ~1.5MB).")
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (value) => {
      if (!value) return true;
      // Allow safe base64 raster images (explicitly disallow SVG to prevent XSS)
      if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) {
        return true;
      }
      return isSafeHttpUrlNoCreds(value);
    },
    {
      message:
        "Image must be a valid https:// URL or an uploaded PNG/JPG/WebP/GIF image.",
    }
  );

export const announcementInputSchema = z.object({
  title: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().min(2, "Title is required.").max(140)),
  body: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().min(5, "Body is required.").max(3000)),
  kind: z.nativeEnum(AnnouncementKind).default(AnnouncementKind.ANNOUNCEMENT),
  eventDate: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable()
    .transform((v) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d;
    }),
  eventLocation: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().max(140))
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  isPublished: z.boolean().optional().default(true),
  isPinned: z.boolean().optional().default(false),
  showAsPopup: z.boolean().optional().default(false),
  imageUrl: safeImageUrlSchema,
  ctaLabel: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().max(60))
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  ctaUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (value) => (!value ? true : isSafeHttpUrlNoCreds(value)),
      { message: "CTA URL must start with https:// or http://" }
    ),
  popupExpiresAt: z
    .string()
    .trim()
    .max(40)
    .optional()
    .nullable()
    .transform((v) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d;
    }),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const safeUrlSchema = z
  .string()
  .trim()
  .url("Please enter a valid URL starting with https:// or http://")
  .max(500)
  .refine(isSafeHttpUrlNoCreds, {
    message: "Only standard http:// and https:// URLs are allowed.",
  });

export const socialLinkInputSchema = z.object({
  platform: z.nativeEnum(SocialPlatform).default(SocialPlatform.OTHER),
  label: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().min(2, "Label is required.").max(80)),
  handle: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().max(80))
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  description: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().max(220))
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  url: safeUrlSchema,
  isVisible: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const siteSettingsPatchSchema = z.object({
  submissionsEnabled: z.boolean().optional(),
  submissionsPausedMessage: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().min(5).max(500))
    .optional(),
  heroGreeting: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().min(2).max(120))
    .optional(),
  bannerMessage: z
    .string()
    .transform((v) => stripUnsafeControlChars(v).trim())
    .pipe(z.string().max(240))
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  maxStoryLength: z.number().int().min(500).max(8000).optional(),
});

export const loginCredentialsSchema = z.object({
  email: z.string().trim().email().max(180).toLowerCase(),
  password: z.string().min(1).max(200),
});
