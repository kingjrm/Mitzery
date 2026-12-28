"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Gift, MapPin, Megaphone, X } from "lucide-react";
import type { PublicAnnouncement } from "@/lib/site-data";
import { formatShortDate } from "@/lib/dates";
import { WaxSeal } from "@/components/ui/DangoMark";

function isSafeClientUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

interface LiveAnnouncementPopupProps {
  announcement: PublicAnnouncement | null;
  onDismiss: () => void;
}

export function LiveAnnouncementPopup({
  announcement,
  onDismiss,
}: LiveAnnouncementPopupProps) {
  const isGiveaway = announcement?.kind === "GIVEAWAY";
  const isEvent = announcement?.kind === "EVENT";

  return (
    <AnimatePresence>
      {announcement && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={announcement.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
          className="fixed inset-0 z-[94] flex items-center justify-center bg-obsidian/82 p-4 sm:p-6 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24, rotate: -1.5 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -0.4 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: "spring", stiffness: 290, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              boxShadow: isGiveaway
                ? "14px 14px 0px #e5b85a"
                : isEvent
                  ? "14px 14px 0px #e14d8c"
                  : "14px 14px 0px #7c3aed",
            }}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border-2 border-obsidian bg-paper text-obsidian"
          >
            {/* Accent Top Dispatch Bar */}
            <div
              className={`flex items-center justify-between px-5 py-3 border-b-2 border-obsidian ${
                isGiveaway
                  ? "bg-gold text-obsidian"
                  : isEvent
                    ? "bg-sakura text-paper"
                    : "bg-electro text-paper"
              }`}
            >
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em]">
                {isGiveaway ? (
                  <Gift className="h-4 w-4" />
                ) : isEvent ? (
                  <CalendarDays className="h-4 w-4" />
                ) : (
                  <Megaphone className="h-4 w-4" />
                )}
                <span>
                  {isGiveaway
                    ? "LIVE GIVEAWAY // 特別企画"
                    : isEvent
                      ? "UPCOMING EVENT // 開催案内"
                      : "LIVE ANNOUNCEMENT // 速報"}
                </span>
              </div>

              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close announcement popup"
                className="border-2 border-obsidian bg-paper p-1 text-obsidian hover:bg-obsidian hover:text-paper transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Optional Uploaded / Linked Picture */}
            {announcement.imageUrl && (
              <div className="relative w-full overflow-hidden border-b-2 border-obsidian bg-obsidian">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={announcement.imageUrl}
                  alt={announcement.title}
                  className="block max-h-[320px] w-full object-contain bg-obsidian"
                />
              </div>
            )}

            {/* Body */}
            <div className="relative p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="halftone-dark pointer-events-none absolute right-0 bottom-0 h-28 w-36 opacity-[0.06]"
              />

              <div className="flex items-start justify-between gap-4">
                <h2 className="font-display text-3xl sm:text-4xl uppercase leading-[0.98] text-obsidian">
                  {announcement.title}
                </h2>
                <WaxSeal
                  className="hidden sm:block h-12 w-12 shrink-0"
                  label={isGiveaway ? "贈" : isEvent ? "祭" : "告"}
                />
              </div>

              {(announcement.eventDate || announcement.eventLocation) && (
                <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold uppercase text-slate-ink">
                  {announcement.eventDate && (
                    <span className="inline-flex items-center gap-1 border border-obsidian/25 bg-paper-dim px-2.5 py-1">
                      <CalendarDays className="h-3.5 w-3.5 text-electro" />
                      {formatShortDate(announcement.eventDate)}
                    </span>
                  )}
                  {announcement.eventLocation && (
                    <span className="inline-flex items-center gap-1 border border-obsidian/25 bg-paper-dim px-2.5 py-1">
                      <MapPin className="h-3.5 w-3.5 text-sakura" />
                      {announcement.eventLocation}
                    </span>
                  )}
                </div>
              )}

              <p className="mt-5 max-h-[40vh] overflow-y-auto whitespace-pre-line text-[15px] leading-relaxed text-obsidian/90">
                {announcement.body}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t-2 border-obsidian pt-5">
                {announcement.ctaUrl && isSafeClientUrl(announcement.ctaUrl) ? (
                  <a
                    href={announcement.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onDismiss}
                    className={`inline-flex items-center gap-2 border-2 border-obsidian px-6 py-3 font-display text-base uppercase tracking-[0.09em] transition-transform hover:-translate-y-0.5 ${
                      isGiveaway
                        ? "bg-electro text-paper hover:bg-obsidian"
                        : "bg-obsidian text-paper hover:bg-electro"
                    }`}
                  >
                    <span>
                      {announcement.ctaLabel ||
                        (isGiveaway ? "Enter Giveaway" : "Open Link")}
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onDismiss}
                    className="border-2 border-obsidian bg-electro px-6 py-3 font-display text-base uppercase tracking-[0.09em] text-paper hover:bg-obsidian transition-colors"
                  >
                    Got it!
                  </button>
                )}

                <button
                  type="button"
                  onClick={onDismiss}
                  className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-slate-ink hover:text-obsidian"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
