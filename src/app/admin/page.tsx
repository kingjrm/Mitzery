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

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [stories, recentTimestamps, unreadCount, totalCount, featuredCount, archivedCount, announcements, socialLinks, settings] =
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
      prisma.storySubmission.findMany({
        where: { createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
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

  const dailyBuckets: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const count = recentTimestamps.filter(
      (r) => r.createdAt.toISOString().slice(0, 10) === key
    ).length;
    dailyBuckets.push({ label, count });
  }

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
      dailyActivity={dailyBuckets}
      initialAnnouncements={announcements.map((a) => ({
        ...a,
        eventDate: a.eventDate ? a.eventDate.toISOString() : null,
        popupExpiresAt: a.popupExpiresAt ? a.popupExpiresAt.toISOString() : null,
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
