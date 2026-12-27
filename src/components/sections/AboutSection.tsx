"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import type { PublicSocialLink } from "@/lib/site-data";
import { HankoStamp } from "@/components/ui/DangoMark";

gsap.registerPlugin(ScrollTrigger);

export function AboutSection({
  socialLinks,
}: {
  socialLinks: PublicSocialLink[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current || !deskRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        deskRef.current,
        { y: 28 },
        {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        }
      );

      gsap.from(".about-reveal", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const quickSocials = socialLinks
    .filter((l) => l.platform === "TIKTOK" || l.platform === "INSTAGRAM" || l.platform === "DISCORD")
    .slice(0, 3);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-washi text-sumi paper-grain-light border-b border-paper-line"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        {/* Asymmetric Editorial Masthead */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end border-b border-paper-line pb-12">
          <div className="lg:col-span-8 about-reveal">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-crimson">
              <span>01</span>
              <span className="h-px w-8 bg-crimson" />
              <span>About Mitzuki</span>
            </div>
            <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.35rem)] font-normal leading-[1.02] tracking-[-0.025em] text-sumi">
              Part late-night storyteller,
              <br />
              <span className="italic text-crimson">part cozy shrine host.</span>
            </h2>
          </div>

          <div className="lg:col-span-4 lg:text-right about-reveal">
            <HankoStamp text="団子コミュニティ" className="text-crimson" />
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-light">
              Issue No. 04 · Midnight Parlor
            </p>
          </div>
        </div>

        {/* Main Editorial Spread */}
        <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Desk Illustration with Overlapping Editorial Caption */}
          <div className="relative lg:col-span-6">
            <div
              ref={deskRef}
              className="relative border border-sumi/20 bg-parchment p-2.5 sm:p-3.5"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src="/images/mitzuki-desk.jpg"
                  alt="Overhead gouache illustration of Mitzuki's midnight desk with an open sketchbook, matcha tea, sanshoku dango, brass pen, wax seal, and crimson camellia"
                  fill
                  sizes="(max-width: 1024px) 92vw, 580px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-light">
                <span>Fig. 01 — The Storytelling Desk</span>
                <span className="font-jp text-xs text-sumi/70">茶と怪談</span>
              </div>
            </div>

            {/* Subtle overlapping note tucked off the bottom-right corner */}
            <div className="mt-4 lg:absolute lg:-bottom-10 lg:-right-6 lg:mt-0 lg:w-64 border border-sumi bg-sumi p-5 text-washi">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-soft">
                House Ritual
              </p>
              <p className="mt-2 font-display text-sm italic leading-relaxed text-washi">
                Warm tea, dimmed lights, one skewer of dango, and a story you
                swear happened for real.
              </p>
            </div>
          </div>

          {/* Editorial Copy Column */}
          <div className="lg:col-span-6 lg:pl-6 about-reveal">
            <p className="text-[17px] leading-[1.82] text-sumi/90 first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-crimson">
              Mitzuki is a creator, cosplayer, and midnight storyteller who
              turned a tiny corner of the internet into a lantern-lit living
              room. Whether she is reading eerie real-life experiences sent in
              by viewers or dressing up between late-night streams, every post
              carries the same playful mix of warmth and goosebumps.
            </p>

            <p className="mt-6 text-[16px] leading-[1.8] text-muted-light">
              Her community — lovingly called the{" "}
              <strong className="font-semibold text-sumi">Dangos</strong> —
              gathers across TikTok, Instagram, and Discord to share weird
              coincidences, family ghost stories, comfort memes, and quiet
              company long after most people have gone to sleep.
            </p>

            {/* Ruled Editorial Ledger (NOT 3 identical cards) */}
            <dl className="mt-10 divide-y divide-paper-line border-y border-paper-line">
              <div className="grid grid-cols-12 gap-3 py-4">
                <dt className="col-span-4 font-mono text-[11px] uppercase tracking-[0.18em] text-crimson">
                  Atmosphere
                </dt>
                <dd className="col-span-8 text-sm text-sumi">
                  Cozy, Japanese-inspired, gently eerie — never harsh or loud.
                </dd>
              </div>
              <div className="grid grid-cols-12 gap-3 py-4">
                <dt className="col-span-4 font-mono text-[11px] uppercase tracking-[0.18em] text-matcha">
                  The Dangos
                </dt>
                <dd className="col-span-8 text-sm text-sumi">
                  Kind listeners, brave midnight readers, and curious newcomers.
                </dd>
              </div>
              <div className="grid grid-cols-12 gap-3 py-4">
                <dt className="col-span-4 font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
                  Tradition
                </dt>
                <dd className="col-span-8 text-sm text-sumi">
                  Anonymous confession threads straight from the Mitztery mailbox.
                </dd>
              </div>
            </dl>

            {/* Social Media Shortcuts */}
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-light">
                Find her on
              </span>
              {quickSocials.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 border-b border-sumi/35 pb-0.5 font-display text-base text-sumi transition-colors hover:border-crimson hover:text-crimson"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
