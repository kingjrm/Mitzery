import { redirect } from "next/navigation";
import { requireOwnerSession } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireOwnerSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [stories, unreadCount, totalCount, featuredCount, archivedCount, announcements, socialLinks, settings] =
    await Promise.all([
      prisma.storySubmission.findMany({
        where: { isArchived: false },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          referenceCode: true,
          codename: true,
          story: true,
          isRead: true,
          isFeatured: true,
          isArchived: true,
          adminNotes: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.storySubmission.count({ where: { isRead: false, isArchived: false } }),
      prisma.storySubmission.count({ where: { isArchived: false } }),
      prisma.storySubmission.count({ where: { isFeatured: true, isArchived: false } }),
      prisma.storySubmission.count({ where: { isArchived: true } }),
      prisma.announcement.findMany({
        orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.socialLink.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.siteSetting.upsert({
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
      }),
    ]);

  return (
    <AdminDashboardClient
      ownerName={session.user.name || "Mitzuki"}
      initialStories={stories.map((s) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }))}
      initialStats={{
        total: totalCount,
        unread: unreadCount,
        featured: featuredCount,
        archived: archivedCount,
      }}
      initialAnnouncements={announcements.map((a) => ({
        ...a,
        eventDate: a.eventDate ? a.eventDate.toISOString() : null,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      }))}
      initialSocials={socialLinks.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
      }))}
      initialSettings={{
        submissionsEnabled: settings.submissionsEnabled,
        submissionsPausedMessage: settings.submissionsPausedMessage,
        heroGreeting: settings.heroGreeting,
        bannerMessage: settings.bannerMessage,
        maxStoryLength: settings.maxStoryLength,
      }}
    />
  );
}
