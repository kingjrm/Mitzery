"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { DangoMark } from "@/components/ui/DangoMark";

const NAV_ITEMS = [
  { id: "home", label: "Home", jp: "序" },
  { id: "about", label: "About Mitzuki", jp: "記" },
  { id: "confession", label: "Mitztery Confession", jp: "秘" },
  { id: "community", label: "Community", jp: "団" },
  { id: "socials", label: "Socials", jp: "繋" },
];

export function Navbar({ bannerMessage }: { bannerMessage?: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [handleFlicker, setHandleFlicker] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -45% 0px",
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  function triggerEasterEgg() {
    setHandleFlicker(true);
    window.setTimeout(() => setHandleFlicker(false), 1800);
  }

  return (
    <>
      {bannerMessage && (
        <div className="relative z-50 border-b border-ink-line bg-crimson px-4 py-2 text-center text-xs font-medium tracking-wide text-washi">
          {bannerMessage}
        </div>
      )}

      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
          scrolled
            ? "border-b border-ink-line bg-sumi/95"
            : "border-b border-transparent bg-sumi"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#home"
            onDoubleClick={triggerEasterEgg}
            className="group flex items-center gap-3 focus-visible:outline-amber"
            aria-label="Mitzuki home"
          >
            <DangoMark className="h-7 w-7 transition-transform duration-300 group-hover:rotate-12" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-medium tracking-tight text-washi">
                Mitzuki
              </span>
              <span className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-muted-dark transition-colors group-hover:text-amber-soft">
                {handleFlicker ? "TAKUT AKUUUUU" : "@mitzuki.exe"}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                    isActive
                      ? "text-washi"
                      : "text-muted-dark hover:text-washi"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-rule"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-crimson"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Compact Desktop Quick Action */}
          <div className="hidden lg:block">
            <a
              href="#confession"
              className="border border-washi/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-washi transition-colors hover:border-crimson hover:bg-crimson hover:text-washi"
            >
              Drop a Letter
            </a>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center border border-ink-line text-washi transition-colors hover:border-amber lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Height Shoji Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-sumi/98 paper-grain-dark lg:hidden"
          >
            <div className="flex h-[72px] items-center justify-between border-b border-ink-line px-5 sm:px-8">
              <div className="flex items-center gap-3">
                <DangoMark className="h-7 w-7" />
                <span className="font-display text-lg text-washi">Mitzuki</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center border border-ink-line text-washi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col justify-between px-6 py-10 sm:px-10 h-[calc(100dvh-72px)]">
              <ul className="space-y-2">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.06 * idx,
                      duration: 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="border-b border-ink-line/70"
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-baseline justify-between py-4"
                    >
                      <span
                        className={`font-display text-3xl sm:text-4xl ${
                          activeId === item.id ? "italic text-amber-soft" : "text-washi"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="font-jp text-sm text-crimson">
                        {item.jp}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              <div className="border-t border-ink-line pt-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-dark">
                  Hi, lovely dangos — pull up a seat by the lantern.
                </p>
                <a
                  href="#confession"
                  onClick={() => setMenuOpen(false)}
                  className="mt-4 inline-flex w-full items-center justify-center bg-crimson px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-washi"
                >
                  Share Your Story
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
