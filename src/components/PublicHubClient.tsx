"use client";

import { useState } from "react";
import type {
  PublicAnnouncement,
  PublicSiteSettings,
  PublicSocialLink,
} from "@/lib/site-data";
import { IntroCurtain } from "@/components/ui/IntroCurtain";
import { ElectroCursor } from "@/components/ui/ElectroCursor";
import { OmikujiModal } from "@/components/ui/OmikujiEasterEgg";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ConfessionSection } from "@/components/sections/ConfessionSection";
import { CommunitySection } from "@/components/sections/CommunitySection";
import { SocialsSection } from "@/components/sections/SocialsSection";
import { Footer } from "@/components/sections/Footer";

interface PublicHubClientProps {
  settings: PublicSiteSettings;
  announcements: PublicAnnouncement[];
  socialLinks: PublicSocialLink[];
}

export function PublicHubClient({
  settings,
  announcements,
  socialLinks,
}: PublicHubClientProps) {
  const [omikujiOpen, setOmikujiOpen] = useState(false);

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
      <OmikujiModal open={omikujiOpen} onClose={() => setOmikujiOpen(false)} />
    </>
  );
}
