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
  Radio,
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
      {/* Subtle Electro halftone texture */}
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-[0.16]"
      />

      {/* Giant subtle kanji watermark */}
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

        {/* Discord Shrine Edict Pass + Dark Electro Notice Board */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
          {/* Left: Inazuma Discord Shrine Pass */}
          <div className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="relative overflow-hidden border-2 border-electro-bright bg-euthymia shadow-[14px_14px_0px_#7c3aed]"
            >
              {/* Thin imperial-gold & electro top bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-electro via-gold to-sakura" />

              <div className="p-7 sm:p-9">
                <div className="flex items-center justify-between border-b border-electro-line pb-5">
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

                <h3 className="mt-6 font-display text-4xl sm:text-5xl uppercase leading-[0.94] text-paper">
                  ENTER THE{" "}
                  <span className="text-electro-glow">DANGO SHRINE</span>
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-ash">
                  Step off the feed and hang out directly with Mitzuki and the
                  loveliest night owls on Discord.
                </p>

                {/* Preview of channels inside the server */}
                <div className="mt-6 space-y-1.5 font-mono text-xs">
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

                {/* Invite bar + Copy + Join */}
                <div className="mt-6 border border-electro-line bg-obsidian px-3.5 py-2.5 flex items-center justify-between gap-2">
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

          {/* Right: Dark Electro Dispatch Notice Board */}
          <div className="lg:col-span-7 border-2 border-electro-line bg-euthymia shadow-[12px_12px_0px_#160f26]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-electro-line bg-obsidian px-6 py-4 sm:px-8">
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 text-gold" />
                <h3 className="font-display text-2xl sm:text-3xl uppercase leading-none text-paper">
                  NOTICE BOARD
                </h3>
              </div>
              <span className="border border-gold/60 bg-gold/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                掲示板 · LIVE FEED
              </span>
            </div>

            <div className="p-6 sm:p-8">
              {orderedDispatches.length === 0 ? (
                <div className="border border-dashed border-electro-line bg-obsidian/55 px-6 py-14 text-center">
                  <p className="font-jp text-3xl font-black text-electro-glow/35">
                    静かな夜
                  </p>
                  <p className="mt-3 font-display text-2xl uppercase text-paper">
                    NO DISPATCHES POSTED TONIGHT.
                  </p>
                  <p className="mx-auto mt-2 max-w-md font-mono text-xs leading-relaxed text-ash">
                    Check Discord for spontaneous watch nights, cosplay drops,
                    giveaways, and fresh Dango announcements.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-electro-line">
                  {orderedDispatches.map((item) => {
                    const isGiveaway = item.kind === "GIVEAWAY";
                    const isEvent = item.kind === "EVENT";

                    return (
                      <article key={item.id} className="py-6 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 ${
                              isGiveaway
                                ? "bg-gold text-obsidian"
                                : isEvent
                                  ? "bg-sakura text-paper"
                                  : "bg-electro text-paper"
                            }`}
                          >
                            {isGiveaway ? (
                              <Gift className="h-3 w-3" />
                            ) : isEvent ? (
                              <CalendarDays className="h-3 w-3" />
                            ) : (
                              <Megaphone className="h-3 w-3" />
                            )}
                            {isGiveaway
                              ? "GIVEAWAY"
                              : isEvent
                                ? "EVENT"
                                : "NOTICE"}
                          </span>
                          {item.isPinned && (
                            <span className="border border-gold/70 bg-obsidian px-2 py-0.5 text-gold">
                              PINNED
                            </span>
                          )}
                          {item.eventDate && (
                            <span className="inline-flex items-center gap-1 text-paper/90">
                              <CalendarDays className="h-3.5 w-3.5 text-electro-glow" />
                              {formatShortDate(item.eventDate)}
                            </span>
                          )}
                          {item.eventLocation && (
                            <span className="inline-flex items-center gap-1 text-ash">
                              <MapPin className="h-3.5 w-3.5 text-sakura-soft" />
                              {item.eventLocation}
                            </span>
                          )}
                        </div>

                        <h4 className="mt-2.5 font-display text-2xl sm:text-3xl uppercase leading-tight text-paper">
                          {item.title}
                        </h4>

                        {item.imageUrl && (
                          <div className="mt-3 max-w-md overflow-hidden border border-electro-bright/70 bg-obsidian">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="block max-h-64 w-full object-contain bg-obsidian"
                            />
                          </div>
                        )}

                        <p className="mt-2.5 text-sm leading-relaxed text-ash whitespace-pre-line">
                          {item.body}
                        </p>

                        {item.ctaUrl && isSafeClientUrl(item.ctaUrl) && (
                          <div className="mt-4">
                            <a
                              href={item.ctaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-2 border-2 px-5 py-2.5 font-display text-sm uppercase tracking-[0.09em] transition-transform hover:-translate-y-0.5 ${
                                isGiveaway
                                  ? "border-gold bg-gold text-obsidian hover:bg-paper"
                                  : "border-paper bg-electro text-paper hover:bg-sakura"
                              }`}
                            >
                              <span>
                                {item.ctaLabel ||
                                  (isGiveaway ? "Enter Giveaway" : "Open Link")}
                              </span>
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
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
