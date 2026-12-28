"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

const AUTO_SLIDE_MS = 6500;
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
  const [muted, setMuted] = useState(true);
  // Staggered mount wave so the active video starts instantly, then neighbors, then outer cards
  const [mountWave, setMountWave] = useState<0 | 1 | 2 | 3>(0);
  const [loadedKeys, setLoadedKeys] = useState<Record<string, boolean>>({});
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});
  const [progressKey, setProgressKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  // Wave 1: center immediately | Wave 2: side cards (+350ms) | Wave 3: remaining (+1100ms)
  useEffect(() => {
    setMountWave(1);
    const t2 = window.setTimeout(() => setMountWave(2), 350);
    const t3 = window.setTimeout(() => setMountWave(3), 1100);
    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  // Fast cached cover thumbnails sit behind iframes during the brief initial buffer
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
    setAutoSlide(false);
  }, []);

  // Pause auto-scroll whenever the user taps directly inside a TikTok iframe
  useEffect(() => {
    const handleWindowBlur = () => {
      window.setTimeout(() => {
        const el = document.activeElement;
        if (
          el &&
          el.tagName === "IFRAME" &&
          sectionRef.current?.contains(el)
        ) {
          setAutoSlide(false);
        }
      }, 0);
    };

    window.addEventListener("blur", handleWindowBlur);
    return () => window.removeEventListener("blur", handleWindowBlur);
  }, []);

  // Always auto-slides on its own unless user explicitly clicks Pause
  // (No full-section hover trap that silently freezes scrolling!)
  useEffect(() => {
    if (!autoSlide) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % COUNT);
      setProgressKey((k) => k + 1);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [autoSlide]);

  return (
    <section
      ref={sectionRef}
      id="reels"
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

      {/* Horizontal Auto-Sliding Stage: ALL cards mount once (staggered) and stay PLAYING live! */}
      <div className="relative z-10 mt-10 mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="relative mx-auto flex h-[645px] sm:h-[668px] items-center justify-center overflow-hidden">
          {MITZUKI_REELS.map((reel, idx) => {
            const offset = getCircularOffset(idx, activeIndex);
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const isVisible = absOffset <= 2;

            // Stagger iframe mounting so page loads fast AND all visible videos play live with zero reload on slide
            const shouldMountIframe =
              (mountWave >= 1 && isActive) ||
              (mountWave >= 2 && absOffset === 1) ||
              mountWave >= 3;

            const liveThumb = !failedThumbs[reel.id] ? thumbs[reel.id] : null;
            const coverSrc = liveThumb || reel.fallbackCover;
            // Only unmute the active centered reel so audio doesn't overlap across videos
            const reelMuted = isActive ? muted : true;
            const embedKey = `${reel.id}-${reelMuted ? "m" : "s"}`;
            const isFrameReady = Boolean(loadedKeys[embedKey]);
            const embedSrc = `https://www.tiktok.com/player/v1/${reel.id}?autoplay=1&loop=1&muted=${
              reelMuted ? 1 : 0
            }&controls=1&rel=0&music_info=0&description=0&timestamp=0&fullscreen_button=0`;

            const translateX = offset * 342;
            const scale = isActive ? 1 : absOffset === 1 ? 0.84 : 0.68;
            const opacity = isActive ? 1 : absOffset === 1 ? 0.85 : isVisible ? 0.42 : 0;
            const zIndex = isActive ? 30 : absOffset === 1 ? 20 : absOffset === 2 ? 10 : 0;

            return (
              <motion.article
                key={reel.id}
                initial={false}
                onPointerDown={() => setAutoSlide(false)}
                animate={{
                  x: translateX,
                  scale,
                  opacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 210,
                  damping: 26,
                }}
                style={{
                  zIndex,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                className={`absolute flex w-[312px] sm:w-[328px] flex-col border-2 bg-euthymia transition-colors ${
                  isActive
                    ? "border-paper shadow-[14px_14px_0px_#7c3aed]"
                    : "border-electro-line hover:border-gold"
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

                {/* Live Auto-Slide Progress Bar */}
                <div className="h-[3px] w-full bg-obsidian overflow-hidden">
                  {isActive && autoSlide && (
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

                {/* Vertical 9:16 Stage — LIVE Auto-Playing Video (NO paused play overlay!) */}
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-void">
                  {/* Cover thumbnail underneath prevents blank box while iframe boots */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverSrc}
                    alt={reel.caption}
                    loading="eager"
                    onError={() =>
                      setFailedThumbs((prev) => ({ ...prev, [reel.id]: true }))
                    }
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
                      isFrameReady ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {shouldMountIframe && (
                    <iframe
                      key={embedKey}
                      src={embedSrc}
                      title={reel.caption}
                      scrolling="no"
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      onLoad={() =>
                        setLoadedKeys((prev) => ({ ...prev, [embedKey]: true }))
                      }
                      style={{ overflow: "hidden", scrollbarWidth: "none" }}
                      className={`relative z-10 block h-full w-full overflow-hidden border-0 transition-opacity duration-300 ${
                        isFrameReady ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  )}

                  {/* Transparent click layer ONLY on side cards so clicking slides that video to center */}
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => selectReel(idx)}
                      aria-label={`Center video: ${reel.caption}`}
                      className="absolute inset-0 z-20 cursor-pointer bg-transparent"
                    />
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

        {/* Bottom Index Selector Bar */}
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
    </section>
  );
}
