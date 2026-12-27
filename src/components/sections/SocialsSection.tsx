"use client";

import { ArrowUpRight } from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";
import { ElectroCrest } from "@/components/ui/DangoMark";

function getPlatformMeta(platform: PublicSocialLink["platform"]): {
  kanji: string;
  accent: string;
  shadow: string;
} {
  switch (platform) {
    case "TIKTOK":
      return { kanji: "動画", accent: "#7C3AED", shadow: "#7c3aed" };
    case "INSTAGRAM":
      return { kanji: "写真", accent: "#E14D8C", shadow: "#e14d8c" };
    case "DISCORD":
      return { kanji: "集い", accent: "#A855F7", shadow: "#e5b85a" };
    case "TIP_BOX":
      return { kanji: "心付", accent: "#E5B85A", shadow: "#e5b85a" };
    default:
      return { kanji: "書簡", accent: "#C084FC", shadow: "#7c3aed" };
  }
}

export function SocialsSection({
  socialLinks,
}: {
  socialLinks: PublicSocialLink[];
}) {
  return (
    <section
      id="socials"
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian py-24 text-paper lg:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-electro-line pb-8">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-electro-glow">
              04 // VERIFIED CHANNELS · 伝承と繋がり
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.2rem,8vw,6.4rem)] uppercase leading-[0.9] text-paper">
              SOCIAL <span className="text-stroke-gold">DIRECTORY</span>
            </h2>
          </div>

          <p className="max-w-xs font-mono text-xs leading-relaxed text-ash">
            EVERY OFFICIAL LINK FROM @MITZUKI.EXE — DIRECT, VERIFIED, AND
            UPDATED FROM THE OWNER VAULT.
          </p>
        </div>

        {/* Lore-Inspired Bond Connector Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border border-electro-line bg-euthymia/60 py-6 px-4">
          <span className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-paper">
            MITZUKI.EXE
          </span>
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-electro-bright bg-obsidian">
            <ElectroCrest className="h-7 w-7 text-electro-glow" />
          </div>
          <span className="font-display text-2xl sm:text-3xl uppercase tracking-[0.06em] text-gold">
            DANGO COMMUNITY
          </span>
        </div>

        {/* Sharp Brutalist Artifact Grid (varied spans, zero generic rounded cards) */}
        <div className="mt-12 grid gap-8 md:grid-cols-12">
          {socialLinks.map((link, idx) => {
            const meta = getPlatformMeta(link.platform);
            const isHeroSpan = idx === 0;
            const isWideSpan = idx === 3;
            const colSpan = isHeroSpan
              ? "md:col-span-7"
              : isWideSpan
                ? "md:col-span-7"
                : "md:col-span-5";

            return (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  boxShadow: `10px 10px 0px ${meta.shadow}`,
                }}
                className={`${colSpan} group relative flex min-h-[220px] flex-col justify-between overflow-hidden border-2 border-paper bg-euthymia p-7 transition-transform duration-200 hover:-translate-y-1.5 sm:p-8`}
              >
                <div
                  aria-hidden="true"
                  className="halftone-light pointer-events-none absolute right-0 top-0 h-32 w-40 opacity-15"
                />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <span
                    style={{ backgroundColor: meta.accent }}
                    className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-obsidian"
                  >
                    0{idx + 1} // {link.platform}
                  </span>
                  <span className="font-jp text-2xl font-black text-paper/30 group-hover:text-gold transition-colors">
                    {meta.kanji}
                  </span>
                </div>

                <div className="relative z-10 mt-8">
                  {link.handle && (
                    <p className="font-mono text-xs font-bold text-gold">
                      {link.handle}
                    </p>
                  )}
                  <h3 className="mt-1 font-display text-4xl sm:text-5xl uppercase leading-none text-paper group-hover:text-electro-glow transition-colors">
                    {link.label}
                  </h3>
                  {link.description && (
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-ash">
                      {link.description}
                    </p>
                  )}
                  <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-paper group-hover:text-gold">
                    <span>Open Channel</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
