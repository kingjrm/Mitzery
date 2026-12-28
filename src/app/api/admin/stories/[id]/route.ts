import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adminStoryPatchSchema } from "@/lib/validators";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  safeIdSchema,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!safeIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid story ID." }, { status: 400 });
  }

  try {
    const story = await prisma.storySubmission.findUnique({
      where: { id },
      select: {
        id: true,
        referenceCode: true,
        codename: true,
        story: true,
        isRead: true,
        isFeatured: true,
        isArchived: true,
        adminNotes: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!story) {
      return NextResponse.json({ error: "Story not found." }, { status: 404 });
    }

    return withNoStore(NextResponse.json({ story }));
  } catch (err) {
    return safeErrorResponse(
      "admin/stories/[id]:GET",
      err,
      "Could not load story."
    );
  }
}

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
    return NextResponse.json({ error: "Invalid story ID." }, { status: 400 });
  }

  const bodyResult = await parseJsonBody(req, 32 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = adminStoryPatchSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update fields.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const story = await prisma.storySubmission.update({
      where: { id },
      data: parsed.data,
      select: {
        id: true,
        referenceCode: true,
        codename: true,
        story: true,
        isRead: true,
        isFeatured: true,
        isArchived: true,
        adminNotes: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return withNoStore(NextResponse.json({ story }));
  } catch (err) {
    return safeErrorResponse(
      "admin/stories/[id]:PATCH",
      err,
      "Could not update story."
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
    return NextResponse.json({ error: "Invalid story ID." }, { status: 400 });
  }

  try {
    await prisma.storySubmission.delete({ where: { id } });
    return withNoStore(NextResponse.json({ ok: true }));
  } catch (err) {
    return safeErrorResponse(
      "admin/stories/[id]:DELETE",
      err,
      "Could not delete story."
    );
  }
}
