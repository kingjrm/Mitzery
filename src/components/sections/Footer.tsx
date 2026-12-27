"use client";

import Link from "next/link";
import type { PublicSocialLink } from "@/lib/site-data";
import { DangoMark, WaxSeal } from "@/components/ui/DangoMark";

export function Footer({
  socialLinks,
  onSecretTrigger,
}: {
  socialLinks: PublicSocialLink[];
  onSecretTrigger: () => void;
}) {
  return (
    <footer className="relative overflow-hidden bg-lacquer text-washi paper-grain-dark">
      <div className="mx-auto max-w-[1320px] px-5 pt-20 pb-10 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 pb-16 border-b border-ink-line">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <DangoMark className="h-8 w-8" />
              <div>
                <p className="font-display text-2xl leading-none text-washi">
                  Mitzuki
                </p>
                <p className="mt-1 font-mono text-[11px] tracking-[0.16em] text-muted-dark">
                  @mitzuki.exe
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-dark">
              Thank you for keeping this little lantern lit, lovely dangos. May
              your nights stay cozy, your stories stay eerie, and your snacks
              never run out.
            </p>
            <p className="mt-3 font-mono text-xs text-sakura">
              („• ֊ •„)♡ · see you after midnight
            </p>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-soft">
              Elsewhere
            </p>
            <ul className="mt-5 space-y-2.5">
              {socialLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-dark transition-colors hover:text-washi"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-soft">
              House Notes
            </p>
            <ul className="mt-5 space-y-2.5">
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-muted-dark transition-colors hover:text-washi"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/guidelines"
                  className="text-sm text-muted-dark transition-colors hover:text-washi"
                >
                  Community Guidelines
                </Link>
              </li>
              <li>
                <a
                  href="#confession"
                  className="text-sm text-muted-dark transition-colors hover:text-washi"
                >
                  Mitztery Confession
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between">
            <button
              type="button"
              onClick={onSecretTrigger}
              title="Draw a secret midnight omikuji"
              aria-label="Open secret omikuji fortune"
              className="group transition-transform duration-300 hover:rotate-12 hover:scale-110"
            >
              <WaxSeal className="h-14 w-14" label="運" />
            </button>
            <p className="font-jp text-[11px] text-muted-dark/70 text-right">
              おみくじ
            </p>
          </div>
        </div>

        {/* Oversized Subtle Editorial Wordmark */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden pt-8 pb-4 text-center font-display text-[clamp(3.2rem,14vw,11rem)] font-normal leading-[0.82] tracking-[-0.04em] text-washi/[0.045]"
        >
          mitzuki.exe
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink-line/60 pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-dark">
          <span>© {new Date().getFullYear()} Mitzuki · Dango Community Hub</span>
          <span>Made with warm ink &amp; quiet mysteries</span>
        </div>
      </div>
    </footer>
  );
}
