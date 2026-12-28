"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  X,
} from "lucide-react";

interface TikTokReel {
  id: string;
  tag: string;
  caption: string;
  url: string;
  fallbackCover: string;
}

// Verified public videos from https://www.tiktok.com/@mitzuki.exe
const MITZUKI_REELS: TikTokReel[] = [
  {
    id: "7667895959052897557",
    tag: "PINNED · C6 RAIDEN",
    caption: "C6 Raiden is finally here! #GenshinImpact #RaidenShogun",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7667895959052897557",
    fallbackCover: "/images/raiden-hero.jpg",
  },
  {
    id: "7678651224224238868",
    tag: "PINNED · TUTORIAL",
    caption: "Raiden Shogun echo tutorial #GenshinImpact #RaidenShogun",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7678651224224238868",
    fallbackCover: "/images/shogun-mailbox.jpg",
  },
  {
    id: "7699671574445706517",
    tag: "PINNED · FEATURED",
    caption: "Pinned spotlight from @mitzuki.exe",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7699671574445706517",
    fallbackCover: "/images/mitzuki-hero.jpg",
  },
  {
    id: "7722715708739702036",
    tag: "ARCHON QUEST",
    caption: "Seeing Raiden is the cherry on top of the last Archon Quest",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7722715708739702036",
    fallbackCover: "/images/shogun-mailbox.jpg",
  },
  {
    id: "7721697906503322900",
    tag: "LORE REACTION",
    caption: "Connected the dots during the Archon Quest — 100/10!",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7721697906503322900",
    fallbackCover: "/images/raiden-hero.jpg",
  },
  {
    id: "7719846838509145365",
    tag: "PULL RITUAL",
    caption: "Tsaritsa ritual dance bago mag pull mamaya ><",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7719846838509145365",
    fallbackCover: "/images/mitzuki-hero.jpg",
  },
];

export function TikTokCarouselSection() {
  const [scrolling, setScrolling] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [modalIndex, setModalIndex] = useState<number | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Lightweight cached thumbnail fetch (zero heavy iframes on page load!)
  useEffect(() => {
    let active = true;
    fetch("/api/public/tiktok-thumbs")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { thumbs?: Array<{ id: string; thumbnailUrl: string | null }> } | null) => {
        if (!active || !data?.thumbs) return;
        const map: Record<string, string> = {};
        for (const t of data.thumbs) {
          if (t.thumbnailUrl) map[t.id] = t.thumbnailUrl;
        }
        setThumbs(map);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Keyboard navigation inside video player modal
  useEffect(() => {
    if (modalIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalIndex(null);
      if (e.key === "ArrowRight")
        setModalIndex((i) =>
          i === null ? null : (i + 1) % MITZUKI_REELS.length
        );
      if (e.key === "ArrowLeft")
        setModalIndex((i) =>
          i === null
            ? null
            : (i - 1 + MITZUKI_REELS.length) % MITZUKI_REELS.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [modalIndex]);

  const isPaused = !scrolling || hovered || modalIndex !== null;

  function nudge(direction: -1 | 1) {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 340,
      behavior: "smooth",
    });
  }

  const trackItems = [...MITZUKI_REELS, ...MITZUKI_REELS];
  const activeModalReel =
    modalIndex !== null ? MITZUKI_REELS[modalIndex] : null;

  return (
    <section
      id="reels"
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian py-20 text-paper lg:py-24"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(124, 58, 237, 0.24), #0D0A14 62%)",
      }}
    >
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-15"
      />

      {/* Section Header */}
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
              REELS // @MITZUKI.EXE · 動画記録
            </p>
            <h2 className="mt-2 font-display text-[clamp(3rem,7.2vw,5.6rem)] uppercase leading-[0.9] text-paper">
              TIKTOK{" "}
              <span className="inline-block -skew-x-6 bg-sakura px-4 py-1 text-paper">
                SPOTLIGHT
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScrolling((s) => !s)}
              aria-pressed={scrolling}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                scrolling
                  ? "border-gold bg-gold text-obsidian"
                  : "border-electro-line bg-euthymia text-ash hover:border-gold hover:text-paper"
              }`}
            >
              {scrolling ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Auto-Scroll ON
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto-Scroll PAUSED
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5 pl-1">
              <button
                type="button"
                onClick={() => nudge(-1)}
                aria-label="Scroll reels left"
                className="inline-flex h-9 w-9 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                aria-label="Scroll reels right"
                className="inline-flex h-9 w-9 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Instant-Loading 60fps Horizontal Auto-Scrolling Cover Carousel */}
      <div
        ref={scrollerRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative z-10 mt-10 w-full overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-20 bg-gradient-to-r from-obsidian to-transparent md:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-20 bg-gradient-to-l from-obsidian to-transparent md:block"
        />

        <div
          style={{
            animationPlayState: isPaused ? "paused" : "running",
            animationDuration: "38s",
          }}
          className="animate-marquee flex w-max gap-6 px-5 sm:px-8"
        >
          {trackItems.map((reel, idx) => {
            const realIndex = idx % MITZUKI_REELS.length;
            const liveThumb = !failedThumbs[reel.id] ? thumbs[reel.id] : null;
            const coverSrc = liveThumb || reel.fallbackCover;

            return (
              <article
                key={`${reel.id}-${idx}`}
                className="group relative flex w-[250px] sm:w-[275px] shrink-0 flex-col border-2 border-electro-line bg-euthymia shadow-[8px_8px_0px_#7c3aed] transition-transform duration-200 hover:-translate-y-1.5 hover:border-gold"
              >
                <div className="flex items-center justify-between gap-2 border-b-2 border-electro-line bg-obsidian px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
                  <span className="truncate text-gold">{reel.tag}</span>
                  <span className="shrink-0 text-electro-glow">
                    {String(realIndex + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Clickable Instant Thumbnail Poster — opens single fast auto-playing video modal */}
                <button
                  type="button"
                  onClick={() => setModalIndex(realIndex)}
                  aria-label={`Play TikTok video: ${reel.caption}`}
                  className="relative aspect-[9/16] w-full overflow-hidden bg-void text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverSrc}
                    alt={reel.caption}
                    loading="lazy"
                    onError={() =>
                      setFailedThumbs((prev) => ({ ...prev, [reel.id]: true }))
                    }
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Subtle bottom scrim for readable caption */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/15 to-transparent" />

                  {/* Play button overlay */}
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-paper bg-electro/90 text-paper shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-sakura">
                      <Play className="h-7 w-7 translate-x-0.5 fill-paper" />
                    </span>
                  </span>

                  <p className="pointer-events-none absolute inset-x-3 bottom-3 line-clamp-2 font-sans text-xs font-semibold leading-snug text-paper">
                    {reel.caption}
                  </p>
                </button>

                <div className="flex items-center justify-between gap-2 border-t-2 border-electro-line bg-obsidian px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => setModalIndex(realIndex)}
                    className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-electro-glow hover:text-gold"
                  >
                    Watch Now
                  </button>
                  <a
                    href={reel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] font-bold uppercase text-gold hover:underline"
                  >
                    <span>TikTok</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p className="relative z-10 mt-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-ash/75">
        Click any reel for instant auto-play · Hover to pause scrolling
      </p>

      {/* Single Fast Auto-Playing Video Theater Modal */}
      <AnimatePresence>
        {activeModalReel && modalIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeModalReel.caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalIndex(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-obsidian/90 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 290, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-[390px] flex-col border-2 border-paper bg-void shadow-[14px_14px_0px_#7c3aed]"
            >
              <div className="flex items-center justify-between gap-2 border-b-2 border-electro-line bg-euthymia px-4 py-2.5">
                <span className="truncate font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
                  {activeModalReel.tag} ({modalIndex + 1}/{MITZUKI_REELS.length})
                </span>
                <button
                  type="button"
                  onClick={() => setModalIndex(null)}
                  aria-label="Close video player"
                  className="border border-paper/40 p-1 text-paper hover:bg-paper hover:text-obsidian transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative aspect-[9/16] max-h-[70dvh] w-full bg-void">
                <iframe
                  key={activeModalReel.id}
                  src={`https://www.tiktok.com/player/v1/${activeModalReel.id}?autoplay=1&loop=1&muted=0&rel=0`}
                  title={activeModalReel.caption}
                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t-2 border-electro-line bg-euthymia px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setModalIndex(
                        (modalIndex - 1 + MITZUKI_REELS.length) %
                          MITZUKI_REELS.length
                      )
                    }
                    className="inline-flex items-center gap-1 border border-electro-line bg-obsidian px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-paper hover:border-gold hover:text-gold"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setModalIndex((modalIndex + 1) % MITZUKI_REELS.length)
                    }
                    className="inline-flex items-center gap-1 border border-electro-line bg-obsidian px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-paper hover:border-gold hover:text-gold"
                  >
                    Next
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <a
                  href={activeModalReel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-gold hover:underline"
                >
                  Open TikTok
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
