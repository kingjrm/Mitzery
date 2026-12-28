import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { announcementInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  safeIdSchema,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const MAX_ANNOUNCEMENT_BODY_BYTES = 2_500_000;

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!safeIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid announcement ID." },
      { status: 400 }
    );
  }

  const bodyResult = await parseJsonBody(req, MAX_ANNOUNCEMENT_BODY_BYTES);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = announcementInputSchema.partial().safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid fields." },
      { status: 400 }
    );
  }

  try {
    const announcement = await prisma.announcement.update({
      where: { id },
      data: parsed.data,
    });
    publishSiteUpdate(
      "announcements_updated",
      announcement.isPublished && announcement.showAsPopup ? announcement.id : null
    );
    return withNoStore(NextResponse.json({ announcement }));
  } catch (err) {
    return safeErrorResponse(
      "admin/announcements/[id]:PATCH",
      err,
      "Could not update announcement."
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!safeIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid announcement ID." },
      { status: 400 }
    );
  }

  try {
    await prisma.announcement.delete({ where: { id } });
    publishSiteUpdate("announcements_updated", null);
    return withNoStore(NextResponse.json({ ok: true }));
  } catch (err) {
    return safeErrorResponse(
      "admin/announcements/[id]:DELETE",
      err,
      "Could not delete announcement."
    );
  }
}
