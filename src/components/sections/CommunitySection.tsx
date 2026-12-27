"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, ChevronDown, MapPin } from "lucide-react";
import type { PublicAnnouncement } from "@/lib/site-data";
import { formatShortDate } from "@/lib/dates";
import { HankoStamp } from "@/components/ui/DangoMark";

const COMMUNITY_GUIDELINES = [
  {
    number: "01",
    title: "Be gentle with fellow dangos",
    detail:
      "Teasing and spooky banter are welcome, harassment never is. Treat everyone in Discord and comments like a guest sitting by the same lantern.",
  },
  {
    number: "02",
    title: "Respect anonymity & privacy",
    detail:
      "Never try to guess who submitted a confession, and leave out real names, addresses, or passwords when writing a story.",
  },
  {
    number: "03",
    title: "Keep scares cozy, not harmful",
    detail:
      "Ghost stories, urban legends, eerie dreams, and strange coincidences belong here. Graphic hate speech, threats, or explicit harm do not.",
  },
  {
    number: "04",
    title: "No spam or self-promo raids",
    detail:
      "Let's keep the notice board and Discord channels calm, readable, and fun for late-night hangouts.",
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
  const notices = announcements.filter((a) => a.kind === "ANNOUNCEMENT");

  return (
    <section
      id="community"
      className="relative bg-parchment text-sumi paper-grain-light border-b border-paper-line"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* Heading */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-matcha">
              <span>03</span>
              <span className="h-px w-8 bg-matcha" />
              <span>Dango Community</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.35rem)] font-normal leading-[1.02] tracking-[-0.025em] text-sumi">
              Pull up a stool,
              <br />
              <span className="italic text-matcha">stay for the whispers.</span>
            </h2>
          </div>
          <p className="lg:col-span-4 text-sm leading-relaxed text-muted-light">
            Our Discord parlor is the living room behind the videos — watch
            nights, reaction threads, cosplay WIPs, and late-night chats.
          </p>
        </div>

        {/* Asymmetrical Discord Ticket + Notice Board */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 items-start">
          {/* Discord Shrine Admission Pass */}
          <div className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="relative border border-sumi bg-sumi text-washi p-8 sm:p-10"
            >
              <div className="flex items-center justify-between border-b border-dashed border-ink-line pb-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-soft">
                  Admit One · Dango Pass
                </span>
                <HankoStamp text="入室" className="text-sakura" />
              </div>

              <h3 className="mt-7 font-display text-3xl leading-tight text-washi">
                The Dango
                <br />
                <span className="italic text-sakura">Discord Server</span>
              </h3>

              <p className="mt-4 text-sm leading-relaxed text-muted-dark">
                Meet fellow night owls, share spooky threads before they hit
                TikTok, catch community announcements first, and hang out with
                Mitzuki between uploads.
              </p>

              <div className="mt-8 border-t border-dashed border-ink-line pt-6 flex flex-wrap items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-dark">
                  discord.gg/yTuGHmDNgC
                </span>
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 bg-crimson px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-washi transition-colors hover:bg-crimson-deep"
                >
                  <span>Enter Server</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </motion.div>
          </div>

          {/* Live Announcements & Events Notice Board */}
          <div className="lg:col-span-7 border border-paper-line bg-washi p-7 sm:p-10">
            <div className="flex items-center justify-between border-b border-paper-line pb-4">
              <h3 className="font-display text-2xl text-sumi">
                Announcements &amp; Events
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-light">
                Notice Board · 掲示板
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="py-12 text-center sm:py-16">
                <p className="font-jp text-2xl text-muted-light/50">静かな夜</p>
                <p className="mt-3 font-display text-xl text-sumi">
                  The notice board is quiet tonight.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-light">
                  No new announcements or upcoming gatherings are pinned right
                  now. Hop into Discord for spontaneous watch nights and fresh
                  Dango updates.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-paper-line">
                {events.map((event) => (
                  <article key={event.id} className="py-6">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-crimson">
                      <span>Upcoming Event</span>
                      {event.isPinned && <span className="text-amber">Pinned</span>}
                      {event.eventDate && (
                        <span className="inline-flex items-center gap-1 text-sumi">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatShortDate(event.eventDate)}
                        </span>
                      )}
                      {event.eventLocation && (
                        <span className="inline-flex items-center gap-1 text-muted-light">
                          <MapPin className="h-3.5 w-3.5" />
                          {event.eventLocation}
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-display text-xl text-sumi">
                      {event.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted-light whitespace-pre-line">
                      {event.body}
                    </p>
                  </article>
                ))}

                {notices.map((notice) => (
                  <article key={notice.id} className="py-6">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-matcha">
                      <span>Announcement</span>
                      {notice.isPinned && <span className="text-amber">Pinned</span>}
                      <span className="text-muted-light">
                        {formatShortDate(notice.createdAt)}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-xl text-sumi">
                      {notice.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-muted-light whitespace-pre-line">
                      {notice.body}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Community Guidelines Accordion Ledger */}
        <div className="mt-16 border-t border-sumi/20 pt-12">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-crimson">
                Community Guidelines
              </p>
              <h3 className="mt-2 font-display text-3xl text-sumi">
                Keeping the lantern warm for everyone.
              </h3>
            </div>

            <div className="lg:col-span-8 divide-y divide-paper-line border-y border-paper-line">
              {COMMUNITY_GUIDELINES.map((rule, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={rule.number}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-crimson"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-crimson">
                          {rule.number}
                        </span>
                        <span className="font-display text-lg sm:text-xl text-sumi">
                          {rule.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted-light transition-transform duration-300 ${
                          isOpen ? "rotate-180 text-crimson" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-9 max-w-xl text-sm leading-relaxed text-muted-light">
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
