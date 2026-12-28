import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storySubmissionSchema } from "@/lib/validators";
import {
  checkRateLimit,
  consumeRateLimit,
  getClientFingerprint,
} from "@/lib/rate-limit";
import {
  generateReferenceCode,
  hashStoryContent,
} from "@/lib/security";
import {
  assertSameOrigin,
  getPrismaErrorCode,
  parseJsonBody,
  safeErrorResponse,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const DAILY_SUBMISSION_LIMIT = 3;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const BURST_LIMIT_PER_WINDOW = 10;
const BURST_WINDOW_MS = 2 * 60 * 1000; // 2 minutes
const DUPLICATE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes
const MIN_ELAPSED_MS = 2500;
const MAX_STORY_BODY_BYTES = 32 * 1024;

function formatResetCountdown(resetAt: Date): string {
  const diffMs = Math.max(60_000, resetAt.getTime() - Date.now());
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const minutes = Math.ceil((diffMs % (60 * 60 * 1000)) / 60_000);
  if (hours >= 1) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
}

/**
 * Returns ONLY the caller's anonymous remaining daily quota (never any stories).
 */
export async function GET(req: NextRequest) {
  try {
    const fingerprint = getClientFingerprint(req.headers);
    const daily = await checkRateLimit(
      "story_submit_daily",
      fingerprint,
      DAILY_SUBMISSION_LIMIT,
      DAILY_WINDOW_MS
    );

    return withNoStore(
      NextResponse.json({
        dailyLimit: DAILY_SUBMISSION_LIMIT,
        remainingToday: daily.remaining,
        resetAt: daily.allowed ? null : daily.resetAt.toISOString(),
      })
    );
  } catch (err) {
    return safeErrorResponse(
      "stories:GET",
      err,
      "Unable to check daily limit right now."
    );
  }
}

export async function POST(req: NextRequest) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const bodyResult = await parseJsonBody(req, MAX_STORY_BODY_BYTES);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = storySubmissionSchema.safeParse(bodyResult.data);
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
        dailyLimit: DAILY_SUBMISSION_LIMIT,
        remainingToday: DAILY_SUBMISSION_LIMIT - 1,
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

  // Raw IP is never stored — both checks use one-way HMAC hashes in RateLimitBucket
  const fingerprint = getClientFingerprint(req.headers);

  // 1) Short burst protection against rapid automated spam
  const burst = await consumeRateLimit(
    "story_submit_burst",
    fingerprint,
    BURST_LIMIT_PER_WINDOW,
    BURST_WINDOW_MS
  );
  if (!burst.allowed) {
    return NextResponse.json(
      {
        error: "Slow down a little, lovely dango. Please try again in a minute.",
      },
      { status: 429 }
    );
  }

  // 2) Strict 3-submissions-per-day check (read-only so invalid/duplicate attempts don't waste a slot)
  const dailyCheck = await checkRateLimit(
    "story_submit_daily",
    fingerprint,
    DAILY_SUBMISSION_LIMIT,
    DAILY_WINDOW_MS
  );
  if (!dailyCheck.allowed) {
    const waitLabel = formatResetCountdown(dailyCheck.resetAt);
    return NextResponse.json(
      {
        error: `You've reached the daily limit of ${DAILY_SUBMISSION_LIMIT} submissions to keep the mailbox spam-free. You can submit again in about ${waitLabel}.`,
        code: "DAILY_LIMIT_REACHED",
        dailyLimit: DAILY_SUBMISSION_LIMIT,
        remainingToday: 0,
        resetAt: dailyCheck.resetAt.toISOString(),
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(
              1,
              Math.ceil((dailyCheck.resetAt.getTime() - Date.now()) / 1000)
            )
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
        if (getPrismaErrorCode(err) !== "P2002" || attempt === 2) {
          throw err;
        }
      }
    }

    if (!created) {
      throw new Error("Could not generate a unique reference code.");
    }

    // Consume 1 of the visitor's 3 daily slots only after the story is safely saved
    const consumedDaily = await consumeRateLimit(
      "story_submit_daily",
      fingerprint,
      DAILY_SUBMISSION_LIMIT,
      DAILY_WINDOW_MS
    );

    return withNoStore(
      NextResponse.json(
        {
          ok: true,
          referenceCode: created.referenceCode,
          createdAt: created.createdAt.toISOString(),
          dailyLimit: DAILY_SUBMISSION_LIMIT,
          remainingToday: consumedDaily.remaining,
          resetAt:
            consumedDaily.remaining === 0
              ? consumedDaily.resetAt.toISOString()
              : null,
        },
        { status: 201 }
      )
    );
  } catch (error) {
    return safeErrorResponse(
      "stories:POST",
      error,
      "We could not slip your letter into the mailbox right now. Please try again in a moment."
    );
  }
}
