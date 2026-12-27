import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = socialLinkInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid link fields." },
      { status: 400 }
    );
  }

  try {
    const socialLink = await prisma.socialLink.update({
      where: { id },
      data: {
        ...parsed.data,
        updatedById: session.user.id,
      },
    });
    publishSiteUpdate("socials_updated");
    return NextResponse.json({ socialLink });
  } catch {
    return NextResponse.json(
      { error: "Social link not found." },
      { status: 404 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    await prisma.socialLink.delete({ where: { id } });
    publishSiteUpdate("socials_updated");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Social link not found." },
      { status: 404 }
    );
  }
}
