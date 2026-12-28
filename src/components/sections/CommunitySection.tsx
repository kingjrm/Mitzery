"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Gift,
  Hash,
  MapPin,
  Megaphone,
  Pin,
} from "lucide-react";
import type { PublicAnnouncement } from "@/lib/site-data";
import { formatShortDate } from "@/lib/dates";
import { ElectroCrest, HankoStamp } from "@/components/ui/DangoMark";

function isSafeClientUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const SHRINE_CHANNELS = [
  { name: "announcements", note: "Giveaways & drops" },
  { name: "mitztery-threads", note: "Late-night scares" },
  { name: "cosplay-lounge", note: "WIPs & photos" },
  { name: "watch-nights", note: "Voice calls" },
];

const COMMUNITY_GUIDELINES = [
  {
    number: "01",
    title: "RESPECT EVERY DANGO",
    detail:
      "Teasing and spooky banter are welcome, harassment never is. Treat everyone in Discord and comments like an honored shrine guest.",
  },
  {
    number: "02",
    title: "PROTECT ANONYMITY",
    detail:
      "Never try to guess or expose who sent a confession, and leave real names, addresses, or passwords out of every story.",
  },
  {
    number: "03",
    title: "KEEP SCARES COZY & SAFE",
    detail:
      "Ghost stories, urban legends, eerie dreams, and strange memories belong here. Hate speech, threats, or explicit harm do not.",
  },
  {
    number: "04",
    title: "ZERO SPAM OR SELF-PROMO RAIDS",
    detail:
      "Keep channels calm, readable, and fun for late-night hangouts and watch parties.",
  },
];

// Deterministic playful tilt so SSR/CSR match with zero hydration mismatch
const NOTE_TILTS = [-2.2, 1.8, -1.2, 2.4, -1.8, 1.2];

function getStickyStyle(kind: PublicAnnouncement["kind"]) {
  if (kind === "GIVEAWAY") {
    return {
      paper: "#F6D47A",
      fold: "#D7AF47",
      tape: "rgba(124, 58, 237, 0.78)",
      pinColor: "#E14D8C",
      tagBg: "#0D0A14",
      tagInk: "#F6D47A",
      label: "GIVEAWAY",
      jp: "特別企画",
    };
  }
  if (kind === "EVENT") {
    return {
      paper: "#F8C8DD",
      fold: "#DC9EB9",
      tape: "rgba(229, 184, 90, 0.85)",
      pinColor: "#7C3AED",
      tagBg: "#0D0A14",
      tagInk: "#F8C8DD",
      label: "EVENT",
      jp: "開催案内",
    };
  }
  return {
    paper: "#E9E1FA",
    fold: "#C7B6E8",
    tape: "rgba(225, 77, 140, 0.75)",
    pinColor: "#E5B85A",
    tagBg: "#2E1065",
    tagInk: "#F2EFF5",
    label: "NOTICE",
    jp: "お知らせ",
  };
}

export function CommunitySection({
  announcements,
  discordUrl,
}: {
  announcements: PublicAnnouncement[];
  discordUrl: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const events = announcements.filter((a) => a.kind === "EVENT");
  const giveaways = announcements.filter((a) => a.kind === "GIVEAWAY");
  const notices = announcements.filter((a) => a.kind === "ANNOUNCEMENT");
  const orderedDispatches = [...giveaways, ...events, ...notices];

  const displayInvite = (() => {
    try {
      const u = new URL(discordUrl);
      return `${u.hostname.replace(/^www\./, "")}${u.pathname}`;
    } catch {
      return "discord.gg/yTuGHmDNgC";
    }
  })();

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(discordUrl);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <section
      id="community"
      className="relative overflow-hidden border-b-2 border-electro-line bg-void py-24 text-paper lg:py-32"
      style={{
        backgroundImage:
          "radial-gradient(circle at 14% 26%, rgba(124, 58, 237, 0.28), transparent 52%), radial-gradient(circle at 88% 78%, rgba(225, 77, 140, 0.14), transparent 46%)",
      }}
    >
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-[0.16]"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 top-10 select-none font-jp text-[clamp(8rem,20vw,17rem)] font-black leading-none text-paper/[0.03]"
      >
        団子
      </span>

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* On-Theme Electro Shrine Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-8">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
              03 // INAZUMA GATHERING · 団子の集い
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.2rem,8vw,6.4rem)] uppercase leading-[0.9] text-paper">
              THE DANGO{" "}
              <span className="inline-block -skew-x-6 bg-electro px-4 py-1 text-paper">
                COMMUNITY
              </span>
            </h2>
          </div>

          <p className="max-w-sm border-l-4 border-gold pl-4 font-mono text-xs leading-relaxed text-ash">
            Watch nights, cosplay WIPs, late-night voice calls, and spooky
            confession threads before anywhere else.
          </p>
        </div>

        {/* Discord Shrine Pass + Unique Animated Sticky-Notes Bulletin Board */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
          {/* Left: Inazuma Discord Shrine Pass */}
          <div className="lg:col-span-4">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="relative overflow-hidden border-2 border-electro-bright bg-euthymia shadow-[12px_12px_0px_#7c3aed]"
            >
              <div className="h-1.5 w-full bg-gradient-to-r from-electro via-gold to-sakura" />

              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-electro-line pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center border border-gold/70 bg-obsidian">
                      <ElectroCrest className="h-6 w-6 text-electro-glow" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                        ADMIT ONE // DISCORD
                      </p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                        Official Dango Lounge
                      </p>
                    </div>
                  </div>
                  <HankoStamp text="入室" className="text-electro-glow" />
                </div>

                <h3 className="mt-5 font-display text-3xl sm:text-4xl uppercase leading-[0.94] text-paper">
                  ENTER THE{" "}
                  <span className="text-electro-glow">DANGO SHRINE</span>
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ash">
                  Step off the feed and hang out directly with Mitzuki and the
                  loveliest night owls on Discord.
                </p>

                <div className="mt-5 space-y-1.5 font-mono text-xs">
                  {SHRINE_CHANNELS.map((ch) => (
                    <div
                      key={ch.name}
                      className="flex items-center justify-between border border-electro-line/70 bg-obsidian/80 px-3 py-2"
                    >
                      <span className="inline-flex items-center gap-1.5 text-paper">
                        <Hash className="h-3.5 w-3.5 text-electro-glow" />
                        {ch.name}
                      </span>
                      <span className="text-[10px] text-ash/80">{ch.note}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 border border-electro-line bg-obsidian px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[11px] font-bold text-gold">
                    {displayInvite}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyInvite()}
                    aria-label="Copy Discord invite link"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase text-ash hover:text-gold transition-colors"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-gold" />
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

                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 border-2 border-paper bg-electro px-5 py-3.5 font-display text-lg uppercase tracking-[0.1em] text-paper transition-colors hover:bg-sakura"
                >
                  <span>Join Server</span>
                  <ArrowUpRight className="h-5 w-5" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* Right: Handcrafted Pinned Sticky-Notes Shrine Board */}
          <div className="lg:col-span-8 relative border-2 border-gold/55 bg-[#140d22] p-5 sm:p-8 shadow-[14px_14px_0px_#1d1333]">
            {/* Subtle wooden/brass frame corner pins */}
            {["left-2.5 top-2.5", "right-2.5 top-2.5", "left-2.5 bottom-2.5", "right-2.5 bottom-2.5"].map(
              (pos) => (
                <span
                  key={pos}
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${pos} h-2.5 w-2.5 rounded-full border border-obsidian bg-gold/85`}
                />
              )
            )}

            {/* Fine corkboard / grid pattern */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(229, 184, 90, 0.32) 1px, transparent 1.2px)",
                backgroundSize: "18px 18px",
              }}
            />

            {/* Board Title Plate */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-gold/35 pb-4 mb-8">
              <div className="flex items-center gap-2.5">
                <Pin className="h-4 w-4 text-sakura-soft rotate-45" />
                <h3 className="font-display text-2xl sm:text-3xl uppercase leading-none text-paper">
                  SHRINE PIN BOARD
                </h3>
              </div>
              <span className="border border-gold/60 bg-obsidian/80 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                掲示板 · {orderedDispatches.length}{" "}
                {orderedDispatches.length === 1 ? "NOTE" : "NOTES"}
              </span>
            </div>

            {orderedDispatches.length === 0 ? (
              /* Lonely Pinned Sticky Note Empty State */
              <div className="relative z-10 flex justify-center py-8 sm:py-12">
                <motion.div
                  initial={{ opacity: 0, rotate: -4, y: 18 }}
                  whileInView={{ opacity: 1, rotate: -1.8, y: 0 }}
                  whileHover={{ rotate: 0, y: -6, scale: 1.02 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="relative w-full max-w-sm bg-[#E9E1FA] p-7 text-center text-obsidian shadow-[0_18px_36px_rgba(0,0,0,0.5)]"
                >
                  {/* Washi tape strip */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-3.5 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-sakura/80 shadow-sm"
                  />
                  <p className="font-jp text-3xl font-black text-electro/40">
                    静かな夜
                  </p>
                  <p className="mt-3 font-display text-2xl uppercase leading-tight text-obsidian">
                    Quiet night at the shrine.
                  </p>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-slate-ink">
                    No sticky notes pinned tonight — check Discord for watch
                    nights, cosplay drops, and surprise giveaways.
                  </p>
                  {/* Page curl */}
                  <span
                    aria-hidden="true"
                    style={{
                      clipPath: "polygon(100% 0, 0 100%, 100% 100%)",
                    }}
                    className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 bg-[#C7B6E8]"
                  />
                </motion.div>
              </div>
            ) : (
              /* Masonry-style Grid of Interactive Animated Sticky Notes */
              <div className="relative z-10 grid gap-7 sm:grid-cols-2 items-start">
                {orderedDispatches.map((item, idx) => {
                  const style = getStickyStyle(item.kind);
                  const tilt = NOTE_TILTS[idx % NOTE_TILTS.length];
                  const isGiveaway = item.kind === "GIVEAWAY";
                  const isEvent = item.kind === "EVENT";

                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 26, rotate: tilt * 2 }}
                      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
                      whileHover={{
                        y: -8,
                        rotate: 0,
                        scale: 1.02,
                        zIndex: 20,
                      }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: Math.min(idx * 0.07, 0.28),
                      }}
                      style={{
                        backgroundColor: style.paper,
                        boxShadow: "0 16px 32px rgba(0, 0, 0, 0.48)",
                      }}
                      className="group relative p-6 pb-8 text-obsidian"
                    >
                      {/* Washi tape or glowing pushpin at top */}
                      {idx % 2 === 0 ? (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: style.tape }}
                          className="pointer-events-none absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 shadow-sm"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: style.pinColor }}
                          className="pointer-events-none absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 border-obsidian shadow-md"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-paper" />
                        </span>
                      )}

                      {/* Top Tag Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian/20 pb-2.5">
                        <span
                          style={{
                            backgroundColor: style.tagBg,
                            color: style.tagInk,
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em]"
                        >
                          {isGiveaway ? (
                            <Gift className="h-3 w-3" />
                          ) : isEvent ? (
                            <CalendarDays className="h-3 w-3" />
                          ) : (
                            <Megaphone className="h-3 w-3" />
                          )}
                          {style.label}
                          {item.isPinned ? " · PINNED" : ""}
                        </span>

                        <span className="font-jp text-[11px] font-black text-obsidian/50">
                          {style.jp}
                        </span>
                      </div>

                      <h4 className="mt-3 font-display text-2xl sm:text-[26px] uppercase leading-[0.98] text-obsidian">
                        {item.title}
                      </h4>

                      {(item.eventDate || item.eventLocation) && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-bold text-obsidian/75">
                          {item.eventDate && (
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-3 w-3" />
                              {formatShortDate(item.eventDate)}
                            </span>
                          )}
                          {item.eventLocation && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {item.eventLocation}
                            </span>
                          )}
                        </div>
                      )}

                      {item.imageUrl && (
                        <div className="mt-3 -rotate-[0.6deg] border-2 border-paper bg-obsidian p-1 shadow-md">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="block max-h-52 w-full object-contain bg-obsidian"
                          />
                        </div>
                      )}

                      <p className="mt-3 text-[13px] font-medium leading-relaxed text-obsidian/88 whitespace-pre-line">
                        {item.body}
                      </p>

                      {item.ctaUrl && isSafeClientUrl(item.ctaUrl) && (
                        <div className="mt-4">
                          <a
                            href={item.ctaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 border-2 border-obsidian bg-obsidian px-4 py-2 font-display text-sm uppercase tracking-[0.09em] text-paper transition-colors hover:bg-electro"
                          >
                            <span>
                              {item.ctaLabel ||
                                (isGiveaway ? "Enter Giveaway" : "Open Link")}
                            </span>
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        </div>
                      )}

                      {/* Realistic curled sticky-note bottom-right corner */}
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: style.fold,
                          clipPath: "polygon(100% 0, 0 100%, 100% 100%)",
                        }}
                        className="pointer-events-none absolute bottom-0 right-0 h-7 w-7 transition-transform duration-200 group-hover:scale-110"
                      />
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dark Electro Shrine Protocol / Guidelines Accordion */}
        <div className="mt-16 border-t border-electro-line pt-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                SHRINE PROTOCOL · 約束
              </p>
              <h3 className="mt-2 font-display text-4xl uppercase leading-none text-paper">
                COMMUNITY <span className="text-electro-glow">GUIDELINES</span>
              </h3>
            </div>

            <div className="lg:col-span-8 divide-y divide-electro-line border-y border-electro-line">
              {COMMUNITY_GUIDELINES.map((rule, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={rule.number}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-electro-glow"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs font-bold text-gold">
                          {rule.number}
                        </span>
                        <span
                          className={`font-display text-2xl uppercase ${
                            isOpen ? "text-electro-glow" : "text-paper"
                          }`}
                        >
                          {rule.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-gold" : "text-ash"
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-9 max-w-xl font-mono text-xs leading-relaxed text-ash">
                            {rule.detail}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
