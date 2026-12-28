"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  PublicAnnouncement,
  PublicSiteSettings,
  PublicSocialLink,
} from "@/lib/site-data";
import { IntroCurtain } from "@/components/ui/IntroCurtain";
import { ElectroCursor } from "@/components/ui/ElectroCursor";
import { BgAudioPlayer } from "@/components/ui/BgAudioPlayer";
import { OmikujiModal } from "@/components/ui/OmikujiEasterEgg";
import { LiveAnnouncementPopup } from "@/components/ui/LiveAnnouncementPopup";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { TikTokCarouselSection } from "@/components/sections/TikTokCarouselSection";
import { ConfessionSection } from "@/components/sections/ConfessionSection";
import { CommunitySection } from "@/components/sections/CommunitySection";
import { SocialsSection } from "@/components/sections/SocialsSection";
import { Footer } from "@/components/sections/Footer";

interface PublicHubClientProps {
  settings: PublicSiteSettings;
  announcements: PublicAnnouncement[];
  socialLinks: PublicSocialLink[];
}

const DISMISSED_POPUPS_KEY = "mitzuki_dismissed_popups_v1";

function findActivePopup(
  announcements: PublicAnnouncement[]
): PublicAnnouncement | null {
  const now = Date.now();
  const eligible = announcements.filter((a) => {
    if (!a.showAsPopup) return false;
    if (a.popupExpiresAt && new Date(a.popupExpiresAt).getTime() <= now) {
      return false;
    }
    return true;
  });

  if (eligible.length === 0) return null;

  // Always show the most recently pushed/updated live popup first
  eligible.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return eligible[0];
}

function getPopupToken(a: PublicAnnouncement): string {
  return `${a.id}:${a.updatedAt}`;
}

export function PublicHubClient({
  settings: initialSettings,
  announcements: initialAnnouncements,
  socialLinks: initialSocials,
}: PublicHubClientProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [socialLinks, setSocialLinks] = useState(initialSocials);
  const [omikujiOpen, setOmikujiOpen] = useState(false);
  const [dismissedTokens, setDismissedTokens] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DISMISSED_POPUPS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setDismissedTokens(parsed);
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  const refreshLiveSiteData = useCallback(async () => {
    try {
      const res = await fetch("/api/public/site-data", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings: PublicSiteSettings;
        announcements: PublicAnnouncement[];
        socialLinks: PublicSocialLink[];
      };
      setSettings(data.settings);
      setAnnouncements(data.announcements);
      setSocialLinks(data.socialLinks);
    } catch {
      // ignore transient network errors
    }
  }, []);

  // Real-time Server-Sent Events subscription + resilient fallback polling
  useEffect(() => {
    let source: EventSource | null = null;
    try {
      source = new EventSource("/api/public/events");
      source.addEventListener("update", () => {
        void refreshLiveSiteData();
      });
    } catch {
      source = null;
    }

    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshLiveSiteData();
      }
    }, 15000);

    return () => {
      source?.close();
      window.clearInterval(pollInterval);
    };
  }, [refreshLiveSiteData]);

  const activePopup = hydrated ? findActivePopup(announcements) : null;
  const visiblePopup =
    activePopup && !dismissedTokens.includes(getPopupToken(activePopup))
      ? activePopup
      : null;

  function dismissPopup() {
    if (!activePopup) return;
    const token = getPopupToken(activePopup);
    const next = Array.from(new Set([...dismissedTokens.slice(-20), token]));
    setDismissedTokens(next);
    try {
      window.localStorage.setItem(DISMISSED_POPUPS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  const discordUrl =
    socialLinks.find((l) => l.platform === "DISCORD")?.url ||
    "https://discord.gg/yTuGHmDNgC";

  const originalFormUrl =
    socialLinks.find((l) => l.platform === "FORM")?.url ||
    "https://docs.google.com/forms/d/e/1FAIpQLSdjCPt04cSzBC0FZWNAfTo5U9qi82qiCbxIMuMP9s62yktM-w/viewform?usp=header";

  return (
    <>
      <ElectroCursor />
      <IntroCurtain />
      <Navbar bannerMessage={settings.bannerMessage} />
      <main>
        <HeroSection
          greeting={settings.heroGreeting}
          discordUrl={discordUrl}
          onSecretTrigger={() => setOmikujiOpen(true)}
        />
        <AboutSection socialLinks={socialLinks} />
        <TikTokCarouselSection />
        <ConfessionSection
          submissionsEnabled={settings.submissionsEnabled}
          submissionsPausedMessage={settings.submissionsPausedMessage}
          maxStoryLength={settings.maxStoryLength}
          originalFormUrl={originalFormUrl}
        />
        <CommunitySection
          announcements={announcements}
          discordUrl={discordUrl}
        />
        <SocialsSection socialLinks={socialLinks} />
      </main>
      <Footer
        socialLinks={socialLinks}
        onSecretTrigger={() => setOmikujiOpen(true)}
      />
      <LiveAnnouncementPopup
        announcement={visiblePopup}
        onDismiss={dismissPopup}
      />
      <BgAudioPlayer />
      <OmikujiModal open={omikujiOpen} onClose={() => setOmikujiOpen(false)} />
    </>
  );
}
