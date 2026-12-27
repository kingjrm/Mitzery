import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPublicSiteData();
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
    },
  });
}
