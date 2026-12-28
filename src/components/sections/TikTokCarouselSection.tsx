"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [muted, setMuted] = useState(true);
  const [pausedByHover, setPausedByHover] = useState(false);
  const [inView, setInView] = useState(false);

  const count = MITZUKI_REELS.length;
  const active = MITZUKI_REELS[activeIndex];
  const prevIndex = (activeIndex - 1 + count) % count;
  const nextIndex = (activeIndex + 1) % count;

  useEffect(() => {
    if (!autoAdvance || pausedByHover) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % count);
    }, 18000);
    return () => window.clearInterval(timer);
  }, [autoAdvance, pausedByHover, count]);

  function step(delta: -1 | 1) {
    setActiveIndex((i) => (i + delta + count) % count);
  }

  // TikTok's official player/v1 supports clean muted autoplay + looping inside an iframe
  const embedSrc = `https://www.tiktok.com/player/v1/${active.id}?autoplay=1&loop=1&muted=${muted ? 1 : 0}&rel=0&music_info=0&description=0`;

  return (
    <motion.section
      id="reels"
      onViewportEnter={() => setInView(true)}
      viewport={{ once: true, amount: 0.15 }}
      onMouseEnter={() => setPausedByHover(true)}
      onMouseLeave={() => setPausedByHover(false)}
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian py-24 text-paper lg:py-28"
      style={{
        backgroundImage:
          "radial-gradient(circle at 50% 42%, rgba(124, 58, 237, 0.24), #0D0A14 62%)",
      }}
    >
      <div
        aria-hidden="true"
        className="halftone-electro pointer-events-none absolute inset-0 opacity-15"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-7">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
              REELS // @MITZUKI.EXE · 動画記録
            </p>
            <h2 className="mt-2 font-display text-[clamp(3rem,7.2vw,5.8rem)] uppercase leading-[0.9] text-paper">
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
              onClick={() => setAutoAdvance((v) => !v)}
              aria-pressed={autoAdvance}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                autoAdvance
                  ? "border-gold bg-gold text-obsidian"
                  : "border-electro-line bg-euthymia text-ash hover:border-gold hover:text-paper"
              }`}
            >
              {autoAdvance ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Auto-Slide ON
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Auto-Slide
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

        {/* 3-Card Stage Carousel */}
        <div className="mt-12 grid items-center gap-6 lg:grid-cols-12">
          {/* Left Side Preview Deck */}
          <button
            type="button"
            onClick={() => setActiveIndex(prevIndex)}
            className="hidden lg:flex lg:col-span-3 flex-col justify-between border border-electro-line bg-euthymia/70 p-6 text-left opacity-70 -rotate-2 transition-all hover:opacity-100 hover:rotate-0 hover:border-electro-bright h-[380px]"
          >
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                PREV · {String(prevIndex + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 font-display text-3xl uppercase leading-none text-paper">
                {MITZUKI_REELS[prevIndex].tag}
              </p>
              <p className="mt-3 font-mono text-xs leading-relaxed text-ash">
                {MITZUKI_REELS[prevIndex].caption}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-electro-glow">
              <ArrowLeft className="h-4 w-4" />
              Play Previous
            </span>
          </button>

          {/* Center Active Auto-Playing Video Frame */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${active.id}-${muted ? "m" : "s"}`}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[356px] border-2 border-paper bg-void shadow-[14px_14px_0px_#7c3aed]"
              >
                <div className="flex items-center justify-between border-b-2 border-electro-line bg-euthymia px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-gold truncate">{active.tag}</span>
                  <span className="text-electro-glow shrink-0">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(count).padStart(2, "0")}
                  </span>
                </div>

                <div className="relative aspect-[9/16] max-h-[580px] w-full overflow-hidden bg-void">
                  {inView ? (
                    <iframe
                      src={embedSrc}
                      title={active.caption}
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6 text-center font-mono text-xs text-ash">
                      Scroll into view to auto-play Mitzuki&rsquo;s TikTok reel
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t-2 border-electro-line bg-euthymia px-4 py-3">
                  <p className="text-xs text-paper/90 line-clamp-1">
                    {active.caption}
                  </p>
                  <a
                    href={active.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold uppercase text-gold hover:underline"
                  >
                    <span>TikTok</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Side Preview Deck */}
          <button
            type="button"
            onClick={() => setActiveIndex(nextIndex)}
            className="hidden lg:flex lg:col-span-3 flex-col justify-between border border-electro-line bg-euthymia/70 p-6 text-left opacity-70 rotate-2 transition-all hover:opacity-100 hover:rotate-0 hover:border-electro-bright h-[380px]"
          >
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                NEXT · {String(nextIndex + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 font-display text-3xl uppercase leading-none text-paper">
                {MITZUKI_REELS[nextIndex].tag}
              </p>
              <p className="mt-3 font-mono text-xs leading-relaxed text-ash">
                {MITZUKI_REELS[nextIndex].caption}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-electro-glow">
              Play Next
              <ArrowRight className="h-4 w-4" />
            </span>
          </button>
        </div>

        {/* Bottom Selector Strip */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
          {MITZUKI_REELS.map((reel, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={reel.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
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
    </motion.section>
  );
}
