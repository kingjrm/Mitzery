"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TiltFrame } from "@/components/ui/TiltFrame";
import { WaxSeal } from "@/components/ui/DangoMark";

interface HeroSectionProps {
  greeting: string;
  discordUrl: string;
  onSecretTrigger: () => void;
}

export function HeroSection({
  greeting,
  discordUrl,
  onSecretTrigger,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [cursorShift, setCursorShift] = useState({ x: 0, y: 0 });
  const [moonClicks, setMoonClicks] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const artworkY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setCursorShift({ x: nx * 16, y: ny * 12 });
  }

  function handleMoonClick() {
    const next = moonClicks + 1;
    setMoonClicks(next);
    if (next >= 2) {
      setMoonClicks(0);
      onSecretTrigger();
    }
  }

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden bg-sumi text-washi paper-grain-dark"
    >
      {/* Subtle architectural hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-ink-line/40 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink-line"
      />

      <div className="relative mx-auto max-w-[1320px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 lg:px-12 lg:pt-16 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <motion.div
            style={prefersReduced ? undefined : { y: copyY }}
            className="relative z-10 lg:col-span-7"
          >
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-4"
            >
              <span className="h-px w-10 bg-crimson" />
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-amber-soft">
                {greeting}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.08,
                duration: 0.75,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-7 font-display text-[clamp(3.1rem,7.2vw,6.4rem)] font-normal leading-[0.94] tracking-[-0.03em] text-washi"
            >
              Stories told
              <br />
              <span className="italic text-sakura">after midnight</span>
              <br />
              with Mitzuki.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.18,
                duration: 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 max-w-[500px] text-base leading-[1.7] text-muted-dark sm:text-[17px]"
            >
              Welcome to the quiet, slightly spooky home of{" "}
              <strong className="font-semibold text-washi">@mitzuki.exe</strong>{" "}
              and the Dango community. Pull up a chair beneath the paper
              lantern, swap stories that make you say{" "}
              <em className="font-display italic text-amber-soft">
                &ldquo;TAKUT AKUUUUU&rdquo;
              </em>
              , and slip a secret confession into the midnight mailbox.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.28,
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-10 flex flex-wrap items-center gap-4 sm:gap-5"
            >
              <MagneticButton
                href="#confession"
                className="group inline-flex items-center gap-3 bg-crimson px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:bg-crimson-deep"
              >
                <span>Share Your Story</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton
                href={discordUrl}
                external
                className="group inline-flex items-center gap-3 border border-washi/30 px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-washi transition-colors hover:border-amber-soft hover:text-amber-soft"
              >
                <span>Join the Community</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>
            </motion.div>

            {/* Editorial Metadata Bar (NOT pills or dots) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.42, duration: 0.8 }}
              className="mt-14 grid max-w-md grid-cols-3 border-t border-ink-line pt-5"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
                  Corner
                </p>
                <p className="mt-1 font-display text-sm text-washi">
                  Dango Hub
                </p>
              </div>
              <div className="border-l border-ink-line pl-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
                  Letters
                </p>
                <p className="mt-1 font-display text-sm text-washi">
                  100% Anonymous
                </p>
              </div>
              <div className="border-l border-ink-line pl-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-dark">
                  Edition
                </p>
                <p className="mt-1 font-jp text-sm text-amber-soft">
                  月夜の怪談
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Layered 3D Artwork Composition */}
          <motion.div
            style={prefersReduced ? undefined : { y: artworkY }}
            className="relative lg:col-span-5"
          >
            {/* Subtle vertical Japanese margin text */}
            <div
              aria-hidden="true"
              className="writing-vertical pointer-events-none absolute -right-1 top-6 hidden select-none font-jp text-xs tracking-[0.45em] text-muted-dark/50 xl:-right-6 xl:block"
            >
              団子と月夜の秘密の手紙
            </div>

            <TiltFrame maxTilt={6} className="relative mx-auto max-w-[440px]">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  delay: 0.14,
                  duration: 0.85,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Offset paper backdrop frame */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${-cursorShift.x * 0.4}px, ${-cursorShift.y * 0.4}px, -24px)`,
                  }}
                  className="absolute -bottom-4 -left-4 inset-x-4 top-6 border border-crimson/55 bg-lacquer transition-transform duration-200"
                />

                {/* Main Portrait Illustration */}
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-ink-line bg-sumi">
                  <Image
                    src="/images/mitzuki-hero.jpg"
                    alt="Hand-illustrated portrait of Mitzuki holding a warm amber paper lantern and a wax-sealed confession letter"
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 440px"
                    className="object-cover object-top"
                  />
                  {/* Subtle frame inner rule */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 border border-washi/15"
                  />
                </div>

                {/* Floating Dispatch Card (layered Z-depth) */}
                <div
                  style={{
                    transform: `translate3d(${cursorShift.x * 0.55}px, ${cursorShift.y * 0.55}px, 34px)`,
                  }}
                  className="absolute -bottom-6 -right-3 z-20 border border-sumi bg-washi px-4 py-3 text-sumi shadow-[6px_6px_0px_#b8424a] sm:-right-6 transition-transform duration-200"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson">
                    Tonight&rsquo;s Thread
                  </p>
                  <p className="mt-1 font-display text-sm italic text-sumi">
                    Mitztery Confession is open
                  </p>
                </div>

                {/* Interactive Secret Wax Seal / Moon Easter Egg */}
                <button
                  type="button"
                  onClick={handleMoonClick}
                  title="Tap twice if you hear a whisper"
                  aria-label="Inspect midnight wax seal charm"
                  style={{
                    transform: `translate3d(${cursorShift.x * 0.35}px, ${cursorShift.y * 0.35}px, 42px)`,
                  }}
                  className="absolute -left-5 top-8 z-20 transition-transform duration-300 hover:scale-110 hover:-rotate-6 focus-visible:outline-amber"
                >
                  <WaxSeal className="h-14 w-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" label="月" />
                </button>
              </motion.div>
            </TiltFrame>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
