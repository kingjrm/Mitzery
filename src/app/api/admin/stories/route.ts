import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { safeErrorResponse, withNoStore } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const ALLOWED_FILTERS = new Set(["active", "unread", "read", "featured", "archived"]);
const ALLOWED_SORTS = new Set(["newest", "oldest", "codename"]);
const MAX_RESULTS = 250;

export async function GET(req: NextRequest) {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q")?.trim() || "").slice(0, 120);
    const rawFilter = searchParams.get("filter") || "active";
    const rawSort = searchParams.get("sort") || "newest";
    const filter = ALLOWED_FILTERS.has(rawFilter) ? rawFilter : "active";
    const sort = ALLOWED_SORTS.has(rawSort) ? rawSort : "newest";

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
    } else {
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
          take: MAX_RESULTS,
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

    return withNoStore(
      NextResponse.json({
        stories,
        stats: {
          total: totalCount,
          unread: unreadCount,
          featured: featuredCount,
          archived: archivedCount,
        },
      })
    );
  } catch (err) {
    return safeErrorResponse(
      "admin/stories:GET",
      err,
      "Could not load submissions right now."
    );
  }
}
