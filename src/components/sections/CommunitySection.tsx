"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, ChevronDown, MapPin } from "lucide-react";
import type { PublicAnnouncement } from "@/lib/site-data";
import { formatShortDate } from "@/lib/dates";
import { HankoStamp } from "@/components/ui/DangoMark";

function isSafeClientUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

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
  const events = announcements.filter((a) => a.kind === "EVENT");
  const giveaways = announcements.filter((a) => a.kind === "GIVEAWAY");
  const notices = announcements.filter((a) => a.kind === "ANNOUNCEMENT");

  return (
    <section
      id="community"
      className="relative overflow-hidden border-b-2 border-obsidian bg-gold py-24 text-obsidian lg:py-32"
    >
      <div
        aria-hidden="true"
        className="halftone-dark pointer-events-none absolute inset-0 opacity-[0.07]"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Heading mirroring the reference's bold amber contrast block */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-obsidian">
              03 // INAZUMA GATHERING · 団子の集い
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.6rem,8.5vw,7rem)] uppercase leading-[0.88] text-obsidian">
              THE DANGO
              <br />
              <span className="text-stroke-dark">COMMUNITY</span>
            </h2>
          </div>

          <p className="max-w-sm border-l-4 border-obsidian pl-4 font-mono text-xs font-bold leading-relaxed text-obsidian/85">
            WATCH NIGHTS, COSPLAY WIPS, LATE-NIGHT VOICE CALLS, AND SPOOKY
            CONFESSION THREADS BEFORE ANYWHERE ELSE.
          </p>
        </div>

        {/* Discord Shrine Pass + Live Notice Board */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="border-2 border-obsidian bg-obsidian p-8 text-paper shadow-[16px_16px_0px_#7c3aed] sm:p-10"
            >
              <div className="flex items-center justify-between border-b-2 border-electro-line pb-5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-gold">
                  ADMIT ONE // DISCORD
                </span>
                <HankoStamp text="入室" className="text-electro-glow" />
              </div>

              <h3 className="mt-6 font-display text-4xl sm:text-5xl uppercase leading-[0.95] text-paper">
                ENTER THE{" "}
                <span className="text-electro-bright">DANGO SHRINE</span>
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-ash">
                Step off the feed and hang out directly with Mitzuki and the
                loveliest night owls on Discord.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-2 border-electro-line pt-6">
                <span className="font-mono text-[11px] text-gold">
                  discord.gg/yTuGHmDNgC
                </span>
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-paper bg-electro px-5 py-3 font-display text-base uppercase tracking-[0.09em] text-paper hover:bg-sakura transition-colors"
                >
                  <span>Join Server</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-7 border-2 border-obsidian bg-paper p-7 text-obsidian shadow-[12px_12px_0px_#0d0a14] sm:p-10">
            <div className="flex items-center justify-between border-b-2 border-obsidian pb-4">
              <h3 className="font-display text-3xl uppercase text-obsidian">
                NOTICE BOARD
              </h3>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-electro">
                掲示板 · LIVE
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="py-12 text-center sm:py-16">
                <p className="font-jp text-3xl font-black text-obsidian/20">
                  静かな夜
                </p>
                <p className="mt-3 font-display text-2xl uppercase text-obsidian">
                  NO DISPATCHES POSTED TONIGHT.
                </p>
                <p className="mx-auto mt-2 max-w-md font-mono text-xs leading-relaxed text-slate-ink">
                  Check Discord for spontaneous watch nights, cosplay drops, and
                  fresh Dango announcements.
                </p>
              </div>
            ) : (
              <div className="divide-y-2 divide-obsidian/15">
                {[...giveaways, ...events, ...notices].map((item) => (
                  <article key={item.id} className="py-5">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
                      <span
                        className={`px-2 py-0.5 ${
                          item.kind === "GIVEAWAY"
                            ? "bg-gold text-obsidian"
                            : item.kind === "EVENT"
                              ? "bg-sakura text-paper"
                              : "bg-electro text-paper"
                        }`}
                      >
                        {item.kind === "GIVEAWAY"
                          ? "GIVEAWAY"
                          : item.kind === "EVENT"
                            ? "EVENT"
                            : "NOTICE"}
                      </span>
                      {item.isPinned && (
                        <span className="bg-obsidian px-2 py-0.5 text-gold">
                          PINNED
                        </span>
                      )}
                      {item.eventDate && (
                        <span className="inline-flex items-center gap-1 text-obsidian">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatShortDate(item.eventDate)}
                        </span>
                      )}
                      {item.eventLocation && (
                        <span className="inline-flex items-center gap-1 text-slate-ink">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.eventLocation}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-display text-2xl uppercase text-obsidian">
                      {item.title}
                    </h4>
                    {item.imageUrl && (
                      <div className="mt-3 max-w-md overflow-hidden border-2 border-obsidian bg-obsidian">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="block max-h-64 w-full object-contain bg-obsidian"
                        />
                      </div>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate-ink whitespace-pre-line">
                      {item.body}
                    </p>
                    {item.ctaUrl && isSafeClientUrl(item.ctaUrl) && (
                      <div className="mt-4">
                        <a
                          href={item.ctaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 border-2 border-obsidian px-4 py-2 font-display text-sm uppercase tracking-[0.09em] transition-transform hover:-translate-y-0.5 ${
                            item.kind === "GIVEAWAY"
                              ? "bg-electro text-paper hover:bg-obsidian"
                              : "bg-obsidian text-paper hover:bg-electro"
                          }`}
                        >
                          <span>
                            {item.ctaLabel ||
                              (item.kind === "GIVEAWAY"
                                ? "Enter Giveaway"
                                : "Open Link")}
                          </span>
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Community Guidelines Accordion */}
        <div className="mt-16 border-t-2 border-obsidian pt-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-obsidian">
                HOUSE PROTOCOL
              </p>
              <h3 className="mt-2 font-display text-4xl uppercase leading-none text-obsidian">
                COMMUNITY GUIDELINES
              </h3>
            </div>

            <div className="lg:col-span-8 divide-y-2 divide-obsidian border-y-2 border-obsidian">
              {COMMUNITY_GUIDELINES.map((rule, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={rule.number}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs font-bold text-electro-deep">
                          {rule.number}
                        </span>
                        <span className="font-display text-2xl uppercase text-obsidian">
                          {rule.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-obsidian transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-9 max-w-xl font-mono text-xs leading-relaxed text-obsidian/85">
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
