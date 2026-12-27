"use client";

import { useCallback, useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  MailOpen,
  Megaphone,
  Plus,
  Search,
  Settings,
  Share2,
  Trash2,
} from "lucide-react";
import { DangoMark } from "@/components/ui/DangoMark";
import { formatStoryDate } from "@/lib/dates";
import type { SocialPlatform } from "@prisma/client";

export interface AdminStory {
  id: string;
  referenceCode: string;
  codename: string;
  story: string;
  isRead: boolean;
  isFeatured: boolean;
  isArchived: boolean;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAnnouncement {
  id: string;
  title: string;
  body: string;
  kind: "ANNOUNCEMENT" | "EVENT";
  eventDate: string | null;
  eventLocation: string | null;
  isPublished: boolean;
  isPinned: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string | null;
  description: string | null;
  url: string;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSettings {
  submissionsEnabled: boolean;
  submissionsPausedMessage: string;
  heroGreeting: string;
  bannerMessage: string | null;
  maxStoryLength: number;
}

interface Stats {
  total: number;
  unread: number;
  featured: number;
  archived: number;
}

type Tab = "stories" | "announcements" | "socials" | "settings";
type StoryFilter = "active" | "unread" | "read" | "featured" | "archived";
type StorySort = "newest" | "oldest" | "codename";

const PLATFORMS: SocialPlatform[] = [
  "TIKTOK",
  "INSTAGRAM",
  "DISCORD",
  "TIP_BOX",
  "FORM",
  "YOUTUBE",
  "TWITCH",
  "OTHER",
];

export function AdminDashboardClient({
  ownerName,
  initialStories,
  initialStats,
  initialAnnouncements,
  initialSocials,
  initialSettings,
}: {
  ownerName: string;
  initialStories: AdminStory[];
  initialStats: Stats;
  initialAnnouncements: AdminAnnouncement[];
  initialSocials: AdminSocialLink[];
  initialSettings: AdminSettings;
}) {
  const [tab, setTab] = useState<Tab>("stories");
  const [stories, setStories] = useState<AdminStory[]>(initialStories);
  const [stats, setStats] = useState<Stats>(initialStats);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialStories[0]?.id ?? null
  );
  const [filter, setFilter] = useState<StoryFilter>("active");
  const [sort, setSort] = useState<StorySort>("newest");
  const [search, setSearch] = useState("");
  const [loadingStories, setLoadingStories] = useState(false);
  const [noteDraft, setNoteDraft] = useState(
    initialStories[0]?.adminNotes ?? ""
  );
  const [savingNote, setSavingNote] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Announcements state
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(
    initialAnnouncements
  );
  const [annForm, setAnnForm] = useState({
    id: "",
    title: "",
    body: "",
    kind: "ANNOUNCEMENT" as "ANNOUNCEMENT" | "EVENT",
    eventDate: "",
    eventLocation: "",
    isPublished: true,
    isPinned: false,
  });

  // Socials state
  const [socials, setSocials] = useState<AdminSocialLink[]>(initialSocials);
  const [socForm, setSocForm] = useState({
    id: "",
    platform: "OTHER" as SocialPlatform,
    label: "",
    handle: "",
    description: "",
    url: "",
    isVisible: true,
    sortOrder: initialSocials.length + 1,
  });

  // Settings state
  const [settings, setSettings] = useState<AdminSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  const flashToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const fetchStories = useCallback(
    async (opts?: { q?: string; filter?: StoryFilter; sort?: StorySort }) => {
      setLoadingStories(true);
      const q = opts?.q ?? search;
      const f = opts?.filter ?? filter;
      const s = opts?.sort ?? sort;

      const params = new URLSearchParams({ filter: f, sort: s });
      if (q.trim()) params.set("q", q.trim());

      try {
        const res = await fetch(`/api/admin/stories?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load");
        const data = (await res.json()) as {
          stories: AdminStory[];
          stats: Stats;
        };
        setStories(data.stories);
        setStats(data.stats);
        setSelectedId((prev) =>
          data.stories.some((item) => item.id === prev)
            ? prev
            : (data.stories[0]?.id ?? null)
        );
      } catch {
        flashToast("Could not refresh stories.");
      } finally {
        setLoadingStories(false);
      }
    },
    [search, filter, sort, flashToast]
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (tab === "stories") {
        void fetchStories();
      }
    }, 280);
    return () => window.clearTimeout(t);
  }, [search, filter, sort, tab, fetchStories]);

  const selectedStory = stories.find((s) => s.id === selectedId) ?? null;

  useEffect(() => {
    setNoteDraft(selectedStory?.adminNotes ?? "");
  }, [selectedStory?.id, selectedStory?.adminNotes]);

  async function patchStory(
    id: string,
    payload: Partial<
      Pick<AdminStory, "isRead" | "isFeatured" | "isArchived" | "adminNotes">
    >,
    successMsg?: string
  ) {
    try {
      const res = await fetch(`/api/admin/stories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      const { story } = (await res.json()) as { story: AdminStory };
      setStories((prev) =>
        prev.map((item) => (item.id === id ? story : item))
      );
      void fetchStories();
      if (successMsg) flashToast(successMsg);
    } catch {
      flashToast("Could not update story.");
    }
  }

  async function openStory(story: AdminStory) {
    setSelectedId(story.id);
    if (!story.isRead) {
      await patchStory(story.id, { isRead: true });
    }
  }

  async function saveAdminNote() {
    if (!selectedStory) return;
    setSavingNote(true);
    await patchStory(
      selectedStory.id,
      { adminNotes: noteDraft.trim() || null },
      "Private note saved."
    );
    setSavingNote(false);
  }

  async function deleteStory(id: string) {
    if (
      !window.confirm(
        "Permanently delete this story? This cannot be undone."
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/stories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      flashToast("Story deleted permanently.");
      await fetchStories();
    } catch {
      flashToast("Could not delete story.");
    }
  }

  async function copyForStream(story: AdminStory) {
    const formatted = `[${story.referenceCode}] Codename: ${story.codename}\n\n${story.story}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(story.id);
      flashToast("Copied for stream / reading.");
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      flashToast("Clipboard permission denied.");
    }
  }

  // Announcements CRUD
  async function saveAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(annForm.id);
    const endpoint = isEdit
      ? `/api/admin/announcements/${annForm.id}`
      : "/api/admin/announcements";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: annForm.title,
        body: annForm.body,
        kind: annForm.kind,
        eventDate: annForm.eventDate || null,
        eventLocation: annForm.eventLocation || null,
        isPublished: annForm.isPublished,
        isPinned: annForm.isPinned,
      }),
    });

    if (!res.ok) {
      const d = (await res.json()) as { error?: string };
      flashToast(d.error || "Could not save announcement.");
      return;
    }

    const refreshed = await fetch("/api/admin/announcements");
    const data = (await refreshed.json()) as {
      announcements: AdminAnnouncement[];
    };
    setAnnouncements(data.announcements);
    setAnnForm({
      id: "",
      title: "",
      body: "",
      kind: "ANNOUNCEMENT",
      eventDate: "",
      eventLocation: "",
      isPublished: true,
      isPinned: false,
    });
    flashToast(isEdit ? "Announcement updated." : "Announcement published.");
  }

  async function deleteAnnouncement(id: string) {
    if (!window.confirm("Remove this announcement?")) return;
    const res = await fetch(`/api/admin/announcements/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      flashToast("Announcement deleted.");
    }
  }

  // Social links CRUD
  async function saveSocial(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(socForm.id);
    const endpoint = isEdit
      ? `/api/admin/socials/${socForm.id}`
      : "/api/admin/socials";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: socForm.platform,
        label: socForm.label,
        handle: socForm.handle || null,
        description: socForm.description || null,
        url: socForm.url,
        isVisible: socForm.isVisible,
        sortOrder: Number(socForm.sortOrder) || 0,
      }),
    });

    if (!res.ok) {
      const d = (await res.json()) as { error?: string };
      flashToast(d.error || "Could not save link.");
      return;
    }

    const refreshed = await fetch("/api/admin/socials");
    const data = (await refreshed.json()) as { socialLinks: AdminSocialLink[] };
    setSocials(data.socialLinks);
    setSocForm({
      id: "",
      platform: "OTHER",
      label: "",
      handle: "",
      description: "",
      url: "",
      isVisible: true,
      sortOrder: data.socialLinks.length + 1,
    });
    flashToast(isEdit ? "Social link updated." : "Social link added.");
  }

  async function deleteSocial(id: string) {
    if (!window.confirm("Delete this social link?")) return;
    const res = await fetch(`/api/admin/socials/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSocials((prev) => prev.filter((l) => l.id !== id));
      flashToast("Social link removed.");
    }
  }

  // Settings update
  async function saveSettings(patch: Partial<AdminSettings>) {
    setSavingSettings(true);
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as { settings: AdminSettings };
      setSettings({
        submissionsEnabled: data.settings.submissionsEnabled,
        submissionsPausedMessage: data.settings.submissionsPausedMessage,
        heroGreeting: data.settings.heroGreeting,
        bannerMessage: data.settings.bannerMessage,
        maxStoryLength: data.settings.maxStoryLength,
      });
      flashToast("Settings saved.");
    } catch {
      flashToast("Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="min-h-screen bg-sumi text-washi">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-ink-line bg-lacquer">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <DangoMark className="h-7 w-7" />
            <div>
              <p className="font-display text-lg leading-none text-washi">
                {ownerName}&rsquo;s Story Vault
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
                Owner Console · Private
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                void saveSettings({
                  submissionsEnabled: !settings.submissionsEnabled,
                })
              }
              className={`hidden sm:inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                settings.submissionsEnabled
                  ? "border-matcha text-matcha-soft hover:bg-matcha/15"
                  : "border-crimson text-sakura hover:bg-crimson/15"
              }`}
            >
              {settings.submissionsEnabled
                ? "Mailbox: Open"
                : "Mailbox: Paused"}
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-ink-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-dark hover:text-washi"
            >
              <span>View Site</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => void signOut({ callbackUrl: "/admin/login" })}
              className="inline-flex items-center gap-1.5 border border-ink-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-dark hover:border-crimson hover:text-sakura"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8">
        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 border border-amber bg-lacquer px-4 py-3 font-mono text-xs text-amber-soft shadow-lg">
            {toast}
          </div>
        )}

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 gap-px border border-ink-line bg-ink-line sm:grid-cols-4">
          <div className="bg-lacquer p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
              Total Stories
            </p>
            <p className="mt-2 font-display text-3xl text-washi">{stats.total}</p>
          </div>
          <div className="bg-lacquer p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson">
              Unread
            </p>
            <p className="mt-2 font-display text-3xl text-sakura">
              {stats.unread}
            </p>
          </div>
          <div className="bg-lacquer p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-soft">
              Featured
            </p>
            <p className="mt-2 font-display text-3xl text-amber-soft">
              {stats.featured}
            </p>
          </div>
          <div className="bg-lacquer p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
              Archived
            </p>
            <p className="mt-2 font-display text-3xl text-muted-dark">
              {stats.archived}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-1 border-b border-ink-line">
          {(
            [
              { id: "stories", label: "Stories", icon: MailOpen },
              { id: "announcements", label: "Announcements", icon: Megaphone },
              { id: "socials", label: "Social Links", icon: Share2 },
              { id: "settings", label: "Settings", icon: Settings },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                tab === id
                  ? "border-crimson text-washi"
                  : "border-transparent text-muted-dark hover:text-washi"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: STORIES VAULT */}
        {tab === "stories" && (
          <div className="mt-6">
            {/* Search / Filter / Export Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-ink-line bg-lacquer p-4">
              <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[240px]">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-dark" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search codename, story, or notes..."
                    className="w-full border border-ink-line bg-sumi py-2 pl-9 pr-3 text-sm text-washi placeholder:text-muted-dark/60 focus:border-amber-soft focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter stories"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as StoryFilter)}
                  className="border border-ink-line bg-sumi px-3 py-2 text-xs text-washi focus:border-amber-soft focus:outline-none"
                >
                  <option value="active">All active</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="featured">Featured</option>
                  <option value="archived">Archived</option>
                </select>

                <select
                  aria-label="Sort stories"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as StorySort)}
                  className="border border-ink-line bg-sumi px-3 py-2 text-xs text-washi focus:border-amber-soft focus:outline-none"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="codename">Codename A–Z</option>
                </select>
              </div>

              <a
                href="/api/admin/stories/export?includeArchived=true"
                className="inline-flex items-center gap-2 border border-amber/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-soft hover:bg-amber/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </a>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12 items-start">
              {/* Inbox List */}
              <div className="lg:col-span-5 border border-ink-line bg-lacquer divide-y divide-ink-line max-h-[70vh] overflow-y-auto">
                {loadingStories ? (
                  <div className="flex items-center justify-center gap-2 py-16 text-xs text-muted-dark">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading letters...
                  </div>
                ) : stories.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <p className="font-display text-xl text-washi">
                      No stories match right now.
                    </p>
                    <p className="mt-2 text-xs text-muted-dark">
                      When visitors send confessions through Mitztery
                      Confession, they appear privately here.
                    </p>
                  </div>
                ) : (
                  stories.map((story) => {
                    const isSelected = story.id === selectedId;
                    return (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => void openStory(story)}
                        className={`w-full px-5 py-4 text-left transition-colors ${
                          isSelected
                            ? "bg-cedar border-l-2 border-l-crimson"
                            : "hover:bg-cedar/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base text-washi flex items-center gap-2">
                            {!story.isRead && (
                              <span
                                className="inline-block h-1.5 w-1.5 bg-crimson"
                                title="Unread"
                              />
                            )}
                            {story.codename}
                          </span>
                          <span className="font-mono text-[10px] text-muted-dark">
                            {story.referenceCode}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-dark">
                          {story.story}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-dark/80">
                          <span>{formatStoryDate(story.createdAt)}</span>
                          <div className="flex items-center gap-2">
                            {story.isFeatured && (
                              <span className="text-amber-soft">Featured</span>
                            )}
                            {story.isArchived && <span>Archived</span>}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Letter Reader Panel */}
              <div className="lg:col-span-7">
                {selectedStory ? (
                  <div className="border border-sumi bg-washi text-sumi paper-grain-light">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-paper-line p-6">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson">
                          {selectedStory.referenceCode} ·{" "}
                          {formatStoryDate(selectedStory.createdAt)}
                        </p>
                        <h2 className="mt-1 font-display text-3xl text-sumi">
                          {selectedStory.codename}
                        </h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void patchStory(
                              selectedStory.id,
                              { isRead: !selectedStory.isRead },
                              selectedStory.isRead
                                ? "Marked as unread."
                                : "Marked as read."
                            )
                          }
                          className="inline-flex items-center gap-1.5 border border-paper-line bg-parchment px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-sumi hover:border-sumi"
                        >
                          {selectedStory.isRead ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" />
                              Unread
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Mark Read
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void patchStory(
                              selectedStory.id,
                              { isFeatured: !selectedStory.isFeatured },
                              selectedStory.isFeatured
                                ? "Removed from favorites."
                                : "Added to favorites."
                            )
                          }
                          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                            selectedStory.isFeatured
                              ? "border-amber bg-amber text-sumi"
                              : "border-paper-line bg-parchment text-sumi hover:border-amber"
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          {selectedStory.isFeatured ? "Featured" : "Favorite"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void copyForStream(selectedStory)}
                          className="inline-flex items-center gap-1.5 border border-paper-line bg-parchment px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-sumi hover:border-sumi"
                        >
                          {copiedId === selectedStory.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-matcha" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="p-6 sm:p-8">
                      <p className="whitespace-pre-wrap font-sans text-[15px] leading-[1.85] text-sumi">
                        {selectedStory.story}
                      </p>
                    </div>

                    {/* Private Owner Notes */}
                    <div className="border-t border-paper-line bg-parchment/70 p-6">
                      <label
                        htmlFor="admin-notes"
                        className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-light"
                      >
                        Private Owner Notes (never shown publicly)
                      </label>
                      <textarea
                        id="admin-notes"
                        rows={3}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add prep notes, stream episode ideas, or reminders..."
                        className="mt-2 w-full border border-paper-line bg-washi p-3 text-sm text-sumi focus:border-crimson focus:outline-none"
                      />
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => void saveAdminNote()}
                          disabled={savingNote}
                          className="bg-sumi px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-washi hover:bg-crimson disabled:opacity-60"
                        >
                          {savingNote ? "Saving..." : "Save Note"}
                        </button>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              void patchStory(
                                selectedStory.id,
                                { isArchived: !selectedStory.isArchived },
                                selectedStory.isArchived
                                  ? "Restored from archive."
                                  : "Story archived."
                              )
                            }
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-light hover:text-sumi"
                          >
                            {selectedStory.isArchived ? (
                              <>
                                <ArchiveRestore className="h-3.5 w-3.5" />
                                Restore
                              </>
                            ) : (
                              <>
                                <Archive className="h-3.5 w-3.5" />
                                Archive
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteStory(selectedStory.id)}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-crimson hover:text-crimson-deep"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[320px] items-center justify-center border border-ink-line bg-lacquer p-10 text-center text-sm text-muted-dark">
                    Select a letter from the inbox to read it privately.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ANNOUNCEMENTS & EVENTS */}
        {tab === "announcements" && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
            <form
              onSubmit={(e) => void saveAnnouncement(e)}
              className="lg:col-span-5 border border-ink-line bg-lacquer p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-washi">
                {annForm.id ? "Edit Notice" : "Post to Notice Board"}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                    Kind
                  </label>
                  <select
                    value={annForm.kind}
                    onChange={(e) =>
                      setAnnForm((p) => ({
                        ...p,
                        kind: e.target.value as "ANNOUNCEMENT" | "EVENT",
                      }))
                    }
                    className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                  >
                    <option value="ANNOUNCEMENT">Announcement</option>
                    <option value="EVENT">Upcoming Event</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={annForm.eventDate}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, eventDate: e.target.value }))
                    }
                    className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={annForm.title}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Location / Channel (optional)
                </label>
                <input
                  type="text"
                  value={annForm.eventLocation}
                  onChange={(e) =>
                    setAnnForm((p) => ({
                      ...p,
                      eventLocation: e.target.value,
                    }))
                  }
                  placeholder="e.g. Discord Voice Stage"
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Message *
                </label>
                <textarea
                  rows={4}
                  required
                  value={annForm.body}
                  onChange={(e) =>
                    setAnnForm((p) => ({ ...p, body: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-ink-line bg-sumi p-3 text-sm text-washi"
                />
              </div>

              <div className="flex items-center gap-6 text-xs text-muted-dark">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={annForm.isPublished}
                    onChange={(e) =>
                      setAnnForm((p) => ({
                        ...p,
                        isPublished: e.target.checked,
                      }))
                    }
                  />
                  Published
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={annForm.isPinned}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, isPinned: e.target.checked }))
                    }
                  />
                  Pinned
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-crimson px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-washi hover:bg-crimson-deep"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {annForm.id ? "Update" : "Publish"}
                </button>
                {annForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setAnnForm({
                        id: "",
                        title: "",
                        body: "",
                        kind: "ANNOUNCEMENT",
                        eventDate: "",
                        eventLocation: "",
                        isPublished: true,
                        isPinned: false,
                      })
                    }
                    className="font-mono text-xs text-muted-dark hover:text-washi"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 border border-ink-line bg-lacquer divide-y divide-ink-line">
              {announcements.length === 0 ? (
                <div className="p-12 text-center text-sm text-muted-dark">
                  No announcements published yet.
                </div>
              ) : (
                announcements.map((a) => (
                  <div key={a.id} className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-soft">
                          {a.kind} · {a.isPublished ? "Published" : "Draft"}
                          {a.isPinned ? " · Pinned" : ""}
                        </p>
                        <h3 className="mt-1 font-display text-xl text-washi">
                          {a.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px]">
                        <button
                          type="button"
                          onClick={() =>
                            setAnnForm({
                              id: a.id,
                              title: a.title,
                              body: a.body,
                              kind: a.kind,
                              eventDate: a.eventDate
                                ? a.eventDate.slice(0, 10)
                                : "",
                              eventLocation: a.eventLocation || "",
                              isPublished: a.isPublished,
                              isPinned: a.isPinned,
                            })
                          }
                          className="text-amber-soft hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteAnnouncement(a.id)}
                          className="text-sakura hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-muted-dark whitespace-pre-line">
                      {a.body}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SOCIAL LINKS */}
        {tab === "socials" && (
          <div className="mt-6 grid gap-8 lg:grid-cols-12 items-start">
            <form
              onSubmit={(e) => void saveSocial(e)}
              className="lg:col-span-5 border border-ink-line bg-lacquer p-6 space-y-4"
            >
              <h2 className="font-display text-2xl text-washi">
                {socForm.id ? "Edit Link" : "Add Social Link"}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                    Platform
                  </label>
                  <select
                    value={socForm.platform}
                    onChange={(e) =>
                      setSocForm((p) => ({
                        ...p,
                        platform: e.target.value as SocialPlatform,
                      }))
                    }
                    className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                  >
                    {PLATFORMS.map((pl) => (
                      <option key={pl} value={pl}>
                        {pl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={socForm.sortOrder}
                    onChange={(e) =>
                      setSocForm((p) => ({
                        ...p,
                        sortOrder: Number(e.target.value),
                      }))
                    }
                    className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Label *
                </label>
                <input
                  type="text"
                  required
                  value={socForm.label}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, label: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Handle / Subtitle
                </label>
                <input
                  type="text"
                  value={socForm.handle}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, handle: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  URL *
                </label>
                <input
                  type="url"
                  required
                  value={socForm.url}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, url: e.target.value }))
                  }
                  placeholder="https://..."
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Short Description
                </label>
                <input
                  type="text"
                  value={socForm.description}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="mt-1.5 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-muted-dark">
                <input
                  type="checkbox"
                  checked={socForm.isVisible}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, isVisible: e.target.checked }))
                  }
                />
                Visible on public website
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="bg-crimson px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-washi hover:bg-crimson-deep"
                >
                  {socForm.id ? "Update Link" : "Add Link"}
                </button>
                {socForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setSocForm({
                        id: "",
                        platform: "OTHER",
                        label: "",
                        handle: "",
                        description: "",
                        url: "",
                        isVisible: true,
                        sortOrder: socials.length + 1,
                      })
                    }
                    className="font-mono text-xs text-muted-dark hover:text-washi"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 border border-ink-line bg-lacquer divide-y divide-ink-line">
              {socials.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber-soft">
                      #{l.sortOrder} · {l.platform} ·{" "}
                      {l.isVisible ? "Visible" : "Hidden"}
                    </p>
                    <h3 className="mt-1 font-display text-xl text-washi">
                      {l.label}
                    </h3>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-muted-dark underline underline-offset-4 hover:text-washi break-all"
                    >
                      {l.url}
                    </a>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setSocForm({
                          id: l.id,
                          platform: l.platform,
                          label: l.label,
                          handle: l.handle || "",
                          description: l.description || "",
                          url: l.url,
                          isVisible: l.isVisible,
                          sortOrder: l.sortOrder,
                        })
                      }
                      className="text-amber-soft hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteSocial(l.id)}
                      className="text-sakura hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: WEBSITE SETTINGS */}
        {tab === "settings" && (
          <div className="mt-6 max-w-2xl border border-ink-line bg-lacquer p-7 space-y-6">
            <div>
              <h2 className="font-display text-2xl text-washi">
                Mailbox &amp; Site Controls
              </h2>
              <p className="mt-1 text-sm text-muted-dark">
                Toggle anonymous submissions on or off anytime without
                redeploying.
              </p>
            </div>

            <div className="flex items-center justify-between border border-ink-line bg-sumi p-4">
              <div>
                <p className="font-medium text-washi">
                  Accept Mitztery Confession submissions
                </p>
                <p className="text-xs text-muted-dark">
                  Turn off temporarily to pause incoming letters.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  void saveSettings({
                    submissionsEnabled: !settings.submissionsEnabled,
                  })
                }
                className={`px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] ${
                  settings.submissionsEnabled
                    ? "bg-matcha text-washi"
                    : "bg-crimson text-washi"
                }`}
              >
                {settings.submissionsEnabled ? "Enabled" : "Paused"}
              </button>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                Message Shown When Submissions Are Paused
              </label>
              <textarea
                rows={3}
                value={settings.submissionsPausedMessage}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    submissionsPausedMessage: e.target.value,
                  }))
                }
                className="mt-2 w-full border border-ink-line bg-sumi p-3 text-sm text-washi"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Hero Greeting
                </label>
                <input
                  type="text"
                  value={settings.heroGreeting}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, heroGreeting: e.target.value }))
                  }
                  className="mt-2 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                  Max Story Length
                </label>
                <input
                  type="number"
                  min={500}
                  max={8000}
                  value={settings.maxStoryLength}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      maxStoryLength: Number(e.target.value),
                    }))
                  }
                  className="mt-2 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
                Top Site Banner Message (leave empty to hide)
              </label>
              <input
                type="text"
                value={settings.bannerMessage ?? ""}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    bannerMessage: e.target.value || null,
                  }))
                }
                placeholder="Optional site-wide notice..."
                className="mt-2 w-full border border-ink-line bg-sumi px-3 py-2 text-sm text-washi"
              />
            </div>

            <button
              type="button"
              disabled={savingSettings}
              onClick={() =>
                void saveSettings({
                  submissionsPausedMessage: settings.submissionsPausedMessage,
                  heroGreeting: settings.heroGreeting,
                  maxStoryLength: settings.maxStoryLength,
                  bannerMessage: settings.bannerMessage,
                })
              }
              className="bg-crimson px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-washi hover:bg-crimson-deep disabled:opacity-60"
            >
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
