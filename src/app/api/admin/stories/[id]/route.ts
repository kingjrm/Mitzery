import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adminStoryPatchSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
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

  return NextResponse.json({ story });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = adminStoryPatchSchema.safeParse(body);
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
    return NextResponse.json({ story });
  } catch {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    await prisma.storySubmission.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }
}
