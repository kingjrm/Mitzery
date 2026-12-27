import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { announcementInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const announcements = await prisma.announcement.findMany({
    orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ announcements });
}

export async function POST(req: NextRequest) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = announcementInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Invalid announcement fields.",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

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

  return NextResponse.json({ announcement }, { status: 201 });
}
