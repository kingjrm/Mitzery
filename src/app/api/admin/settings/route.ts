import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { siteSettingsPatchSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  try {
    const settings = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        submissionsEnabled: true,
        submissionsPausedMessage:
          "The midnight mailbox is resting right now. Check back soon or drop by Discord, lovely dangos.",
        heroGreeting: "Hi, lovely dangos!",
        maxStoryLength: 5000,
      },
    });

    return withNoStore(NextResponse.json({ settings }));
  } catch (err) {
    return safeErrorResponse(
      "admin/settings:GET",
      err,
      "Could not load site settings."
    );
  }
}

export async function PATCH(req: NextRequest) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const bodyResult = await parseJsonBody(req, 16 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = siteSettingsPatchSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings." },
      { status: 400 }
    );
  }

  try {
    const settings = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        ...parsed.data,
        updatedById: session.user.id,
      },
      create: {
        id: "default",
        submissionsEnabled: parsed.data.submissionsEnabled ?? true,
        submissionsPausedMessage:
          parsed.data.submissionsPausedMessage ??
          "The midnight mailbox is resting right now. Check back soon or drop by Discord, lovely dangos.",
        heroGreeting: parsed.data.heroGreeting ?? "Hi, lovely dangos!",
        bannerMessage: parsed.data.bannerMessage ?? null,
        maxStoryLength: parsed.data.maxStoryLength ?? 5000,
        updatedById: session.user.id,
      },
    });

    publishSiteUpdate("settings_updated");
    return withNoStore(NextResponse.json({ settings }));
  } catch (err) {
    return safeErrorResponse(
      "admin/settings:PATCH",
      err,
      "Could not save site settings."
    );
  }
}
