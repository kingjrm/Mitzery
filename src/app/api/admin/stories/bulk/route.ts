import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const bulkSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(200),
  action: z.enum(["mark_read", "mark_unread", "archive", "restore", "delete"]),
});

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

  const parsed = bulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bulk request." }, { status: 400 });
  }

  const { ids, action } = parsed.data;

  try {
    let resultCount = 0;
    if (action === "mark_read") {
      const r = await prisma.storySubmission.updateMany({
        where: { id: { in: ids } },
        data: { isRead: true },
      });
      resultCount = r.count;
    } else if (action === "mark_unread") {
      const r = await prisma.storySubmission.updateMany({
        where: { id: { in: ids } },
        data: { isRead: false },
      });
      resultCount = r.count;
    } else if (action === "archive") {
      const r = await prisma.storySubmission.updateMany({
        where: { id: { in: ids } },
        data: { isArchived: true },
      });
      resultCount = r.count;
    } else if (action === "restore") {
      const r = await prisma.storySubmission.updateMany({
        where: { id: { in: ids } },
        data: { isArchived: false },
      });
      resultCount = r.count;
    } else if (action === "delete") {
      const r = await prisma.storySubmission.deleteMany({
        where: { id: { in: ids } },
      });
      resultCount = r.count;
    }

    return NextResponse.json({ ok: true, affected: resultCount });
  } catch {
    return NextResponse.json(
      { error: "Bulk update failed." },
      { status: 500 }
    );
  }
}
