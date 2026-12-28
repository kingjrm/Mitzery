import { NextRequest, NextResponse } from "next/server";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { socialLinkInputSchema } from "@/lib/validators";
import { publishSiteUpdate } from "@/lib/realtime";
import {
  assertSameOrigin,
  parseJsonBody,
  safeErrorResponse,
  safeIdSchema,
  withNoStore,
} from "@/lib/api-errors";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!safeIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid social link ID." },
      { status: 400 }
    );
  }

  const bodyResult = await parseJsonBody(req, 32 * 1024);
  if (!bodyResult.ok) return bodyResult.response;

  const parsed = socialLinkInputSchema.partial().safeParse(bodyResult.data);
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
    return withNoStore(NextResponse.json({ socialLink }));
  } catch (err) {
    return safeErrorResponse(
      "admin/socials/[id]:PATCH",
      err,
      "Could not update social link."
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const session = await requireOwnerSession();
  if (!session) {
    return withNoStore(
      NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!safeIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid social link ID." },
      { status: 400 }
    );
  }

  try {
    await prisma.socialLink.delete({ where: { id } });
    publishSiteUpdate("socials_updated");
    return withNoStore(NextResponse.json({ ok: true }));
  } catch (err) {
    return safeErrorResponse(
      "admin/socials/[id]:DELETE",
      err,
      "Could not delete social link."
    );
  }
}
