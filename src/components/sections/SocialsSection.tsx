"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";
import { TiltFrame } from "@/components/ui/TiltFrame";
import { HankoStamp } from "@/components/ui/DangoMark";

function getPlatformKanji(platform: PublicSocialLink["platform"]): string {
  switch (platform) {
    case "TIKTOK":
      return "動画";
    case "INSTAGRAM":
      return "写真";
    case "DISCORD":
      return "集い";
    case "TIP_BOX":
      return "心付";
    case "FORM":
      return "書簡";
    default:
      return "栞";
  }
}

export function SocialsSection({
  socialLinks,
}: {
  socialLinks: PublicSocialLink[];
}) {
  const tiktok = socialLinks.find((l) => l.platform === "TIKTOK");
  const instagram = socialLinks.find((l) => l.platform === "INSTAGRAM");
  const discord = socialLinks.find((l) => l.platform === "DISCORD");
  const tipBox = socialLinks.find((l) => l.platform === "TIP_BOX");
  const others = socialLinks.filter(
    (l) =>
      l.id !== tiktok?.id &&
      l.id !== instagram?.id &&
      l.id !== discord?.id &&
      l.id !== tipBox?.id
  );

  return (
    <section
      id="socials"
      className="relative overflow-hidden bg-sumi text-washi paper-grain-dark border-b border-ink-line"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink-line pb-10">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-sakura">
              <span>04</span>
              <span className="h-px w-8 bg-crimson" />
              <span>Social Directory</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.35rem)] font-normal leading-[1.02] tracking-[-0.025em] text-washi">
              Every corner where
              <br />
              <span className="italic text-amber-soft">Mitzuki leaves a light on.</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-muted-dark">
            Collected from Mitzuki&rsquo;s official directory — tap any artifact
            below to step outside.
          </p>
        </div>

        {/* Distinct Asymmetrical Artifact Composition (Zero identical 3-card rows) */}
        <div className="mt-14 grid gap-7 lg:grid-cols-12">
          {/* TikTok — Tall Midnight Film-Strip Sleeve */}
          {tiktok && (
            <TiltFrame maxTilt={5} className="lg:col-span-5">
              <a
                href={tiktok.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full min-h-[380px] flex-col justify-between border border-ink-line bg-lacquer p-8 transition-colors hover:border-crimson sm:p-10"
              >
                {/* Film-strip perforation edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-4 right-4 flex flex-col justify-between"
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-1.5 border border-ink-line bg-sumi"
                    />
                  ))}
                </div>

                <div className="flex items-start justify-between pr-6">
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-crimson">
                    Reel · Primary Feed
                  </span>
                  <span className="font-jp text-lg text-muted-dark group-hover:text-amber-soft transition-colors">
                    {getPlatformKanji(tiktok.platform)}
                  </span>
                </div>

                <div className="pr-6">
                  <p className="font-mono text-xs text-amber-soft">
                    {tiktok.handle || "@mitzuki.exe"}
                  </p>
                  <h3 className="mt-2 font-display text-5xl sm:text-6xl leading-none text-washi transition-transform duration-300 group-hover:translate-x-1">
                    {tiktok.label}
                  </h3>
                  <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-dark">
                    {tiktok.description}
                  </p>
                  <div className="mt-8 inline-flex items-center gap-2 border-b border-crimson pb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-washi">
                    <span>Watch on TikTok</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </div>
              </a>
            </TiltFrame>
          )}

          {/* Right Cluster: Instagram Polaroid + Discord Pass + Tip Box Ledger */}
          <div className="lg:col-span-7 grid gap-7 sm:grid-cols-12">
            {/* Instagram — Tilted Warm Paper Polaroid */}
            {instagram && (
              <TiltFrame maxTilt={6} className="sm:col-span-6">
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex h-full min-h-[260px] flex-col justify-between border border-sumi bg-washi p-6 text-sumi paper-grain-light shadow-[8px_8px_0px_#4f6b4e] transition-transform duration-300 hover:-rotate-1"
                >
                  {/* Subtle washi tape strip */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 border border-paper-line bg-sakura/80"
                  />

                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-light">
                      Snapshot Archive
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-sumi transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>

                  <div className="mt-10">
                    <h3 className="font-display text-3xl text-sumi">
                      {instagram.label}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-crimson">
                      {instagram.handle || "@mitzuki.exe"}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-light">
                      {instagram.description}
                    </p>
                  </div>
                </a>
              </TiltFrame>
            )}

            {/* Dango Tip Box — Wooden Offering Box (Saisen-bako) */}
            {tipBox && (
              <TiltFrame maxTilt={6} className="sm:col-span-6">
                <a
                  href={tipBox.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex h-full min-h-[260px] flex-col justify-between border border-amber/50 bg-cedar p-6 text-washi transition-colors hover:border-amber-soft"
                >
                  {/* Wooden slat lines */}
                  <div
                    aria-hidden="true"
                    className="space-y-1.5 border-b border-amber/25 pb-4"
                  >
                    <div className="h-1 w-full bg-sumi/70" />
                    <div className="h-1 w-full bg-sumi/70" />
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-soft">
                        Offering Box · 賽銭箱
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-amber-soft transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                    <h3 className="mt-3 font-display text-3xl text-washi">
                      {tipBox.label}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-dark">
                      {tipBox.description}
                    </p>
                  </div>
                </a>
              </TiltFrame>
            )}

            {/* Discord — Wide Horizontal Ticket */}
            {discord && (
              <div className="sm:col-span-12">
                <motion.a
                  href={discord.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ x: 4 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className="group flex flex-wrap items-center justify-between gap-6 border border-matcha/70 bg-lacquer p-6 transition-colors hover:bg-cedar sm:px-8"
                >
                  <div className="flex items-center gap-5">
                    <HankoStamp
                      text={getPlatformKanji(discord.platform)}
                      className="text-matcha-soft h-12 w-12 shrink-0 text-base"
                    />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-matcha-soft">
                        {discord.handle || "Dango Lounge"}
                      </p>
                      <h3 className="mt-0.5 font-display text-2xl sm:text-3xl text-washi">
                        {discord.label}
                      </h3>
                      <p className="mt-1 text-sm text-muted-dark">
                        {discord.description}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-washi group-hover:text-amber-soft">
                    Join
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </motion.a>
              </div>
            )}
          </div>
        </div>

        {/* Remaining Archive / Owner-Added Links as Ruled Postal Slips */}
        {others.length > 0 && (
          <div className="mt-10 border-t border-ink-line pt-6 divide-y divide-ink-line">
            {others.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-wrap items-center justify-between gap-4 py-5 transition-colors hover:text-amber-soft"
              >
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <span className="font-jp text-xs text-crimson">
                    {getPlatformKanji(link.platform)}
                  </span>
                  <span className="font-display text-xl text-washi group-hover:text-amber-soft transition-colors">
                    {link.label}
                  </span>
                  {link.description && (
                    <span className="text-sm text-muted-dark">
                      — {link.description}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-dark group-hover:text-washi">
                  Open
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
