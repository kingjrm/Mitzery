import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { siteSettingsPatchSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  publishSiteUpdate("settings_updated");
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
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

  const parsed = siteSettingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings." },
      { status: 400 }
    );
  }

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
  return NextResponse.json({ settings });
}
