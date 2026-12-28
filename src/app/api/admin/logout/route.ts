import { NextRequest, NextResponse } from "next/server";
import { assertSameOrigin, withNoStore } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const COOKIE_NAMES = [
  "__Secure-mitzuki.session-token",
  "mitzuki.session-token",
  "__Secure-authjs.session-token",
  "authjs.session-token",
  "__Host-authjs.csrf-token",
  "authjs.csrf-token",
  "__Secure-authjs.callback-url",
  "authjs.callback-url",
];

/**
 * Reliable owner sign-out endpoint that explicitly expires all Auth.js session
 * cookies across both production HTTPS and local HTTP environments.
 */
export async function POST(req: NextRequest) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const response = NextResponse.json({ ok: true, redirectTo: "/admin/login" });

  for (const name of COOKIE_NAMES) {
    const isSecure = name.startsWith("__Secure-") || name.startsWith("__Host-");
    response.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      expires: new Date(0),
      secure: isSecure || process.env.NODE_ENV === "production",
    });
  }

  return withNoStore(response);
}
