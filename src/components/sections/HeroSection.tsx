"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { WaxSeal } from "@/components/ui/DangoMark";

interface HeroSectionProps {
  greeting: string;
  discordUrl: string;
  onSecretTrigger: () => void;
}

const PETALS = [
  { left: "12%", delay: "0s", duration: "13s", size: "h-2.5 w-4" },
  { left: "26%", delay: "3.5s", duration: "16s", size: "h-2 w-3.5" },
  { left: "68%", delay: "1.8s", duration: "14s", size: "h-3 w-4.5" },
  { left: "82%", delay: "5s", duration: "17s", size: "h-2 w-3" },
  { left: "91%", delay: "2.4s", duration: "15s", size: "h-2.5 w-4" },
];

export function HeroSection({
  greeting,
  discordUrl,
  onSecretTrigger,
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [taps, setTaps] = useState(0);

  function handleMove(e: React.MouseEvent<HTMLElement>) {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 14,
    });
  }

  function handleSealTap() {
    const next = taps + 1;
    setTaps(next);
    if (next >= 2) {
      setTaps(0);
      onSecretTrigger();
    }
  }

  return (
    <div id="home" className="relative bg-obsidian">
      {/* Main Poster Hero with Jagged Manga-Cut Bottom Edge */}
      <section
        onMouseMove={handleMove}
        className="hero-jagged relative flex h-[100svh] min-h-[600px] max-h-[960px] flex-col justify-end overflow-hidden bg-paper text-obsidian"
      >
        {/* Falling Sakura Petals */}
        {!prefersReduced && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-20">
            {PETALS.map((p, idx) => (
              <span
                key={idx}
                style={{
                  left: p.left,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
                className={`petal-drift absolute -top-6 ${p.size} rounded-tl-full rounded-br-full bg-sakura-soft/75`}
              />
            ))}
          </div>
        )}

        {/* Massive Electro-Violet Halftone Sun Circle */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { x: cursor.x * -0.5, y: cursor.y * -0.4 }
          }
          className="pointer-events-none absolute left-1/2 top-[56%] z-0 aspect-square w-[min(64vh,78vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electro"
        >
          <div className="halftone-dark absolute inset-0 rounded-full opacity-35" />
          <div className="absolute inset-[7%] rounded-full border-2 border-paper/30" />
        </motion.div>

        {/* Diagonal Musou no Hitotachi Electro Lightning Slash Bar */}
        <div
          aria-hidden="true"
          className="animate-electro-flicker pointer-events-none absolute left-[-10%] top-[56%] z-10 h-[12px] w-[120%] -rotate-[11deg] border-y-[3px] border-obsidian bg-gold"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[-10%] top-[58.2%] z-10 h-[5px] w-[120%] -rotate-[11deg] bg-electro-bright"
        />

        {/* Giant Background Kanji tucked cleanly behind the Electro sun */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[68px] bottom-0 z-0 flex items-center justify-center select-none overflow-hidden"
        >
          <span className="font-jp text-[clamp(9rem,28vw,26rem)] font-black leading-none tracking-[-0.04em] text-electro/25 mix-blend-multiply translate-y-4">
            雷電
          </span>
        </div>

        {/* Mega Magazine Wordmark — positioned high & wide so every letter of MITZUKI is readable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[76px] sm:top-[78px] z-10 flex justify-center select-none overflow-hidden px-2"
        >
          <span className="font-display text-[clamp(4.2rem,15.5vw,13.5rem)] uppercase leading-[0.84] tracking-[0.06em] text-obsidian">
            MITZUKI
          </span>
        </div>

        {/* Centered Portrait — sized so the crown subtly overlaps the wordmark while keeping MITZUKI readable */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { x: cursor.x * 0.4, y: cursor.y * 0.25 }
          }
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center"
        >
          <div className="hero-art-mask relative h-[72svh] sm:h-[75svh] max-h-[680px] w-full max-w-[560px]">
            <Image
              src="/images/raiden-hero.jpg"
              alt="Raiden Shogun-inspired portrait of Mitzuki"
              fill
              priority
              sizes="(max-width: 768px) 92vw, 560px"
              className="object-contain object-bottom"
            />
          </div>
        </motion.div>

        {/* Bottom-Left Editorial Copy & Brutalist CTAs — always visible above the fold */}
        <div className="relative z-30 mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-6 px-4 pb-12 pt-4 sm:px-7 sm:pb-14 lg:pb-16">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 border-2 border-obsidian bg-gold px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-obsidian shadow-[4px_4px_0px_#0d0a14]">
              <span>⚡ {greeting}</span>
            </div>

            <h1 className="mt-2.5 font-display text-[clamp(2.3rem,5.2vw,4.1rem)] uppercase leading-[0.92] tracking-[0.01em] text-obsidian drop-shadow-[0_2px_0_rgba(242,239,245,0.95)]">
              STORIES. SHADOWS.
              <br />
              <span className="inline-block bg-paper/90 px-1.5 -ml-1.5 text-electro">
                CONFESSIONS.
              </span>
            </h1>

            <p className="mt-2 inline-block bg-paper/85 px-1.5 py-0.5 font-mono text-xs sm:text-[13px] font-bold text-obsidian">
              @mitzuki.exe · Cozy eerie stories for the Dango community.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href="#confession"
                className="group inline-flex items-center gap-2 border-2 border-obsidian bg-electro px-6 py-3 font-display text-base sm:text-lg uppercase tracking-[0.09em] text-paper shadow-[6px_6px_0px_#0d0a14] transition-transform duration-200 hover:-translate-y-1 hover:bg-obsidian"
              >
                <span>Share Your Story</span>
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 border-2 border-obsidian bg-paper px-6 py-3 font-display text-base sm:text-lg uppercase tracking-[0.09em] text-obsidian shadow-[6px_6px_0px_#7c3aed] transition-transform duration-200 hover:-translate-y-1 hover:bg-obsidian hover:text-paper"
              >
                <span>Join Community</span>
                <ArrowUpRight className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Right Corner: Secret Electro Wax Seal + Animated Scroll Line */}
          <div className="flex items-end gap-6">
            <button
              type="button"
              onClick={handleSealTap}
              title="Tap twice for a secret omen"
              aria-label="Inspect electro seal easter egg"
              className="hidden sm:block transition-transform duration-300 hover:scale-110 hover:rotate-12"
            >
              <WaxSeal className="h-14 w-14 drop-shadow-[4px_4px_0px_#0d0a14]" label="雷" />
            </button>

            <div className="hidden md:flex flex-col items-center gap-3">
              <span className="writing-vertical font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-obsidian">
                SCROLL TO EXPLORE
              </span>
              <span className="relative h-14 w-[2px] bg-obsidian/20 overflow-hidden">
                <span className="animate-scroll-line absolute inset-0 bg-electro" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Bleed Kinetic Electro Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="relative z-30 -mt-1 overflow-hidden border-y-2 border-obsidian bg-electro py-3.5 text-paper"
      >
        <div className="animate-marquee flex items-center gap-8 font-display text-xl sm:text-2xl uppercase tracking-[0.12em]">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8">
              <span>MITZUKI.EXE</span>
              <span className="text-gold">★</span>
              <span>DANGO COMMUNITY</span>
              <span className="text-gold">★</span>
              <span>MITZTERY CONFESSION</span>
              <span className="text-gold">★</span>
              <span>TAKUT AKUUUUU</span>
              <span className="text-gold">★</span>
              <span className="font-jp font-black">永遠の怪談</span>
              <span className="text-gold">★</span>
              <span>RAIDEN AESTHETIC</span>
              <span className="text-gold">★</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
