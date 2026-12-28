import crypto from "crypto";
import { prisma } from "@/lib/prisma";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

const memoryFallback = new Map<string, { count: number; resetAt: number }>();

function getHmacSecret(): string {
  return (
    process.env.RATE_LIMIT_SECRET ||
    process.env.AUTH_SECRET ||
    "ephemeral-local-dev-salt-do-not-use-in-prod"
  );
}

/**
 * Produces a one-way keyed hash of a client identifier so raw IP addresses
 * are never stored in PostgreSQL or attached to story submissions.
 */
export function hashRateLimitKey(scope: string, identifier: string): string {
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(`${scope}:${identifier}`)
    .digest("hex");
}

export function getClientFingerprint(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const realIp = headers.get("x-real-ip");
  const ip = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
  return ip;
}

export async function checkRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const keyHash = hashRateLimitKey(scope, identifier);
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  try {
    const existing = await prisma.rateLimitBucket.findUnique({
      where: { keyHash },
    });

    if (!existing || existing.resetAt <= now) {
      return { allowed: true, remaining: limit, resetAt: nextReset };
    }

    const remaining = Math.max(0, limit - existing.count);
    return {
      allowed: remaining > 0,
      remaining,
      resetAt: existing.resetAt,
    };
  } catch {
    const nowMs = Date.now();
    const entry = memoryFallback.get(keyHash);
    if (!entry || entry.resetAt <= nowMs) {
      return { allowed: true, remaining: limit, resetAt: nextReset };
    }
    const remaining = Math.max(0, limit - entry.count);
    return {
      allowed: remaining > 0,
      remaining,
      resetAt: new Date(entry.resetAt),
    };
  }
}

export async function consumeRateLimit(
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const keyHash = hashRateLimitKey(scope, identifier);
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  try {
    // Opportunistic cleanup of expired buckets (~1 in 25 calls)
    if (Math.random() < 0.04) {
      await prisma.rateLimitBucket
        .deleteMany({ where: { resetAt: { lt: now } } })
        .catch(() => undefined);
    }

    const existing = await prisma.rateLimitBucket.findUnique({
      where: { keyHash },
    });

    if (!existing || existing.resetAt <= now) {
      const created = await prisma.rateLimitBucket.upsert({
        where: { keyHash },
        update: { count: 1, resetAt: nextReset },
        create: { keyHash, count: 1, resetAt: nextReset },
      });
      return {
        allowed: true,
        remaining: Math.max(0, limit - created.count),
        resetAt: created.resetAt,
      };
    }

    if (existing.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: existing.resetAt,
      };
    }

    const updated = await prisma.rateLimitBucket.update({
      where: { keyHash },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      remaining: Math.max(0, limit - updated.count),
      resetAt: updated.resetAt,
    };
  } catch {
    // Safe in-memory fallback if DB is briefly unreachable during dev
    const nowMs = Date.now();
    const entry = memoryFallback.get(keyHash);
    if (!entry || entry.resetAt <= nowMs) {
      memoryFallback.set(keyHash, { count: 1, resetAt: nowMs + windowMs });
      return { allowed: true, remaining: limit - 1, resetAt: nextReset };
    }
    if (entry.count >= limit) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: new Date(entry.resetAt),
      };
    }
    entry.count += 1;
    memoryFallback.set(keyHash, entry);
    return {
      allowed: true,
      remaining: Math.max(0, limit - entry.count),
      resetAt: new Date(entry.resetAt),
    };
  }
}

export async function resetRateLimit(
  scope: string,
  identifier: string
): Promise<void> {
  const keyHash = hashRateLimitKey(scope, identifier);
  memoryFallback.delete(keyHash);
  await prisma.rateLimitBucket.delete({ where: { keyHash } }).catch(() => undefined);
}
