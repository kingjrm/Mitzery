import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storySubmissionSchema } from "@/lib/validators";
import {
  consumeRateLimit,
  getClientFingerprint,
} from "@/lib/rate-limit";
import {
  generateReferenceCode,
  hashStoryContent,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const SUBMIT_LIMIT_PER_WINDOW = 6;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes
const MIN_ELAPSED_MS = 2500;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = storySubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const firstError =
      parsed.error.issues[0]?.message || "Please check your submission fields.";
    return NextResponse.json(
      { error: firstError, issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { codename, story, website, startedAt } = parsed.data;

  // Honeypot trap: pretend success quietly to avoid tipping off bots
  if (website && website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        referenceCode: generateReferenceCode(),
        createdAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  }

  // Timing trap for instant automated posts
  if (typeof startedAt === "number") {
    const elapsed = Date.now() - startedAt;
    if (elapsed >= 0 && elapsed < MIN_ELAPSED_MS) {
      return NextResponse.json(
        { error: "Please take a moment before sealing your letter." },
        { status: 429 }
      );
    }
  }

  // Rate limiting using HMAC-hashed client fingerprint (raw IP is never stored)
  const fingerprint = getClientFingerprint(req.headers);
  const rate = await consumeRateLimit(
    "story_submit",
    fingerprint,
    SUBMIT_LIMIT_PER_WINDOW,
    SUBMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "You have sent several letters recently. Please pause for a few minutes before sending another.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(1, Math.ceil((rate.resetAt.getTime() - Date.now()) / 1000))
          ),
        },
      }
    );
  }

  // Respect owner's submissions toggle and configured max length
  const settings = await prisma.siteSetting
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  if (settings && !settings.submissionsEnabled) {
    return NextResponse.json(
      {
        error: settings.submissionsPausedMessage,
        code: "SUBMISSIONS_PAUSED",
      },
      { status: 403 }
    );
  }

  const maxStoryLength = settings?.maxStoryLength ?? 5000;
  if (story.length > maxStoryLength) {
    return NextResponse.json(
      {
        error: `Please keep your story within ${maxStoryLength.toLocaleString()} characters.`,
      },
      { status: 400 }
    );
  }

  // Duplicate submission guard within the last 30 minutes
  const contentHash = hashStoryContent(codename, story);
  const duplicateSince = new Date(Date.now() - DUPLICATE_WINDOW_MS);
  const recentDuplicate = await prisma.storySubmission
    .findFirst({
      where: {
        contentHash,
        createdAt: { gte: duplicateSince },
      },
      select: { id: true, referenceCode: true, createdAt: true },
    })
    .catch(() => null);

  if (recentDuplicate) {
    return NextResponse.json(
      {
        error:
          "This exact letter was already received recently. Your story is safely tucked inside the box.",
        code: "DUPLICATE_SUBMISSION",
        referenceCode: recentDuplicate.referenceCode,
      },
      { status: 409 }
    );
  }

  try {
    let created: { referenceCode: string; createdAt: Date } | null = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const referenceCode = generateReferenceCode();
      try {
        created = await prisma.storySubmission.create({
          data: {
            referenceCode,
            codename,
            story,
            contentHash,
          },
          select: {
            referenceCode: true,
            createdAt: true,
          },
        });
        break;
      } catch (err) {
        const prismaErr = err as { code?: string };
        if (prismaErr?.code !== "P2002" || attempt === 2) {
          throw err;
        }
      }
    }

    if (!created) {
      throw new Error("Could not generate a unique reference code.");
    }

    return NextResponse.json(
      {
        ok: true,
        referenceCode: created.referenceCode,
        createdAt: created.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Story submission error:", error);
    return NextResponse.json(
      {
        error:
          "We could not slip your letter into the mailbox right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
