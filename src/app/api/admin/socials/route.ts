import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  try {
    const socialLinks = await prisma.socialLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      take: 100,
    });

    return withNoStore(NextResponse.json({ socialLinks }));
  } catch (err) {
    return safeErrorResponse(
      "admin/socials:GET",
      err,
      "Could not load social links."
    );
  }
}

export async function POST(req: NextRequest) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const bodyResult = await parseJsonBody(req, 32 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = socialLinkInputSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid link fields." },
      { status: 400 }
    );
  }

  try {
    const socialLink = await prisma.socialLink.create({
      data: {
        ...parsed.data,
        updatedById: session.user.id,
      },
    });
    publishSiteUpdate("socials_updated");
    return withNoStore(NextResponse.json({ socialLink }, { status: 201 }));
  } catch (err) {
    return safeErrorResponse(
      "admin/socials:POST",
      err,
      "Could not create social link."
    );
  }
}
