"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";
import { WaxSeal } from "@/components/ui/DangoMark";

export function Footer({
  socialLinks,
  onSecretTrigger,
}: {
  socialLinks: PublicSocialLink[];
  onSecretTrigger: () => void;
}) {
  return (
    <footer className="relative overflow-hidden bg-paper text-obsidian">
      {/* Bold Closing Poster Band (Mirrors TEYVAT AWAITS!) */}
      <div className="mx-auto max-w-[1400px] px-5 pt-24 pb-16 sm:px-8 lg:px-12 lg:pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[clamp(4rem,10.5vw,8.6rem)] uppercase leading-[0.86] tracking-[-0.015em] text-obsidian">
              ETERNITY
              <br />
              <span className="ml-4 sm:ml-14 inline-block text-electro">
                AWAITS
              </span>
            </h2>

            <p className="mt-7 max-w-md border-l-4 border-electro pl-5 font-mono text-xs sm:text-[13px] font-bold leading-relaxed text-obsidian/85">
              Thank you for keeping this lantern glowing, lovely dangos. Share a
              story, join the shrine, and come back whenever the night gets
              quiet. („• ֊ •„)♡
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#confession"
                className="inline-flex items-center gap-2 border-2 border-obsidian bg-obsidian px-7 py-4 font-display text-lg uppercase tracking-[0.1em] text-paper shadow-[8px_8px_0px_#7c3aed] transition-transform hover:-translate-y-1 hover:bg-electro"
              >
                <span>Drop a Confession</span>
                <ArrowUpRight className="h-5 w-5" />
              </a>

              <button
                type="button"
                onClick={onSecretTrigger}
                title="Draw a secret Electro omikuji"
                aria-label="Open secret omikuji fortune"
                className="transition-transform duration-300 hover:rotate-12 hover:scale-110"
              >
                <WaxSeal className="h-14 w-14" label="運" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[360px] border-2 border-obsidian bg-paper shadow-[18px_18px_0px_#7c3aed]">
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src="/images/raiden-hero.jpg"
                  alt="Mitzuki Raiden-inspired portrait"
                  fill
                  sizes="(max-width: 1024px) 80vw, 360px"
                  className="object-cover object-top"
                />
              </div>
              <div className="flex items-center justify-between border-t-2 border-obsidian bg-obsidian px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                <span>THE STORY CONTINUES</span>
                <span>00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Crisp Footer Bar (NO public admin link!) */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t-2 border-obsidian pt-7 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-obsidian">
          <span>© {new Date().getFullYear()} MITZUKI // @MITZUKI.EXE</span>

          <div className="flex flex-wrap items-center gap-6">
            {socialLinks.slice(0, 4).map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-electro transition-colors"
              >
                {link.label}
              </a>
            ))}
            <Link href="/privacy" className="hover:text-electro transition-colors">
              Privacy
            </Link>
            <Link
              href="/guidelines"
              className="hover:text-electro transition-colors"
            >
              Guidelines
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
