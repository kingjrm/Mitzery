"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

const MENU_ITEMS = [
  {
    index: "01",
    id: "home",
    label: "HOME",
    jp: "雷電・序",
    subtitle: "THE ELECTRO SHRINE",
    panelBg: "#7C3AED",
    panelInk: "#F2EFF5",
  },
  {
    index: "02",
    id: "about",
    label: "ABOUT MITZUKI",
    jp: "人物・記",
    subtitle: "THE SHOGUN OF MIDNIGHT",
    panelBg: "#160F26",
    panelInk: "#F2EFF5",
  },
  {
    index: "03",
    id: "confession",
    label: "MITZTERY CONFESSION",
    jp: "機密・投函",
    subtitle: "ANONYMOUS STORY VAULT",
    panelBg: "#E14D8C",
    panelInk: "#F2EFF5",
  },
  {
    index: "04",
    id: "community",
    label: "COMMUNITY",
    jp: "団子・集い",
    subtitle: "DISCORD & NOTICE BOARD",
    panelBg: "#E5B85A",
    panelInk: "#0D0A14",
  },
  {
    index: "05",
    id: "socials",
    label: "SOCIALS",
    jp: "伝承・繋",
    subtitle: "ALL VERIFIED CHANNELS",
    panelBg: "#4C1D95",
    panelInk: "#F2EFF5",
  },
];

export function Navbar({ bannerMessage }: { bannerMessage?: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [transitionTarget, setTransitionTarget] = useState<
    (typeof MENU_ITEMS)[number] | null
  >(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function handleNavigate(item: (typeof MENU_ITEMS)[number]) {
    setTransitionTarget(item);
    setMenuOpen(false);

    // Mid-wipe jump directly to the chosen section
    window.setTimeout(() => {
      const target = document.getElementById(item.id);
      if (target) {
        target.scrollIntoView({ behavior: "instant" as ScrollBehavior });
      }
    }, 280);

    // Reveal the destination cleanly
    window.setTimeout(() => {
      setTransitionTarget(null);
    }, 760);
  }

  const activePreview = MENU_ITEMS[hoveredIdx];

  return (
    <>
      {bannerMessage && (
        <div className="relative z-50 bg-electro px-4 py-2 text-center font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-paper">
          {bannerMessage}
        </div>
      )}

      <header
        className={`fixed inset-x-0 z-40 transition-colors duration-300 ${
          bannerMessage ? "top-8" : "top-0"
        } ${
          scrolled
            ? "border-b border-electro-line bg-obsidian/94 text-paper backdrop-blur-sm"
            : "bg-transparent text-obsidian"
        }`}
      >
        <div className="mx-auto flex h-[64px] sm:h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate(MENU_ITEMS[0]);
            }}
            className="font-display text-2xl sm:text-[26px] uppercase tracking-[0.03em] leading-none"
          >
            MITZUKI
            <span className="mx-0.5 text-electro">//</span>
            EXE
          </a>

          <span
            className={`hidden md:block font-mono text-[10px] font-bold uppercase tracking-[0.22em] ${
              scrolled ? "text-ash" : "text-obsidian/70"
            }`}
          >
            DANGO ARCHIVE · INAZUMA SHRINE
          </span>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href="#confession"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate(MENU_ITEMS[2]);
              }}
              className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 font-display text-sm uppercase tracking-[0.09em] transition-colors ${
                scrolled
                  ? "bg-electro text-paper hover:bg-electro-bright"
                  : "bg-obsidian text-paper hover:bg-electro"
              }`}
            >
              <span>Confess</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-label="Open full-screen menu"
              className={`inline-flex min-h-[40px] sm:min-h-[42px] items-center justify-center border-2 px-4 sm:px-5 font-display text-sm sm:text-base uppercase tracking-[0.12em] transition-colors ${
                scrolled
                  ? "border-paper text-paper hover:bg-paper hover:text-obsidian"
                  : "border-obsidian text-obsidian hover:bg-obsidian hover:text-paper"
              }`}
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Electro Slash Navigation Transition Overlay */}
      <AnimatePresence>
        {transitionTarget && (
          <motion.div
            key="nav-wipe"
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: ["-100%", "0%", "0%", "100%"] }}
            transition={{
              duration: 0.74,
              times: [0, 0.34, 0.62, 1],
              ease: [0.76, 0, 0.24, 1],
            }}
            style={{ backgroundColor: transitionTarget.panelBg }}
            className="pointer-events-none fixed inset-0 z-[96] flex flex-col items-center justify-center overflow-hidden"
          >
            <div className="halftone-dark absolute inset-0 opacity-20" />
            {/* Gold slash line across transition */}
            <div className="absolute inset-x-0 top-1/2 h-[3px] -rotate-6 bg-gold opacity-80" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ color: transitionTarget.panelInk }}
              className="relative z-10 text-center px-6"
            >
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] opacity-85">
                {transitionTarget.index} // {transitionTarget.subtitle}
              </p>
              <p className="mt-2 font-display text-5xl sm:text-7xl uppercase leading-none">
                {transitionTarget.label}
              </p>
              <p className="mt-2 font-jp text-lg font-black opacity-90">
                {transitionTarget.jp}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 50/50 Split-Screen Brutalist Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.38, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[80] grid lg:grid-cols-2 bg-obsidian"
          >
            <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14 border-r border-electro-line overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl uppercase text-paper">
                  MITZUKI<span className="text-electro-bright">//</span>EXE
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-11 w-11 items-center justify-center border-2 border-paper text-paper hover:bg-paper hover:text-obsidian transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="my-8 space-y-2">
                {MENU_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -26 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.08 + idx * 0.05,
                      duration: 0.34,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileTap={{ scale: 0.97, x: 10 }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => handleNavigate(item)}
                    className={`group flex w-full items-baseline gap-4 border-b py-3 text-left transition-colors ${
                      hoveredIdx === idx
                        ? "border-electro-bright text-electro-bright"
                        : "border-electro-line/60 text-paper hover:text-electro-bright"
                    }`}
                  >
                    <span className="font-mono text-xs font-bold text-gold">
                      {item.index}
                    </span>
                    <span className="font-display text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[0.01em] leading-none transition-transform duration-200 group-hover:translate-x-2">
                      {item.label}
                    </span>
                  </motion.button>
                ))}
              </nav>

              <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                <span>HI, LOVELY DANGOS — STAY AFTER MIDNIGHT</span>
                <span className="text-gold">雷電・団子</span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: activePreview.panelBg,
                color: activePreview.panelInk,
              }}
              className="relative hidden lg:flex flex-col justify-between overflow-hidden p-14 transition-colors duration-300"
            >
              <div
                aria-hidden="true"
                className="halftone-dark pointer-events-none absolute inset-0 opacity-25"
              />

              <div className="relative z-10 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-[0.22em]">
                <span>{activePreview.subtitle}</span>
                <span className="font-jp text-lg font-black">{activePreview.jp}</span>
              </div>

              <motion.div
                key={activePreview.index}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                aria-hidden="true"
                className="relative z-10 select-none font-display text-[clamp(10rem,22vw,20rem)] leading-[0.8] opacity-25"
              >
                {activePreview.index}
              </motion.div>

              <motion.div
                key={`title-${activePreview.id}`}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.28 }}
                className="relative z-10"
              >
                <p className="font-jp text-2xl font-black opacity-90">
                  {activePreview.jp}
                </p>
                <p className="mt-1 font-display text-6xl uppercase leading-none">
                  {activePreview.label}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
