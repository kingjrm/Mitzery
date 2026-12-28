import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const safeIdSchema = z
  .string()
  .trim()
  .min(1, "Invalid identifier.")
  .max(64, "Invalid identifier.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid identifier.");

export function getPrismaErrorCode(err: unknown): string | null {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return null;
}

/**
 * Safely parses a JSON request body with an explicit byte-size cap so
 * oversized payloads cannot exhaust server memory.
 */
export async function parseJsonBody(
  req: Request,
  maxBytes = 64 * 1024
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const contentLength = req.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request payload is too large." },
          { status: 413 }
        ),
      };
    }
  }

  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw, "utf8") > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request payload is too large." },
          { status: 413 }
        ),
      };
    }
    if (!raw.trim()) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request body is empty." },
          { status: 400 }
        ),
      };
    }
    return { ok: true, data: JSON.parse(raw) as unknown };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      ),
    };
  }
}

/**
 * Defense-in-depth CSRF protection: rejects cross-origin browser requests
 * on state-changing routes when an Origin header is supplied.
 */
export function assertSameOrigin(req: NextRequest): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser clients / same-origin requests that omit Origin still pass session auth
    return null;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const allowedHosts = new Set<string>();

    const host = req.headers.get("host");
    const forwardedHost = req.headers.get("x-forwarded-host");
    if (host) allowedHosts.add(host.split(",")[0].trim().toLowerCase());
    if (forwardedHost) {
      allowedHosts.add(forwardedHost.split(",")[0].trim().toLowerCase());
    }

    for (const envUrl of [process.env.NEXT_PUBLIC_SITE_URL, process.env.AUTH_URL]) {
      if (!envUrl) continue;
      try {
        allowedHosts.add(new URL(envUrl).host.toLowerCase());
      } catch {
        // ignore invalid env URL
      }
    }

    if (allowedHosts.size > 0 && !allowedHosts.has(originHost)) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 }
      );
    }

    return null;
  } catch {
    return NextResponse.json(
      { error: "Invalid Origin header." },
      { status: 403 }
    );
  }
}

/**
 * Converts unexpected server/Prisma errors into clean HTTP responses
 * without ever leaking stack traces, SQL, or internal schema details.
 */
export function safeErrorResponse(
  context: string,
  err: unknown,
  fallbackMessage = "Something went wrong. Please try again."
): NextResponse {
  const code = getPrismaErrorCode(err);

  if (code === "P2025") {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }
  if (code === "P2002") {
    return NextResponse.json(
      { error: "A record with that value already exists." },
      { status: 409 }
    );
  }
  if (code === "P2003" || code === "P2023" || code === "P2000") {
    return NextResponse.json(
      { error: "Invalid input value provided." },
      { status: 400 }
    );
  }
  if (code === "P1001" || code === "P1002" || code === "P1008" || code === "P1017") {
    console.error(`[${context}] Database connectivity issue (${code})`);
    return NextResponse.json(
      { error: "Database is temporarily unavailable. Please try again shortly." },
      { status: 503 }
    );
  }

  console.error(`[${context}] Unexpected error${code ? ` (${code})` : ""}`);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

export function withNoStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  response.headers.set("Pragma", "no-cache");
  return response;
}
