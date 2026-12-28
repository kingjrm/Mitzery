"use client";

import { useCallback, useEffect, useState } from "react";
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

const AUTO_SLIDE_MS = 10000;
const COUNT = MITZUKI_REELS.length;

function getCircularOffset(index: number, activeIndex: number): number {
  let diff = index - activeIndex;
  const half = Math.floor(COUNT / 2);
  if (diff > half) diff -= COUNT;
  if (diff < -half) diff += COUNT;
  return diff;
}

export function TikTokCarouselSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSlide, setAutoSlide] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [iframeLoadedId, setIframeLoadedId] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const [progressKey, setProgressKey] = useState(0);

  // Mount live iframe cleanly on client (only 1 active iframe at a time = fast!)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch cached TikTok cover thumbnails for the surrounding carousel cards
  useEffect(() => {
    let active = true;
    fetch("/api/public/tiktok-thumbs")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            thumbs?: Array<{ id: string; thumbnailUrl: string | null }>;
          } | null
        ) => {
          if (!active || !data?.thumbs) return;
          const map: Record<string, string> = {};
          for (const t of data.thumbs) {
            if (t.thumbnailUrl) map[t.id] = t.thumbnailUrl;
          }
          setThumbs(map);
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const step = useCallback((delta: -1 | 1) => {
    setActiveIndex((prev) => (prev + delta + COUNT) % COUNT);
    setProgressKey((k) => k + 1);
  }, []);

  const selectReel = useCallback((idx: number) => {
    setActiveIndex(idx);
    setProgressKey((k) => k + 1);
  }, []);

  // Smooth horizontal auto-slide carousel advancing every 10s
  useEffect(() => {
    if (!autoSlide || hovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % COUNT);
      setProgressKey((k) => k + 1);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [autoSlide, hovered]);

  // Notice we key by reel id + mute state so the active video immediately autoplays
  const activeReel = MITZUKI_REELS[activeIndex];
  const isFrameReady = iframeLoadedId === `${activeReel.id}-${muted ? "m" : "s"}`;

  return (
    <section
      id="reels"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian py-20 text-paper lg:py-24"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(124, 58, 237, 0.28), #0D0A14 64%)",
      }}
    >
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-15"
      />

      {/* Section Header & Controls */}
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
              onClick={() => {
                setAutoSlide((s) => !s);
                setProgressKey((k) => k + 1);
              }}
              aria-pressed={autoSlide}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                autoSlide
                  ? "border-gold bg-gold text-obsidian"
                  : "border-electro-line bg-euthymia text-ash hover:border-gold hover:text-paper"
              }`}
            >
              {autoSlide ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Auto-Slide ON
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Paused
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5 pl-1">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous TikTok video"
                className="inline-flex h-9 w-9 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next TikTok video"
                className="inline-flex h-9 w-9 items-center justify-center border-2 border-electro-line bg-euthymia text-paper hover:border-gold hover:text-gold transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Auto-Sliding Stage Carousel: active card ALWAYS autoplays, neighbors stay lightweight */}
      <div className="relative z-10 mt-10 mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="relative mx-auto flex h-[545px] sm:h-[585px] items-center justify-center overflow-hidden">
          {MITZUKI_REELS.map((reel, idx) => {
            const offset = getCircularOffset(idx, activeIndex);
            const isActive = offset === 0;
            const isVisible = Math.abs(offset) <= 2;

            if (!isVisible) return null;

            const liveThumb = !failedThumbs[reel.id] ? thumbs[reel.id] : null;
            const coverSrc = liveThumb || reel.fallbackCover;
            const embedKey = `${reel.id}-${muted ? "m" : "s"}`;
            const embedSrc = `https://www.tiktok.com/player/v1/${reel.id}?autoplay=1&loop=1&muted=${
              muted ? 1 : 0
            }&controls=1&rel=0&music_info=0&description=0`;

            const translateX = offset * 305;
            const scale = isActive ? 1 : Math.abs(offset) === 1 ? 0.84 : 0.7;
            const opacity = isActive ? 1 : Math.abs(offset) === 1 ? 0.72 : 0.3;
            const zIndex = isActive ? 30 : Math.abs(offset) === 1 ? 20 : 10;

            return (
              <motion.article
                key={reel.id}
                initial={false}
                animate={{
                  x: translateX,
                  scale,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 28,
                }}
                style={{ zIndex }}
                className={`absolute flex w-[272px] sm:w-[300px] flex-col border-2 bg-euthymia transition-colors ${
                  isActive
                    ? "border-paper shadow-[14px_14px_0px_#7c3aed]"
                    : "border-electro-line hover:border-gold cursor-pointer"
                }`}
              >
                {/* Top Label Bar */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-electro-line bg-obsidian px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em]">
                  <span
                    className={`truncate ${isActive ? "text-gold" : "text-ash"}`}
                  >
                    {reel.tag}
                  </span>
                  <span className="shrink-0 text-electro-glow">
                    {String(idx + 1).padStart(2, "0")} /{" "}
                    {String(COUNT).padStart(2, "0")}
                  </span>
                </div>

                {/* Progress bar showing auto-slide timing on active reel */}
                {isActive && (
                  <div className="h-[3px] w-full bg-obsidian overflow-hidden">
                    {autoSlide && !hovered && (
                      <motion.div
                        key={progressKey}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: AUTO_SLIDE_MS / 1000,
                          ease: "linear",
                        }}
                        style={{ transformOrigin: "left" }}
                        className="h-full w-full bg-gradient-to-r from-electro via-electro-glow to-gold"
                      />
                    )}
                  </div>
                )}

                {/* Vertical 9:16 Stage */}
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-void">
                  {/* Real cover thumbnail renders instantly underneath so there is zero black screen */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverSrc}
                    alt={reel.caption}
                    loading="eager"
                    onError={() =>
                      setFailedThumbs((prev) => ({ ...prev, [reel.id]: true }))
                    }
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                      isActive && isFrameReady ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {isActive && mounted ? (
                    <iframe
                      key={embedKey}
                      src={embedSrc}
                      title={reel.caption}
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      onLoad={() => setIframeLoadedId(embedKey)}
                      className={`relative z-10 h-full w-full border-0 transition-opacity duration-300 ${
                        isFrameReady ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectReel(idx)}
                      aria-label={`Jump to and play: ${reel.caption}`}
                      className="absolute inset-0 z-10 flex flex-col items-center justify-end bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent p-4 text-left"
                    >
                      <span className="mb-auto mt-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-paper bg-electro/85 text-paper">
                        <Play className="h-5 w-5 translate-x-0.5 fill-paper" />
                      </span>
                      <p className="w-full line-clamp-2 text-[11px] font-semibold text-paper">
                        {reel.caption}
                      </p>
                    </button>
                  )}
                </div>

                {/* Footer Caption + Direct Link */}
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
              </motion.article>
            );
          })}
        </div>

        {/* Bottom Dot/Index Selector Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {MITZUKI_REELS.map((reel, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => selectReel(idx)}
                className={`border px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                  isActive
                    ? "border-gold bg-electro text-paper"
                    : "border-electro-line bg-euthymia text-ash hover:border-electro-bright hover:text-paper"
                }`}
              >
                {String(idx + 1).padStart(2, "0")} ·{" "}
                {reel.tag.replace("PINNED · ", "")}
              </button>
            );
          })}
        </div>
      </div>

      <p className="relative z-10 mt-4 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-ash/75">
        Auto-playing &amp; sliding horizontally every 10s · Hover to pause · Tap side cards to switch
      </p>
    </section>
  );
}
