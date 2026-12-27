import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { announcementInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";

export const dynamic = "force-dynamic";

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

  const parsed = announcementInputSchema.partial().safeParse(body);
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
    return NextResponse.json({ announcement });
  } catch {
    return NextResponse.json(
      { error: "Announcement not found." },
      { status: 404 }
    );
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
    await prisma.announcement.delete({ where: { id } });
    publishSiteUpdate("announcements_updated", null);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Announcement not found." },
      { status: 404 }
    );
  }
}
