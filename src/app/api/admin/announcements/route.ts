import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { announcementInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const MAX_ANNOUNCEMENT_BODY_BYTES = 2_500_000;

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      take: 200,
    });

    return withNoStore(NextResponse.json({ announcements }));
  } catch (err) {
    return safeErrorResponse(
      "admin/announcements:GET",
      err,
      "Could not load announcements."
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

  const bodyResult = await parseJsonBody(req, MAX_ANNOUNCEMENT_BODY_BYTES);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = announcementInputSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid announcement fields.",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const announcement = await prisma.announcement.create({
      data: {
        ...parsed.data,
        authorId: session.user.id,
      },
    });

    publishSiteUpdate(
      "announcements_updated",
      announcement.isPublished && announcement.showAsPopup ? announcement.id : null
    );

    return withNoStore(NextResponse.json({ announcement }, { status: 201 }));
  } catch (err) {
    return safeErrorResponse(
      "admin/announcements:POST",
      err,
      "Could not create announcement."
    );
  }
}
