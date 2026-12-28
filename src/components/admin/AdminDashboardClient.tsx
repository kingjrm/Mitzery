"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  BellRing,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Gift,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  LogOut,
  MailOpen,
  Megaphone,
  Menu,
  Plus,
  Search,
  Settings,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { ElectroCrest } from "@/components/ui/DangoMark";
import { formatStoryDate } from "@/lib/dates";
import { adminSignOutAction } from "@/app/admin/actions";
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
  kind: "ANNOUNCEMENT" | "EVENT" | "GIVEAWAY";
  eventDate: string | null;
  eventLocation: string | null;
  isPublished: boolean;
  isPinned: boolean;
  showAsPopup: boolean;
  imageUrl: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
  popupExpiresAt: string | null;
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

interface DailyBucket {
  label: string;
  count: number;
}

type Section = "overview" | "stories" | "announcements" | "socials" | "settings";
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

const EMPTY_ANN_FORM = {
  id: "",
  title: "",
  body: "",
  kind: "GIVEAWAY" as "ANNOUNCEMENT" | "EVENT" | "GIVEAWAY",
  eventDate: "",
  eventLocation: "",
  isPublished: true,
  isPinned: false,
  showAsPopup: true,
  imageUrl: "",
  ctaLabel: "",
  ctaUrl: "",
  popupExpiresAt: "",
};

export function AdminDashboardClient({
  ownerName,
  initialStories,
  initialStats,
  dailyActivity,
  initialAnnouncements,
  initialSocials,
  initialSettings,
}: {
  ownerName: string;
  initialStories: AdminStory[];
  initialStats: Stats;
  dailyActivity: DailyBucket[];
  initialAnnouncements: AdminAnnouncement[];
  initialSocials: AdminSocialLink[];
  initialSettings: AdminSettings;
}) {
  const [section, setSection] = useState<Section>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Stories state
  const [stories, setStories] = useState<AdminStory[]>(initialStories);
  const [stats, setStats] = useState<Stats>(initialStats);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialStories[0]?.id ?? null
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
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

  // Announcements & Live Popups state
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>(
    initialAnnouncements
  );
  const [annForm, setAnnForm] = useState(EMPTY_ANN_FORM);
  const [savingAnn, setSavingAnn] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);

  async function handleImageFile(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      flashToast("Please upload a PNG, JPG, WebP, or GIF image.");
      return;
    }

    setProcessingImage(true);
    try {
      // Keep GIFs animated as-is if small enough
      if (file.type === "image/gif") {
        if (file.size > 1_100_000) {
          flashToast("GIF must be under 1.1 MB.");
          return;
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Read failed"));
          reader.readAsDataURL(file);
        });
        setAnnForm((p) => ({ ...p, imageUrl: dataUrl }));
        flashToast("GIF attached!");
        return;
      }

      // Compress PNG/JPG/WebP cleanly so Render PostgreSQL stays fast
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error("Invalid image"));
          el.src = String(reader.result);
        };
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(file);
      });

      const maxWidth = 1200;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const compressed = canvas.toDataURL("image/webp", 0.82);
      setAnnForm((p) => ({ ...p, imageUrl: compressed }));
      flashToast("Picture attached & optimized!");
    } catch {
      flashToast("Could not process that image. Try another file.");
    } finally {
      setProcessingImage(false);
    }
  }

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
    window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Bulletproof Sign Out: API cookie clear + Server Action + hard redirect
  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // proceed to server action
    }
    try {
      await adminSignOutAction();
    } catch {
      window.location.href = "/admin/login";
    }
  }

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
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return;
        }
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as {
          stories: AdminStory[];
          stats: Stats;
        };
        setStories(data.stories);
        setStats(data.stats);
        setSelectedIds((prev) =>
          prev.filter((id) => data.stories.some((item) => item.id === id))
        );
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
      if (section === "stories") void fetchStories();
    }, 260);
    return () => window.clearTimeout(t);
  }, [search, filter, sort, section, fetchStories]);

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
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || "Could not update story.");
      }
      const { story } = (await res.json()) as { story: AdminStory };
      setStories((prev) => prev.map((item) => (item.id === id ? story : item)));
      void fetchStories();
      if (successMsg) flashToast(successMsg);
    } catch (err) {
      flashToast(err instanceof Error ? err.message : "Could not update story.");
    }
  }

  async function runBulkAction(
    action: "mark_read" | "mark_unread" | "archive" | "restore" | "delete"
  ) {
    if (selectedIds.length === 0) return;
    if (
      action === "delete" &&
      !window.confirm(
        `Permanently delete ${selectedIds.length} selected stories? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch("/api/admin/stories/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, action }),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Bulk action failed.");
        return;
      }
      const count = selectedIds.length;
      setSelectedIds([]);
      flashToast(`Updated ${count} stories.`);
      await fetchStories();
    } catch {
      flashToast("Network error during bulk update.");
    }
  }

  function toggleSelectedId(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
    if (!window.confirm("Permanently delete this story? This cannot be undone."))
      return;
    try {
      const res = await fetch(`/api/admin/stories/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not delete story.");
        return;
      }
      flashToast("Story deleted permanently.");
      await fetchStories();
    } catch {
      flashToast("Network error while deleting story.");
    }
  }

  async function copyForStream(story: AdminStory) {
    const formatted = `[${story.referenceCode}] Codename: ${story.codename}\n\n${story.story}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(story.id);
      flashToast("Copied for stream reading.");
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      flashToast("Clipboard permission denied.");
    }
  }

  // Announcements & Real-time Popup CRUD
  async function saveAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setSavingAnn(true);
    const isEdit = Boolean(annForm.id);
    const endpoint = isEdit
      ? `/api/admin/announcements/${annForm.id}`
      : "/api/admin/announcements";
    const method = isEdit ? "PATCH" : "POST";

    try {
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
          showAsPopup: annForm.showAsPopup,
          imageUrl: annForm.imageUrl || null,
          ctaLabel: annForm.ctaLabel || null,
          ctaUrl: annForm.ctaUrl || null,
          popupExpiresAt: annForm.popupExpiresAt || null,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not save announcement.");
        return;
      }

      const refreshed = await fetch("/api/admin/announcements", {
        cache: "no-store",
      });
      if (!refreshed.ok) {
        flashToast("Saved, but failed to refresh list. Please reload.");
        return;
      }
      const data = (await refreshed.json()) as {
        announcements: AdminAnnouncement[];
      };
      setAnnouncements(data.announcements);
      setAnnForm(EMPTY_ANN_FORM);
      flashToast(
        annForm.showAsPopup && annForm.isPublished
          ? "Live popup pushed to all visitors in real time!"
          : isEdit
            ? "Announcement updated."
            : "Announcement saved."
      );
    } catch {
      flashToast("Network error while saving announcement.");
    } finally {
      setSavingAnn(false);
    }
  }

  async function quickTogglePopup(a: AdminAnnouncement) {
    try {
      const res = await fetch(`/api/admin/announcements/${a.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showAsPopup: !a.showAsPopup,
          isPublished: !a.showAsPopup ? true : a.isPublished,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not toggle popup.");
        return;
      }
      const refreshed = await fetch("/api/admin/announcements", {
        cache: "no-store",
      });
      if (!refreshed.ok) throw new Error("Refresh failed");
      const data = (await refreshed.json()) as {
        announcements: AdminAnnouncement[];
      };
      setAnnouncements(data.announcements);
      flashToast(
        !a.showAsPopup
          ? "Popup is now LIVE on the main site!"
          : "Popup turned off."
      );
    } catch {
      flashToast("Could not toggle popup right now.");
    }
  }

  async function deleteAnnouncement(id: string) {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not delete announcement.");
        return;
      }
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      flashToast("Announcement deleted.");
    } catch {
      flashToast("Network error while deleting announcement.");
    }
  }

  // Social Links CRUD + Reorder
  async function saveSocial(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(socForm.id);
    const endpoint = isEdit
      ? `/api/admin/socials/${socForm.id}`
      : "/api/admin/socials";
    const method = isEdit ? "PATCH" : "POST";

    try {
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

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not save link.");
        return;
      }

      const refreshed = await fetch("/api/admin/socials", { cache: "no-store" });
      if (!refreshed.ok) throw new Error("Refresh failed");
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
    } catch {
      flashToast("Network error while saving social link.");
    }
  }

  async function moveSocial(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= socials.length) return;
    const a = socials[index];
    const b = socials[target];

    try {
      const [resA, resB] = await Promise.all([
        fetch(`/api/admin/socials/${a.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: b.sortOrder }),
        }),
        fetch(`/api/admin/socials/${b.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: a.sortOrder }),
        }),
      ]);

      if (resA.status === 401 || resB.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!resA.ok || !resB.ok) {
        flashToast("Could not reorder links.");
        return;
      }

      const refreshed = await fetch("/api/admin/socials", { cache: "no-store" });
      if (!refreshed.ok) throw new Error("Refresh failed");
      const data = (await refreshed.json()) as { socialLinks: AdminSocialLink[] };
      setSocials(data.socialLinks);
      flashToast("Order updated.");
    } catch {
      flashToast("Network error while reordering.");
    }
  }

  async function deleteSocial(id: string) {
    if (!window.confirm("Remove this social link?")) return;
    try {
      const res = await fetch(`/api/admin/socials/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        flashToast(d.error || "Could not remove social link.");
        return;
      }
      setSocials((prev) => prev.filter((l) => l.id !== id));
      flashToast("Social link removed.");
    } catch {
      flashToast("Network error while removing link.");
    }
  }

  // Settings update (with optimistic rollback on failure)
  async function saveSettings(patch: Partial<AdminSettings>) {
    setSavingSettings(true);
    const previous = settings;
    setSettings((p) => ({ ...p, ...patch }));
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || "Could not save settings.");
      }
      const data = (await res.json()) as { settings: AdminSettings };
      setSettings({
        submissionsEnabled: data.settings.submissionsEnabled,
        submissionsPausedMessage: data.settings.submissionsPausedMessage,
        heroGreeting: data.settings.heroGreeting,
        bannerMessage: data.settings.bannerMessage,
        maxStoryLength: data.settings.maxStoryLength,
      });
      flashToast("Settings synced live.");
    } catch (err) {
      setSettings(previous);
      flashToast(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  const activePopup = announcements.find(
    (a) =>
      a.isPublished &&
      a.showAsPopup &&
      (!a.popupExpiresAt || new Date(a.popupExpiresAt).getTime() > Date.now())
  );

  const maxDailyCount = Math.max(1, ...dailyActivity.map((d) => d.count));

  const NAV_ITEMS: {
    id: Section;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    liveDot?: boolean;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "stories",
      label: "Stories Vault",
      icon: MailOpen,
      badge: stats.unread > 0 ? stats.unread : undefined,
    },
    {
      id: "announcements",
      label: "Popups & Notices",
      icon: Megaphone,
      liveDot: Boolean(activePopup),
    },
    { id: "socials", label: "Social Links", icon: Share2 },
    { id: "settings", label: "Site Settings", icon: Settings },
  ];

  const sectionMeta: Record<Section, { title: string; subtitle: string }> = {
    overview: {
      title: "Overview",
      subtitle: "Live snapshot of Mitzuki's confession vault and active popups.",
    },
    stories: {
      title: "Stories Vault",
      subtitle: "Private anonymous confessions submitted by the Dango community.",
    },
    announcements: {
      title: "Popups & Notices",
      subtitle: "Push real-time giveaway popups, events, and notice board posts.",
    },
    socials: {
      title: "Social Links",
      subtitle: "Manage and reorder the verified platforms shown on the site.",
    },
    settings: {
      title: "Site Settings",
      subtitle: "Pause submissions, update the hero greeting, or show a top banner.",
    },
  };

  function selectSection(next: Section) {
    setSection(next);
    setSidebarOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-obsidian text-paper">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-obsidian/75 lg:hidden"
        />
      )}

      {/* Persistent Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-electro-line bg-euthymia transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-electro-line px-5">
          <div className="flex items-center gap-3">
            <ElectroCrest className="h-8 w-8 text-electro-glow" />
            <div>
              <p className="font-display text-xl uppercase leading-none tracking-[0.04em] text-paper">
                MITZUKI<span className="text-electro-bright">//</span>VAULT
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
                {ownerName} · Owner
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="p-1 text-ash hover:text-paper lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 p-4">
          <p className="px-3 pb-2 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-ash/70">
            Workspace
          </p>
          {NAV_ITEMS.map(({ id, label, icon: Icon, badge, liveDot }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectSection(id)}
                className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                  active
                    ? "border-l-2 border-gold bg-electro text-paper"
                    : "border-l-2 border-transparent text-ash hover:bg-plum hover:text-paper"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {badge !== undefined && (
                  <span className="bg-sakura px-2 py-0.5 font-mono text-[10px] font-bold text-paper">
                    {badge}
                  </span>
                )}
                {liveDot && !badge && (
                  <span className="bg-gold px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-obsidian">
                    LIVE
                  </span>
                )}
              </button>
            );
          })}

          {/* Quick Status Box */}
          <div className="mt-6 border border-electro-line bg-obsidian/70 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-ash">MAILBOX</span>
              <button
                type="button"
                onClick={() =>
                  void saveSettings({
                    submissionsEnabled: !settings.submissionsEnabled,
                  })
                }
                className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                  settings.submissionsEnabled
                    ? "bg-electro text-paper"
                    : "bg-sakura text-paper"
                }`}
              >
                {settings.submissionsEnabled ? "OPEN" : "PAUSED"}
              </button>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-ash">LIVE POPUP</span>
              <span
                className={`text-[10px] font-bold uppercase ${
                  activePopup ? "text-gold" : "text-ash/60"
                }`}
              >
                {activePopup ? "ACTIVE" : "NONE"}
              </span>
            </div>
          </div>
        </nav>

        {/* Bottom Actions */}
        <div className="border-t border-electro-line p-4 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 border border-electro-line bg-obsidian px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ash hover:border-gold hover:text-gold transition-colors"
          >
            <span>Open Main Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
            className="flex w-full items-center justify-center gap-2 border border-sakura/50 bg-sakura/10 px-3 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-sakura-soft hover:bg-sakura hover:text-paper transition-colors disabled:opacity-60"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Context Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-electro-line bg-obsidian/95 px-4 sm:px-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-10 w-10 items-center justify-center border border-electro-line text-paper lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl sm:text-3xl uppercase leading-none text-paper">
                {sectionMeta[section].title}
              </h1>
              <p className="hidden sm:block truncate font-mono text-[10px] text-ash mt-0.5">
                {sectionMeta[section].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => selectSection("announcements")}
              className="hidden sm:inline-flex items-center gap-1.5 border border-gold bg-gold/15 px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold hover:bg-gold hover:text-obsidian transition-colors"
            >
              <BellRing className="h-3.5 w-3.5" />
              <span>Push Popup</span>
            </button>
            <a
              href="/api/admin/stories/export?includeArchived=true"
              className="inline-flex items-center gap-1.5 border border-electro-line px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ash hover:border-electro-bright hover:text-paper transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Export CSV</span>
            </a>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-[90] border-2 border-gold bg-euthymia px-4 py-3 font-mono text-xs font-bold text-gold shadow-[6px_6px_0px_#7c3aed]"
          >
            {toast}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full">
          {/* ============ OVERVIEW ============ */}
          {section === "overview" && (
            <div className="space-y-8">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="border-2 border-electro-line bg-euthymia p-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ash">
                    Total Stories
                  </p>
                  <p className="mt-2 font-display text-4xl text-paper">
                    {stats.total}
                  </p>
                </div>
                <div className="border-2 border-sakura bg-euthymia p-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-sakura-soft">
                    Unread Inbox
                  </p>
                  <p className="mt-2 font-display text-4xl text-sakura-soft">
                    {stats.unread}
                  </p>
                </div>
                <div className="border-2 border-gold bg-euthymia p-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                    Featured
                  </p>
                  <p className="mt-2 font-display text-4xl text-gold">
                    {stats.featured}
                  </p>
                </div>
                <div className="border-2 border-electro-bright bg-euthymia p-5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-electro-glow">
                    Active Popup
                  </p>
                  <p className="mt-2 font-display text-2xl sm:text-3xl uppercase text-paper">
                    {activePopup ? "LIVE NOW" : "OFF"}
                  </p>
                </div>
              </div>

              {/* Activity Bar Chart + Live Popup Card */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 border-2 border-electro-line bg-euthymia p-6">
                  <div className="flex items-center justify-between border-b border-electro-line pb-3">
                    <h2 className="font-display text-xl uppercase text-paper">
                      Last 7 Days Submissions
                    </h2>
                    <span className="font-mono text-[10px] text-gold">
                      LIVE DATABASE
                    </span>
                  </div>
                  <div className="mt-6 flex h-40 items-end justify-between gap-2 sm:gap-4">
                    {dailyActivity.map((bucket, idx) => {
                      const pct = Math.max(
                        8,
                        Math.round((bucket.count / maxDailyCount) * 100)
                      );
                      return (
                        <div
                          key={`${bucket.label}-${idx}`}
                          className="flex flex-1 flex-col items-center gap-2 h-full justify-end"
                        >
                          <span className="font-mono text-[10px] text-ash">
                            {bucket.count}
                          </span>
                          <div
                            style={{ height: `${pct}%` }}
                            className={`w-full transition-all ${
                              bucket.count > 0 ? "bg-electro-bright" : "bg-plum"
                            }`}
                          />
                          <span className="font-mono text-[10px] uppercase text-ash">
                            {bucket.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 border-2 border-gold bg-euthymia p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                      <Gift className="h-4 w-4" />
                      <span>Real-Time Popup Status</span>
                    </div>
                    {activePopup ? (
                      <>
                        <h3 className="mt-3 font-display text-2xl uppercase text-paper">
                          {activePopup.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ash">
                          {activePopup.body}
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="mt-3 font-display text-2xl uppercase text-paper">
                          No Popup Broadcast
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-ash">
                          Running a giveaway or announcement? Push a live popup
                          that appears instantly for visitors on the main site.
                        </p>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => selectSection("announcements")}
                    className="mt-6 w-full border-2 border-obsidian bg-gold px-4 py-3 font-display text-base uppercase tracking-[0.08em] text-obsidian hover:bg-paper transition-colors"
                  >
                    {activePopup ? "Manage Live Popup" : "Create Giveaway Popup"}
                  </button>
                </div>
              </div>

              {/* Recent Stories Quick List */}
              <div className="border-2 border-electro-line bg-euthymia">
                <div className="flex items-center justify-between border-b border-electro-line px-6 py-4">
                  <h2 className="font-display text-xl uppercase text-paper">
                    Recent Letters
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectSection("stories")}
                    className="font-mono text-[11px] font-bold uppercase text-gold hover:underline"
                  >
                    View All →
                  </button>
                </div>
                {stories.length === 0 ? (
                  <p className="p-8 text-center font-mono text-xs text-ash">
                    No stories yet. Confessions sent on the main site appear here instantly.
                  </p>
                ) : (
                  <div className="divide-y divide-electro-line">
                    {stories.slice(0, 5).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          selectSection("stories");
                          void openStory(s);
                        }}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left hover:bg-plum/60 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {!s.isRead && (
                              <span className="h-2 w-2 bg-sakura shrink-0" />
                            )}
                            <span className="font-display text-lg uppercase text-paper">
                              {s.codename}
                            </span>
                            <span className="font-mono text-[10px] text-gold">
                              {s.referenceCode}
                            </span>
                          </div>
                          <p className="truncate text-xs text-ash mt-0.5">
                            {s.story}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-ash">
                          {formatStoryDate(s.createdAt)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ STORIES VAULT ============ */}
          {section === "stories" && (
            <div className="space-y-5">
              {/* Filter Tabs + Search + Bulk Toolbar */}
              <div className="border-2 border-electro-line bg-euthymia p-4 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "active", label: "Active", count: stats.total },
                      { id: "unread", label: "Unread", count: stats.unread },
                      { id: "featured", label: "Featured", count: stats.featured },
                      { id: "read", label: "Read" },
                      { id: "archived", label: "Archived", count: stats.archived },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        filter === tab.id
                          ? "bg-electro text-paper"
                          : "border border-electro-line bg-obsidian text-ash hover:text-paper"
                      }`}
                    >
                      {tab.label}
                      {"count" in tab && tab.count !== undefined
                        ? ` (${tab.count})`
                        : ""}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[220px]">
                    <div className="relative flex-1 min-w-[180px] max-w-md">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ash" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search codename, story, reference, or note..."
                        className="w-full border border-electro-line bg-obsidian py-2 pl-9 pr-3 text-sm text-paper focus:border-gold focus:outline-none"
                      />
                    </div>
                    <select
                      aria-label="Sort stories"
                      value={sort}
                      onChange={(e) => setSort(e.target.value as StorySort)}
                      className="border border-electro-line bg-obsidian px-3 py-2 text-xs text-paper"
                    >
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                      <option value="codename">Codename A–Z</option>
                    </select>
                  </div>

                  {selectedIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 border border-gold bg-obsidian px-3 py-1.5 text-[11px] font-mono">
                      <span className="text-gold font-bold">
                        {selectedIds.length} selected:
                      </span>
                      <button
                        type="button"
                        onClick={() => void runBulkAction("mark_read")}
                        className="text-paper hover:text-gold"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={() => void runBulkAction("archive")}
                        className="text-paper hover:text-gold"
                      >
                        Archive
                      </button>
                      <button
                        type="button"
                        onClick={() => void runBulkAction("delete")}
                        className="text-sakura-soft hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12 items-start">
                {/* List */}
                <div className="lg:col-span-5 border-2 border-electro-line bg-euthymia divide-y divide-electro-line max-h-[68vh] overflow-y-auto">
                  {loadingStories ? (
                    <div className="flex items-center justify-center gap-2 py-14 text-xs text-ash">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading vault...
                    </div>
                  ) : stories.length === 0 ? (
                    <div className="p-10 text-center font-mono text-xs text-ash">
                      No matching stories in this view.
                    </div>
                  ) : (
                    stories.map((story) => {
                      const isSelected = story.id === selectedId;
                      const isChecked = selectedIds.includes(story.id);
                      return (
                        <div
                          key={story.id}
                          className={`flex items-start gap-3 px-4 py-4 transition-colors ${
                            isSelected
                              ? "bg-plum border-l-4 border-l-gold"
                              : "hover:bg-plum/45"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectedId(story.id)}
                            aria-label={`Select story ${story.referenceCode}`}
                            className="mt-1.5 h-4 w-4 accent-electro shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => void openStory(story)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-lg uppercase text-paper flex items-center gap-2 truncate">
                                {!story.isRead && (
                                  <span className="h-2 w-2 bg-sakura shrink-0" />
                                )}
                                {story.codename}
                              </span>
                              <span className="font-mono text-[10px] text-gold shrink-0">
                                {story.referenceCode}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs text-ash">
                              {story.story}
                            </p>
                            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-ash/80">
                              <span>{formatStoryDate(story.createdAt)}</span>
                              <span className="flex gap-2">
                                {story.isFeatured && (
                                  <span className="text-gold">★ FEATURED</span>
                                )}
                                {story.isArchived && <span>ARCHIVED</span>}
                              </span>
                            </div>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Paper Reader */}
                <div className="lg:col-span-7">
                  {selectedStory ? (
                    <div className="border-2 border-obsidian bg-paper text-obsidian shadow-[10px_10px_0px_#7c3aed]">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-obsidian p-6">
                        <div>
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-electro">
                            {selectedStory.referenceCode} ·{" "}
                            {formatStoryDate(selectedStory.createdAt)}
                          </p>
                          <h2 className="mt-1 font-display text-3xl uppercase text-obsidian">
                            {selectedStory.codename}
                          </h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void patchStory(
                                selectedStory.id,
                                { isRead: !selectedStory.isRead },
                                selectedStory.isRead
                                  ? "Marked unread."
                                  : "Marked read."
                              )
                            }
                            className="inline-flex items-center gap-1.5 border border-obsidian bg-paper-dim px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                          >
                            {selectedStory.isRead ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                            {selectedStory.isRead ? "Unread" : "Mark Read"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void patchStory(
                                selectedStory.id,
                                { isFeatured: !selectedStory.isFeatured },
                                selectedStory.isFeatured
                                  ? "Unfeatured."
                                  : "Added to favorites."
                              )
                            }
                            className={`inline-flex items-center gap-1.5 border border-obsidian px-3 py-1.5 font-mono text-[10px] font-bold uppercase ${
                              selectedStory.isFeatured
                                ? "bg-gold text-obsidian"
                                : "bg-paper-dim text-obsidian"
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            {selectedStory.isFeatured ? "Featured" : "Favorite"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void copyForStream(selectedStory)}
                            className="inline-flex items-center gap-1.5 border border-obsidian bg-paper-dim px-3 py-1.5 font-mono text-[10px] font-bold uppercase"
                          >
                            {copiedId === selectedStory.id ? (
                              <Check className="h-3.5 w-3.5 text-electro" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedId === selectedStory.id ? "Copied" : "Copy"}
                          </button>
                        </div>
                      </div>

                      <div className="p-6 sm:p-8 max-h-[42vh] overflow-y-auto">
                        <p className="whitespace-pre-wrap text-[15px] leading-[1.85] text-obsidian">
                          {selectedStory.story}
                        </p>
                      </div>

                      <div className="border-t-2 border-obsidian bg-paper-dim p-6 space-y-3">
                        <label
                          htmlFor="admin-notes"
                          className="block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-ink"
                        >
                          Private Owner Notes
                        </label>
                        <textarea
                          id="admin-notes"
                          rows={2}
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Episode idea, trigger warning note, follow-up reminder..."
                          className="w-full border-2 border-obsidian bg-paper p-3 text-sm text-obsidian focus:border-electro focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            disabled={savingNote}
                            onClick={() => void saveAdminNote()}
                            className="border-2 border-obsidian bg-obsidian px-4 py-2 font-mono text-[11px] font-bold uppercase text-paper hover:bg-electro"
                          >
                            {savingNote ? "Saving..." : "Save Note"}
                          </button>
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() =>
                                void patchStory(
                                  selectedStory.id,
                                  { isArchived: !selectedStory.isArchived },
                                  selectedStory.isArchived
                                    ? "Restored."
                                    : "Archived."
                                )
                              }
                              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-slate-ink hover:text-obsidian"
                            >
                              {selectedStory.isArchived ? (
                                <ArchiveRestore className="h-3.5 w-3.5" />
                              ) : (
                                <Archive className="h-3.5 w-3.5" />
                              )}
                              {selectedStory.isArchived ? "Restore" : "Archive"}
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteStory(selectedStory.id)}
                              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-sakura hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-[280px] items-center justify-center border-2 border-electro-line bg-euthymia p-10 text-center font-mono text-xs text-ash">
                      Select any story from the left list to read it privately.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============ ANNOUNCEMENTS & REAL-TIME POPUPS ============ */}
          {section === "announcements" && (
            <div className="grid gap-8 lg:grid-cols-12 items-start">
              <form
                onSubmit={(e) => void saveAnnouncement(e)}
                className="lg:col-span-6 border-2 border-gold bg-euthymia p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-electro-line pb-3">
                  <h2 className="font-display text-2xl uppercase text-paper">
                    {annForm.id ? "Edit Announcement" : "New Announcement / Giveaway"}
                  </h2>
                  <span className="bg-gold px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-obsidian">
                    REAL-TIME
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                      Type
                    </label>
                    <select
                      value={annForm.kind}
                      onChange={(e) =>
                        setAnnForm((p) => ({
                          ...p,
                          kind: e.target.value as
                            | "ANNOUNCEMENT"
                            | "EVENT"
                            | "GIVEAWAY",
                        }))
                      }
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    >
                      <option value="GIVEAWAY">Giveaway</option>
                      <option value="ANNOUNCEMENT">Announcement</option>
                      <option value="EVENT">Upcoming Event</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                      Event / Draw Date
                    </label>
                    <input
                      type="date"
                      value={annForm.eventDate}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, eventDate: e.target.value }))
                      }
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                    Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={annForm.title}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Welkin Moon Giveaway!"
                    className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={annForm.body}
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, body: e.target.value }))
                    }
                    placeholder="Share giveaway rules, prizes, stream details, or how to enter..."
                    className="mt-1 w-full border border-electro-line bg-obsidian p-3 text-sm text-paper"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                    Picture / Giveaway Banner (optional)
                  </label>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 border border-gold bg-obsidian px-3.5 py-2 font-mono text-[11px] font-bold uppercase text-gold hover:bg-gold hover:text-obsidian transition-colors">
                      {processingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      <span>{processingImage ? "Optimizing..." : "Upload Image"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        disabled={processingImage}
                        onChange={(e) => {
                          void handleImageFile(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {annForm.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setAnnForm((p) => ({ ...p, imageUrl: "" }))}
                        className="inline-flex items-center gap-1 border border-sakura/50 px-3 py-2 font-mono text-[11px] uppercase text-sakura-soft hover:bg-sakura hover:text-paper"
                      >
                        <X className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={
                      annForm.imageUrl.startsWith("data:")
                        ? ""
                        : annForm.imageUrl
                    }
                    onChange={(e) =>
                      setAnnForm((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    placeholder={
                      annForm.imageUrl.startsWith("data:")
                        ? "Uploaded image attached (paste URL to replace)"
                        : "Or paste an image URL (https://...)"
                    }
                    className="mt-2 w-full border border-electro-line bg-obsidian px-3 py-2 text-xs text-paper"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-ash">
                      Button Text (optional)
                    </label>
                    <input
                      type="text"
                      value={annForm.ctaLabel}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, ctaLabel: e.target.value }))
                      }
                      placeholder="e.g. Enter Giveaway"
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-ash">
                      Button URL (optional)
                    </label>
                    <input
                      type="url"
                      value={annForm.ctaUrl}
                      onChange={(e) =>
                        setAnnForm((p) => ({ ...p, ctaUrl: e.target.value }))
                      }
                      placeholder="https://discord.gg/..."
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-ash">
                      Location / Channel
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
                      placeholder="e.g. Discord #giveaways"
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-ash">
                      Auto-Expire Popup
                    </label>
                    <input
                      type="datetime-local"
                      value={annForm.popupExpiresAt}
                      onChange={(e) =>
                        setAnnForm((p) => ({
                          ...p,
                          popupExpiresAt: e.target.value,
                        }))
                      }
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                </div>

                <div className="border border-gold/50 bg-obsidian p-3.5 space-y-2 text-xs">
                  <label className="flex items-center gap-2.5 font-bold text-gold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annForm.showAsPopup}
                      onChange={(e) =>
                        setAnnForm((p) => ({
                          ...p,
                          showAsPopup: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-gold"
                    />
                    Trigger Live Popup on Main Site (real time)
                  </label>
                  <div className="flex items-center gap-5 pt-1 text-ash">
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
                          setAnnForm((p) => ({
                            ...p,
                            isPinned: e.target.checked,
                          }))
                        }
                      />
                      Pin on Notice Board
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={savingAnn}
                    className="inline-flex items-center gap-2 border-2 border-obsidian bg-electro px-6 py-3 font-display text-base uppercase tracking-[0.08em] text-paper hover:bg-sakura disabled:opacity-60"
                  >
                    {savingAnn ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {annForm.id
                      ? "Update & Push"
                      : annForm.showAsPopup
                        ? "Publish Live Popup"
                        : "Publish Notice"}
                  </button>
                  {annForm.id && (
                    <button
                      type="button"
                      onClick={() => setAnnForm(EMPTY_ANN_FORM)}
                      className="font-mono text-xs text-ash hover:text-paper"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>

              {/* Right Column: Live Preview + Existing Announcements List */}
              <div className="lg:col-span-6 space-y-6">
                {/* Live Popup Preview */}
                <div className="border-2 border-obsidian bg-paper text-obsidian shadow-[8px_8px_0px_#e5b85a]">
                  <div
                    className={`px-4 py-2 border-b-2 border-obsidian font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
                      annForm.kind === "GIVEAWAY"
                        ? "bg-gold text-obsidian"
                        : annForm.kind === "EVENT"
                          ? "bg-sakura text-paper"
                          : "bg-electro text-paper"
                    }`}
                  >
                    POPUP PREVIEW · {annForm.kind}
                  </div>
                  {annForm.imageUrl && (
                    <div className="max-h-48 w-full overflow-hidden border-b-2 border-obsidian bg-obsidian">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={annForm.imageUrl}
                        alt="Popup preview"
                        className="max-h-48 w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-display text-2xl uppercase text-obsidian">
                      {annForm.title || "Your Giveaway Title"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-ink whitespace-pre-line">
                      {annForm.body ||
                        "Visitors on the main site will instantly see this popup the moment you publish it."}
                    </p>
                    {(annForm.ctaLabel || annForm.ctaUrl) && (
                      <span className="mt-4 inline-block border-2 border-obsidian bg-electro px-4 py-1.5 font-display text-sm uppercase text-paper">
                        {annForm.ctaLabel ||
                          (annForm.kind === "GIVEAWAY"
                            ? "Enter Giveaway"
                            : "Open Link")}{" "}
                        ↗
                      </span>
                    )}
                  </div>
                </div>

                {/* Saved Announcements */}
                <div className="border-2 border-electro-line bg-euthymia divide-y divide-electro-line">
                  {announcements.length === 0 ? (
                    <div className="p-10 text-center font-mono text-xs text-ash">
                      No announcements or giveaways posted yet.
                    </div>
                  ) : (
                    announcements.map((a) => (
                      <div key={a.id} className="p-5 space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase">
                              <span
                                className={`px-2 py-0.5 ${
                                  a.kind === "GIVEAWAY"
                                    ? "bg-gold text-obsidian"
                                    : a.kind === "EVENT"
                                      ? "bg-sakura text-paper"
                                      : "bg-electro text-paper"
                                }`}
                              >
                                {a.kind}
                              </span>
                              {a.showAsPopup && a.isPublished && (
                                <span className="border border-gold text-gold px-2 py-0.5">
                                  POPUP LIVE
                                </span>
                              )}
                              {!a.isPublished && (
                                <span className="text-ash">DRAFT</span>
                              )}
                            </div>
                            <h3 className="mt-2 font-display text-xl uppercase text-paper">
                              {a.title}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase">
                            <button
                              type="button"
                              onClick={() => void quickTogglePopup(a)}
                              className={`border px-2.5 py-1 ${
                                a.showAsPopup
                                  ? "border-gold bg-gold text-obsidian"
                                  : "border-electro-line text-ash hover:border-gold hover:text-gold"
                              }`}
                            >
                              {a.showAsPopup ? "Popup ON" : "Popup OFF"}
                            </button>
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
                                  showAsPopup: a.showAsPopup,
                                  imageUrl: a.imageUrl || "",
                                  ctaLabel: a.ctaLabel || "",
                                  ctaUrl: a.ctaUrl || "",
                                  popupExpiresAt: a.popupExpiresAt
                                    ? a.popupExpiresAt.slice(0, 16)
                                    : "",
                                })
                              }
                              className="border border-electro-line px-2.5 py-1 text-gold hover:border-gold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteAnnouncement(a.id)}
                              className="border border-electro-line px-2.5 py-1 text-sakura-soft hover:border-sakura"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {a.imageUrl && (
                          <div className="mt-2 max-w-[200px] overflow-hidden border border-electro-line bg-obsidian">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={a.imageUrl}
                              alt={a.title}
                              className="max-h-24 w-full object-cover"
                            />
                          </div>
                        )}
                        <p className="text-xs text-ash whitespace-pre-line">
                          {a.body}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============ SOCIAL LINKS ============ */}
          {section === "socials" && (
            <div className="grid gap-8 lg:grid-cols-12 items-start">
              <form
                onSubmit={(e) => void saveSocial(e)}
                className="lg:col-span-5 border-2 border-electro-line bg-euthymia p-6 space-y-4"
              >
                <h2 className="font-display text-2xl uppercase text-paper">
                  {socForm.id ? "Edit Link" : "Add Social Link"}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-gold">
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
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    >
                      {PLATFORMS.map((pl) => (
                        <option key={pl} value={pl}>
                          {pl}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                      Order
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
                      className="mt-1 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Label (e.g. TikTok) *"
                  value={socForm.label}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, label: e.target.value }))
                  }
                  className="w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                />
                <input
                  type="text"
                  placeholder="Handle (e.g. @mitzuki.exe)"
                  value={socForm.handle}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, handle: e.target.value }))
                  }
                  className="w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                />
                <input
                  type="url"
                  required
                  placeholder="https://... *"
                  value={socForm.url}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, url: e.target.value }))
                  }
                  className="w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                />
                <input
                  type="text"
                  placeholder="Short description"
                  value={socForm.description}
                  onChange={(e) =>
                    setSocForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                />
                <label className="inline-flex items-center gap-2 text-xs text-ash">
                  <input
                    type="checkbox"
                    checked={socForm.isVisible}
                    onChange={(e) =>
                      setSocForm((p) => ({ ...p, isVisible: e.target.checked }))
                    }
                  />
                  Visible on public website
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="bg-electro px-5 py-2.5 font-display text-base uppercase tracking-[0.08em] text-paper hover:bg-sakura"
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
                      className="font-mono text-xs text-ash hover:text-paper"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 border-2 border-electro-line bg-euthymia divide-y divide-electro-line">
                {socials.map((l, idx) => (
                  <div
                    key={l.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-bold uppercase text-gold">
                        #{l.sortOrder} · {l.platform} ·{" "}
                        {l.isVisible ? "VISIBLE" : "HIDDEN"}
                      </p>
                      <h3 className="mt-1 font-display text-2xl uppercase text-paper">
                        {l.label}
                      </h3>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-ash underline underline-offset-4 hover:text-paper break-all"
                      >
                        {l.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => void moveSocial(idx, -1)}
                        aria-label="Move up"
                        className="border border-electro-line p-1.5 text-ash hover:text-paper disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === socials.length - 1}
                        onClick={() => void moveSocial(idx, 1)}
                        aria-label="Move down"
                        className="border border-electro-line p-1.5 text-ash hover:text-paper disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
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
                        className="border border-electro-line px-2.5 py-1.5 text-gold hover:border-gold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteSocial(l.id)}
                        className="border border-electro-line px-2.5 py-1.5 text-sakura-soft hover:border-sakura"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ SITE SETTINGS ============ */}
          {section === "settings" && (
            <div className="max-w-2xl border-2 border-electro-line bg-euthymia p-7 space-y-6">
              <div className="flex items-center justify-between border border-electro-line bg-obsidian p-4">
                <div>
                  <p className="font-display text-xl uppercase text-paper">
                    Mitztery Confession Mailbox
                  </p>
                  <p className="text-xs text-ash">
                    Pause or resume anonymous submissions in real time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void saveSettings({
                      submissionsEnabled: !settings.submissionsEnabled,
                    })
                  }
                  className={`px-4 py-2 font-mono text-xs font-bold uppercase ${
                    settings.submissionsEnabled
                      ? "bg-electro text-paper"
                      : "bg-sakura text-paper"
                  }`}
                >
                  {settings.submissionsEnabled ? "OPEN" : "PAUSED"}
                </button>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                  Paused Mailbox Message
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
                  className="mt-2 w-full border border-electro-line bg-obsidian p-3 text-sm text-paper"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                    Hero Greeting
                  </label>
                  <input
                    type="text"
                    value={settings.heroGreeting}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        heroGreeting: e.target.value,
                      }))
                    }
                    className="mt-2 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase text-gold">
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
                    className="mt-2 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] font-bold uppercase text-gold">
                  Top Announcement Banner (leave empty to hide)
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
                  placeholder="e.g. Giveaway ends Sunday at midnight!"
                  className="mt-2 w-full border border-electro-line bg-obsidian px-3 py-2 text-sm text-paper"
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
                className="bg-electro px-6 py-3 font-display text-base uppercase tracking-[0.09em] text-paper hover:bg-sakura disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save & Sync Live"}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
