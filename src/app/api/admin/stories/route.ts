import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const filter = searchParams.get("filter") || "active";
  const sort = searchParams.get("sort") || "newest";

  const where: Prisma.StorySubmissionWhereInput = {};

  if (filter === "unread") {
    where.isRead = false;
    where.isArchived = false;
  } else if (filter === "read") {
    where.isRead = true;
    where.isArchived = false;
  } else if (filter === "featured") {
    where.isFeatured = true;
    where.isArchived = false;
  } else if (filter === "archived") {
    where.isArchived = true;
  } else if (filter === "active") {
    where.isArchived = false;
  }

  if (q) {
    where.OR = [
      { codename: { contains: q, mode: "insensitive" } },
      { story: { contains: q, mode: "insensitive" } },
      { referenceCode: { contains: q, mode: "insensitive" } },
      { adminNotes: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.StorySubmissionOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "codename"
        ? { codename: "asc" }
        : { createdAt: "desc" };

  const [stories, totalCount, unreadCount, featuredCount, archivedCount] =
    await Promise.all([
      prisma.storySubmission.findMany({
        where,
        orderBy,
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
      }),
      prisma.storySubmission.count({ where: { isArchived: false } }),
      prisma.storySubmission.count({
        where: { isRead: false, isArchived: false },
      }),
      prisma.storySubmission.count({
        where: { isFeatured: true, isArchived: false },
      }),
      prisma.storySubmission.count({ where: { isArchived: true } }),
    ]);

  return NextResponse.json({
    stories,
    stats: {
      total: totalCount,
      unread: unreadCount,
      featured: featuredCount,
      archived: archivedCount,
    },
  });
}
