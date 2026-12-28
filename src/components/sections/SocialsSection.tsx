"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Gift,
  Hash,
  Play,
  Sparkles,
} from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";
import { ElectroCrest, WaxSeal } from "@/components/ui/DangoMark";

function getPlatformTheme(platform: PublicSocialLink["platform"]): {
  kanji: string;
  accent: string;
  tag: string;
  actionLabel: string;
} {
  switch (platform) {
    case "TIKTOK":
      return {
        kanji: "動画",
        accent: "#A855F7",
        tag: "SHORT-FORM REELS & STORIES",
        actionLabel: "Open TikTok",
      };
    case "INSTAGRAM":
      return {
        kanji: "写真",
        accent: "#E14D8C",
        tag: "COSPLAY & VISUAL ARCHIVE",
        actionLabel: "Open Instagram",
      };
    case "DISCORD":
      return {
        kanji: "集い",
        accent: "#7C3AED",
        tag: "DANGO SHRINE SERVER",
        actionLabel: "Join Discord",
      };
    case "TIP_BOX":
      return {
        kanji: "心付",
        accent: "#E5B85A",
        tag: "OFFERING BOX · SUPPORT",
        actionLabel: "Open Tip Box",
      };
    case "FORM":
      return {
        kanji: "書簡",
        accent: "#C084FC",
        tag: "ORIGINAL FORM ARCHIVE",
        actionLabel: "View Form",
      };
    default:
      return {
        kanji: "栞",
        accent: "#A855F7",
        tag: "VERIFIED CHANNEL",
        actionLabel: "Open Channel",
      };
  }
}

function getHostname(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "") + (parsed.pathname !== "/" ? parsed.pathname : "");
  } catch {
    return url;
  }
}

function ChannelVisualPreview({ link }: { link: PublicSocialLink }) {
  if (link.platform === "TIKTOK") {
    return (
      <div className="border-2 border-electro-line bg-obsidian p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-electro-line pb-3">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden border border-electro-bright bg-paper">
              <Image
                src="/images/raiden-hero.jpg"
                alt="@mitzuki.exe profile preview"
                fill
                sizes="40px"
                className="object-cover object-top"
              />
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-paper">
                {link.handle || "@mitzuki.exe"}
              </p>
              <p className="font-mono text-[10px] uppercase text-electro-glow">
                TikTok Creator Feed
              </p>
            </div>
          </div>
          <span className="bg-electro px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-paper">
            REELS
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            { src: "/images/raiden-hero.jpg", label: "COSPLAY", bg: "bg-paper" },
            { src: "/images/shogun-mailbox.jpg", label: "MITZTERY", bg: "bg-void" },
            { src: "/images/mitzuki-hero.jpg", label: "STORIES", bg: "bg-void" },
          ].map((tile) => (
            <div
              key={tile.label}
              className={`relative aspect-[3/4] overflow-hidden border border-electro-line ${tile.bg}`}
            >
              <Image
                src={tile.src}
                alt={`${tile.label} preview`}
                fill
                sizes="140px"
                className="object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
              <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between">
                <span className="font-mono text-[8px] font-bold text-paper">
                  {tile.label}
                </span>
                <Play className="h-3 w-3 text-gold fill-gold" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (link.platform === "INSTAGRAM") {
    return (
      <div className="border-2 border-obsidian bg-paper p-4 text-obsidian shadow-[6px_6px_0px_#e14d8c]">
        <div className="flex items-center justify-between border-b-2 border-obsidian pb-3">
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-10 overflow-hidden border-2 border-sakura bg-paper">
              <Image
                src="/images/raiden-hero.jpg"
                alt="@mitzuki.exe Instagram preview"
                fill
                sizes="40px"
                className="object-cover object-top"
              />
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-obsidian">
                {link.handle || "@mitzuki.exe"}
              </p>
              <p className="font-mono text-[10px] uppercase text-sakura">
                Gallery Grid
              </p>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-sakura" />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { src: "/images/raiden-hero.jpg", bg: "bg-paper-dim" },
            { src: "/images/mitzuki-hero.jpg", bg: "bg-obsidian" },
            { src: "/images/shogun-mailbox.jpg", bg: "bg-obsidian" },
          ].map((tile, idx) => (
            <div
              key={idx}
              className={`relative aspect-square overflow-hidden border border-obsidian ${tile.bg}`}
            >
              <Image
                src={tile.src}
                alt={`Instagram preview frame ${idx + 1}`}
                fill
                sizes="140px"
                className="object-cover object-top"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (link.platform === "DISCORD") {
    return (
      <div className="border-2 border-electro-bright bg-obsidian p-4 sm:p-5">
        <div className="flex items-center justify-between border-b border-electro-line pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-gold bg-euthymia">
              <ElectroCrest className="h-6 w-6 text-electro-glow" />
            </div>
            <div>
              <p className="font-display text-lg uppercase leading-none text-paper">
                Dango Community
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-gold">
                Official Discord Invite
              </p>
            </div>
          </div>
          <span className="border border-gold/60 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-gold">
            SHRINE
          </span>
        </div>

        <div className="mt-3 space-y-1.5 font-mono text-xs">
          {[
            { ch: "announcements", note: "updates & events" },
            { ch: "giveaways", note: "welkin & treats" },
            { ch: "mitztery-threads", note: "late-night scares" },
            { ch: "cosplay-lounge", note: "wips & photos" },
          ].map((row) => (
            <div
              key={row.ch}
              className="flex items-center justify-between border border-electro-line/60 bg-euthymia px-3 py-2"
            >
              <span className="inline-flex items-center gap-1.5 text-paper">
                <Hash className="h-3.5 w-3.5 text-electro-glow" />
                {row.ch}
              </span>
              <span className="text-[10px] text-ash">{row.note}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (link.platform === "TIP_BOX") {
    return (
      <div className="relative overflow-hidden border-2 border-gold bg-obsidian p-6 text-center">
        <div
          aria-hidden="true"
          className="halftone-electro pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="relative z-10 flex flex-col items-center">
          <WaxSeal className="h-14 w-14" label="贈" />
          <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
            DANGO OFFERING BOX · 賽銭箱
          </p>
          <p className="mt-2 font-display text-2xl uppercase text-paper">
            Support Late-Night Stories
          </p>
          <div className="mt-4 inline-flex items-center gap-2 border border-gold/60 bg-euthymia px-4 py-2 font-mono text-xs text-gold">
            <Gift className="h-4 w-4" />
            <span>Every little treat keeps the lantern lit</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-2 border-electro-line bg-obsidian p-4 sm:p-5">
      <div className="grid grid-cols-12 gap-4 items-center">
        <div className="relative col-span-4 aspect-[3/4] overflow-hidden border border-electro-bright bg-void">
          <Image
            src="/images/shogun-mailbox.jpg"
            alt={link.label}
            fill
            sizes="120px"
            className="object-cover"
          />
        </div>
        <div className="col-span-8 space-y-2">
          <span className="inline-flex items-center gap-1 bg-electro px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-paper">
            <FileText className="h-3 w-3" />
            ARCHIVE LINK
          </span>
          <p className="font-display text-2xl uppercase leading-none text-paper">
            {link.label}
          </p>
          <p className="font-mono text-[11px] text-ash line-clamp-3">
            {link.description || "Verified external link maintained by Mitzuki."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function SocialsSection({
  socialLinks,
}: {
  socialLinks: PublicSocialLink[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (socialLinks.length === 0) return null;

  const safeIndex = activeIndex >= socialLinks.length ? 0 : activeIndex;
  const active = socialLinks[safeIndex];
  const theme = getPlatformTheme(active.platform);

  function step(delta: -1 | 1) {
    setActiveIndex(
      (prev) => (prev + delta + socialLinks.length) % socialLinks.length
    );
  }

  async function handleCopy(link: PublicSocialLink) {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopiedId(link.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  }

  return (
    <section
      id="socials"
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian py-24 text-paper lg:py-32"
      style={{
        backgroundImage:
          "radial-gradient(circle at 82% 32%, rgba(124, 58, 237, 0.22), #0D0A14 58%)",
      }}
    >
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-15"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Bold Archive Masthead */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-8">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
              04 // CHANNEL ARCHIVE · 伝承と繋がり
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.2rem,8vw,6.4rem)] uppercase leading-[0.9] text-paper">
              SOCIAL{" "}
              <span className="inline-block -skew-x-6 bg-electro px-4 py-1 text-paper">
                DIRECTORY
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-ash">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(socialLinks.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous channel"
                className="inline-flex h-10 w-10 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next channel"
                className="inline-flex h-10 w-10 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Split-Panel Console (Index Left + Live Preview Right) */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left: Numbered Channel Selector Index */}
          <div className="lg:col-span-5 border-2 border-electro-line bg-euthymia divide-y divide-electro-line">
            <div className="flex items-center justify-between bg-obsidian px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
              <span>Channel Index</span>
              <span>Select to preview</span>
            </div>

            {socialLinks.map((link, idx) => {
              const meta = getPlatformTheme(link.platform);
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={link.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className={`group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors ${
                    isSelected
                      ? "bg-plum text-paper"
                      : "text-ash hover:bg-plum/45 hover:text-paper"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      style={{
                        backgroundColor: isSelected ? meta.accent : "transparent",
                        color: isSelected ? "#0D0A14" : meta.accent,
                        borderColor: meta.accent,
                      }}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center border font-mono text-[11px] font-bold"
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-2xl uppercase leading-none text-paper">
                        {link.label}
                      </p>
                      <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                        {link.handle || link.platform}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-jp text-lg font-black shrink-0 transition-colors ${
                      isSelected ? "text-gold" : "text-paper/25"
                    }`}
                  >
                    {meta.kanji}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Live Selected Channel Dossier & Visual Preview */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  boxShadow: `14px 14px 0px ${theme.accent}`,
                }}
                className="relative overflow-hidden border-2 border-paper bg-euthymia"
              >
                {/* 5px Accent Top Bar (mirrors Genshin character modal bar!) */}
                <div
                  style={{ backgroundColor: theme.accent }}
                  className="h-1.5 w-full"
                />

                {/* Giant subtle kanji watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 top-6 select-none font-jp text-[9rem] sm:text-[11rem] font-black leading-none text-paper/[0.045]"
                >
                  {theme.kanji}
                </span>

                <div className="relative z-10 p-6 sm:p-8 space-y-6">
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span
                        style={{ backgroundColor: theme.accent }}
                        className="inline-block px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian"
                      >
                        FILE {String(safeIndex + 1).padStart(2, "0")} // {theme.tag}
                      </span>
                      <h3 className="mt-2 font-display text-4xl sm:text-5xl uppercase leading-[0.94] text-paper">
                        {active.label}
                      </h3>
                      {active.handle && (
                        <p className="mt-1 font-mono text-xs font-bold text-gold">
                          {active.handle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Platform Live Preview Card */}
                  <ChannelVisualPreview link={active} />

                  {/* Description & Destination URL */}
                  <div className="space-y-3">
                    {active.description && (
                      <p className="text-sm sm:text-[15px] leading-relaxed text-ash">
                        {active.description}
                      </p>
                    )}
                    <div className="border border-electro-line bg-obsidian px-3.5 py-2 font-mono text-[11px] text-ash truncate">
                      {getHostname(active.url)}
                    </div>
                  </div>

                  {/* Action Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-electro-line pt-5">
                    <a
                      href={active.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ backgroundColor: theme.accent }}
                      className="inline-flex items-center gap-2 border-2 border-obsidian px-6 py-3 font-display text-lg uppercase tracking-[0.09em] text-obsidian transition-transform hover:-translate-y-0.5"
                    >
                      <span>{theme.actionLabel}</span>
                      <ArrowUpRight className="h-5 w-5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleCopy(active)}
                      className="inline-flex items-center gap-2 border-2 border-electro-line bg-obsidian px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-paper hover:border-gold hover:text-gold transition-colors"
                    >
                      {copiedId === active.id ? (
                        <>
                          <Check className="h-4 w-4 text-gold" />
                          Copied Link
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy URL
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
