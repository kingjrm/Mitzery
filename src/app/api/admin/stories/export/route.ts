import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { escapeCsvCell } from "@/lib/security";
import { safeErrorResponse, withNoStore } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

const MAX_EXPORT_ROWS = 5000;

export async function GET(req: NextRequest) {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const includeArchived = searchParams.get("includeArchived") === "true";

    const stories = await prisma.storySubmission.findMany({
      where: includeArchived ? {} : { isArchived: false },
      orderBy: { createdAt: "desc" },
      take: MAX_EXPORT_ROWS,
      select: {
        referenceCode: true,
        codename: true,
        story: true,
        isRead: true,
        isFeatured: true,
        isArchived: true,
        adminNotes: true,
        createdAt: true,
      },
    });

    const headers = [
      "Reference Code",
      "Submitted At (ISO)",
      "Anonymous Codename",
      "Story",
      "Read",
      "Featured",
      "Archived",
      "Private Notes",
    ];

    const rows = stories.map((s) =>
      [
        escapeCsvCell(s.referenceCode),
        escapeCsvCell(s.createdAt.toISOString()),
        escapeCsvCell(s.codename),
        escapeCsvCell(s.story),
        escapeCsvCell(s.isRead ? "Yes" : "No"),
        escapeCsvCell(s.isFeatured ? "Yes" : "No"),
        escapeCsvCell(s.isArchived ? "Yes" : "No"),
        escapeCsvCell(s.adminNotes ?? ""),
      ].join(",")
    );

    // Prefix UTF-8 BOM for clean Excel display of kaomoji & Tagalog characters
    const csv =
      "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="mitztery-confessions-${dateStamp}.csv"`,
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return safeErrorResponse(
      "admin/stories/export:GET",
      err,
      "Could not export stories right now."
    );
  }
}
