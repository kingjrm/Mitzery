import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireOwnerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const socialLinks = await prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ socialLinks });
}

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

  const parsed = socialLinkInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid link fields." },
      { status: 400 }
    );
  }

  try {
    const socialLink = await prisma.socialLink.create({
      data: {
        ...parsed.data,
        updatedById: session.user.id,
      },
    });
    publishSiteUpdate("socials_updated");
    return NextResponse.json({ socialLink }, { status: 201 });
  } catch (err) {
    const prismaErr = err as { code?: string };
    if (prismaErr?.code === "P2002") {
      return NextResponse.json(
        { error: "That platform and URL already exist." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Could not create social link." },
      { status: 500 }
    );
  }
}
