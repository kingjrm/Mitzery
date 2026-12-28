import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/site-data";
import { safeErrorResponse, withNoStore } from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return withNoStore(NextResponse.json(data));
  } catch (err) {
    return safeErrorResponse(
      "public/site-data:GET",
      err,
      "Unable to load live site updates."
    );
  }
}
