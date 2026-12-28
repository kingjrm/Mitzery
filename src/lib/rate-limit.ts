import crypto from "crypto";
import { prisma } from "@/lib/prisma";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

const memoryFallback = new Map<string, { count: number; resetAt: number }>();
const MAX_MEMORY_ENTRIES = 10_000;

let ephemeralSalt: string | null = null;

function getHmacSecret(): string {
  const configured =
    process.env.RATE_LIMIT_SECRET?.trim() || process.env.AUTH_SECRET?.trim();
  if (configured) {
    return configured;
  }

  // Never fall back to a hardcoded static string in source code.
  if (!ephemeralSalt) {
    if (process.env.NODE_ENV === "production") {
      console.warn(
        "[rate-limit] Neither RATE_LIMIT_SECRET nor AUTH_SECRET is set; using process-local CSPRNG salt."
      );
    }
    ephemeralSalt = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralSalt;
}

/**
 * Produces a one-way keyed hash of a client identifier so raw IP addresses
 * are never stored in PostgreSQL or attached to story submissions.
 */
export function hashRateLimitKey(scope: string, identifier: string): string {
  const safeScope = scope.slice(0, 64);
  const safeIdentifier = identifier.slice(0, 128);
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(`${safeScope}:${safeIdentifier}`)
    .digest("hex");
}

export function getClientFingerprint(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const realIp = headers.get("x-real-ip");
  const raw = forwarded?.split(",")[0]?.trim() || realIp?.trim() || "unknown";
  // Strip unexpected characters and bound length to prevent cache/key inflation
  const cleaned = raw.replace(/[^a-fA-F0-9.:]/g, "").slice(0, 64);
  return cleaned || "unknown";
}

function pruneMemoryFallback(nowMs: number) {
  if (memoryFallback.size < MAX_MEMORY_ENTRIES) return;
  for (const [key, entry] of memoryFallback.entries()) {
    if (entry.resetAt <= nowMs) {
      memoryFallback.delete(key);
    }
  }
  // Hard cap fallback map if still full under extreme traffic
  if (memoryFallback.size >= MAX_MEMORY_ENTRIES) {
    memoryFallback.clear();
  }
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
    // Safe bounded in-memory fallback if DB is briefly unreachable
    const nowMs = Date.now();
    pruneMemoryFallback(nowMs);
    const entry = memoryFallback.get(keyHash);
    if (!entry || entry.resetAt <= nowMs) {
      memoryFallback.set(keyHash, { count: 1, resetAt: nowMs + windowMs });
      return { allowed: true, remaining: Math.max(0, limit - 1), resetAt: nextReset };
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
