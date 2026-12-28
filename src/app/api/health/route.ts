import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withNoStore } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return withNoStore(
      NextResponse.json({ status: "ok", database: "connected" })
    );
  } catch {
    return withNoStore(
      NextResponse.json(
        { status: "degraded", database: "unreachable" },
        { status: 503 }
      )
    );
  }
}
