"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface TikTokReel {
  id: string;
  tag: string;
  caption: string;
  url: string;
}

// Verified public videos from https://www.tiktok.com/@mitzuki.exe
const MITZUKI_REELS: TikTokReel[] = [
  {
    id: "7667895959052897557",
    tag: "PINNED · C6 RAIDEN",
    caption: "C6 Raiden is finally here! #GenshinImpact #RaidenShogun",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7667895959052897557",
  },
  {
    id: "7678651224224238868",
    tag: "PINNED · TUTORIAL",
    caption: "Raiden Shogun echo tutorial #GenshinImpact #RaidenShogun",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7678651224224238868",
  },
  {
    id: "7699671574445706517",
    tag: "PINNED · FEATURED",
    caption: "Pinned spotlight from @mitzuki.exe",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7699671574445706517",
  },
  {
    id: "7722715708739702036",
    tag: "ARCHON QUEST",
    caption: "Seeing Raiden is the cherry on top of the last Archon Quest",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7722715708739702036",
  },
  {
    id: "7721697906503322900",
    tag: "LORE REACTION",
    caption: "Connected the dots during the Archon Quest — 100/10!",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7721697906503322900",
  },
  {
    id: "7719846838509145365",
    tag: "PULL RITUAL",
    caption: "Tsaritsa ritual dance bago mag pull mamaya ><",
    url: "https://www.tiktok.com/@mitzuki.exe/video/7719846838509145365",
  },
];

export function TikTokCarouselSection() {
  const [scrolling, setScrolling] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const isPaused = !scrolling || hovered;

  function nudge(direction: -1 | 1) {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({
      left: direction * 340,
      behavior: "smooth",
    });
  }

  // Seamless infinite horizontal loop: 2 copies of the verified reels
  const trackItems = [...MITZUKI_REELS, ...MITZUKI_REELS];

  return (
    <motion.section
      id="reels"
      onViewportEnter={() => setInView(true)}
      viewport={{ once: true, amount: 0.1 }}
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
              onClick={() => setMuted((m) => !m)}
              aria-pressed={!muted}
              className="inline-flex items-center gap-1.5 border border-electro-line bg-euthymia px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-paper hover:border-gold hover:text-gold transition-colors"
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  Muted Autoplay
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-gold" />
                  Sound On
                </>
              )}
            </button>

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

      {/* Full-Bleed Continuous Horizontal Auto-Scrolling Video Carousel */}
      <div
        ref={scrollerRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative z-10 mt-10 w-full overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Soft left & right edge fades */}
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
            animationDuration: "48s",
          }}
          className="animate-marquee flex w-max gap-6 px-5 sm:px-8"
        >
          {trackItems.map((reel, idx) => {
            const embedSrc = `https://www.tiktok.com/player/v1/${reel.id}?autoplay=1&loop=1&muted=${
              muted ? 1 : 0
            }&controls=1&rel=0&music_info=0&description=0`;

            return (
              <article
                key={`${reel.id}-${idx}`}
                className="group relative flex w-[260px] sm:w-[290px] shrink-0 flex-col border-2 border-electro-line bg-euthymia shadow-[8px_8px_0px_#7c3aed] transition-transform duration-200 hover:-translate-y-1.5 hover:border-gold"
              >
                {/* Top Label Bar */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-electro-line bg-obsidian px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
                  <span className="truncate text-gold">{reel.tag}</span>
                  <span className="shrink-0 text-electro-glow">
                    {String((idx % MITZUKI_REELS.length) + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Vertical 9:16 Auto-Playing TikTok Embed */}
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-void">
                  {inView ? (
                    <iframe
                      src={embedSrc}
                      title={reel.caption}
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-5 text-center font-mono text-[11px] text-ash">
                      Loading reel...
                    </div>
                  )}
                </div>

                {/* Caption & Direct TikTok Link */}
                <div className="flex items-center justify-between gap-2.5 border-t-2 border-electro-line bg-obsidian px-3.5 py-2.5">
                  <p className="truncate text-[11px] text-paper/90">
                    {reel.caption}
                  </p>
                  <a
                    href={reel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[10px] font-bold uppercase text-gold hover:underline"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Subtle hint */}
      <p className="relative z-10 mt-5 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-ash/75">
        Hover any video to pause · Tap Sound On or Open to watch directly on TikTok
      </p>
    </motion.section>
  );
}
