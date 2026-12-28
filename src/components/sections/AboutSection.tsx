"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";

export function AboutSection({
  socialLinks,
}: {
  socialLinks: PublicSocialLink[];
}) {
  const quickSocials = socialLinks
    .filter(
      (l) =>
        l.platform === "TIKTOK" ||
        l.platform === "INSTAGRAM" ||
        l.platform === "DISCORD"
    )
    .slice(0, 3);

  return (
    <section
      id="about"
      className="relative overflow-hidden border-b-2 border-electro-line bg-obsidian text-paper py-24 lg:py-32"
      style={{
        backgroundImage:
          "radial-gradient(circle at 18% 48%, rgba(124, 58, 237, 0.28), #0D0A14 56%)",
      }}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-16 lg:grid-cols-12">
          {/* Left Portrait with Offset Wireframe (FIG. 01 style) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-5"
          >
            <div className="relative mx-auto max-w-[440px]">
              {/* Offset outer Electro wireframe */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-5 -top-5 bottom-5 right-5 border border-electro-bright"
              />
              {/* Main Artwork Frame */}
              <div className="relative aspect-[3/4] w-full overflow-hidden border-2 border-obsidian bg-euthymia shadow-[14px_14px_0px_#e5b85a]">
                <Image
                  src="/images/mitzuki-hero.jpg"
                  alt="Illustrated portrait of Mitzuki holding a lantern and confession letter"
                  fill
                  sizes="(max-width: 1024px) 90vw, 440px"
                  className="object-cover object-top saturate-[0.95] contrast-[1.08]"
                />
                {/* Subtle violet lightning glaze */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-electro/20 mix-blend-color"
                />
                {/* Inner Imperial Gold hairline frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 border border-gold/60"
                />
                {/* Bottom-left FIG label */}
                <div className="absolute bottom-0 left-0 border-r-2 border-t-2 border-electro-bright bg-obsidian px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                  FIG. 01 / MITZUKI.EXE
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Dossier Column */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="flex items-center justify-between border-t-2 border-gold pt-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
              <span>01 // PERSONNEL FILE</span>
              <span className="font-jp text-sm font-black text-electro-glow">
                人物記録
              </span>
            </div>

            <h2 className="mt-5 font-display text-[clamp(3.6rem,8vw,6.8rem)] uppercase leading-[0.9] tracking-[-0.01em] text-paper">
              FIND THE
              <br />
              <span className="text-electro-bright">ISTURI-TELLER</span>
            </h2>

            <p className="mt-7 max-w-xl text-base sm:text-[17px] leading-[1.75] text-ash">
              <strong className="text-paper font-bold">Mitzuki (@mitzuki.exe)</strong>{" "}
              is a cosplay creator and midnight storyteller channeling the regal
              Electro energy of Inazuma into a cozy, eerie sanctuary for her
              community — the <strong className="text-gold">Dangos</strong>.
            </p>
            <p className="mt-4 max-w-xl font-mono text-xs sm:text-[13px] leading-[1.8] text-ash/90">
              Between cosplay showcases, late-night streams, and reading anonymous
              stories that make everyone shout &ldquo;TAKUT AKUUUUU&rdquo;, this
              archive keeps every whisper and community portal under one roof.
            </p>

            {/* Sharp Dossier Spec Rows */}
            <div className="mt-8 grid sm:grid-cols-3 border border-electro-line bg-euthymia/80">
              <div className="border-b sm:border-b-0 sm:border-r border-electro-line p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Element
                </p>
                <p className="mt-1 font-display text-xl uppercase text-electro-glow">
                  ELECTRO · 雷
                </p>
              </div>
              <div className="border-b sm:border-b-0 sm:border-r border-electro-line p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Community
                </p>
                <p className="mt-1 font-display text-xl uppercase text-paper">
                  THE DANGOS
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Vault
                </p>
                <p className="mt-1 font-display text-xl uppercase text-sakura-soft">
                  ANONYMOUS
                </p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#confession"
                className="group inline-flex items-center gap-2 border-2 border-paper bg-electro px-7 py-3.5 font-display text-lg uppercase tracking-[0.08em] text-paper transition-transform hover:-translate-y-1 hover:bg-sakura"
              >
                <span>Open Confession Vault</span>
                <ArrowUpRight className="h-5 w-5" />
              </a>

              {quickSocials.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 border-b-2 border-gold pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-paper hover:text-gold transition-colors"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
