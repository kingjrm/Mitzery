"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DangoMark } from "./DangoMark";

const SESSION_KEY = "mitzuki_intro_seen_v1";

export function IntroCurtain() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    try {
      const seen = window.sessionStorage.getItem(SESSION_KEY);
      if (!seen) {
        setVisible(true);
        const timer = window.setTimeout(() => {
          setVisible(false);
          window.sessionStorage.setItem(SESSION_KEY, "1");
        }, 1150);
        return () => window.clearTimeout(timer);
      }
    } catch {
      setVisible(false);
    }
  }, [prefersReduced]);

  function dismiss() {
    setVisible(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Opening Mitzuki's midnight corner"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] flex cursor-pointer items-center justify-center bg-sumi paper-grain-dark"
        >
          {/* Left shoji-inspired sliding panel */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 border-r border-ink-line bg-sumi"
          />
          {/* Right shoji-inspired sliding panel */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 border-l border-ink-line bg-sumi"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-4 text-center px-6"
          >
            <DangoMark className="h-10 w-10" withFrame />
            <p className="font-jp text-xs tracking-[0.35em] text-amber-soft/90">
              月夜の手紙箱
            </p>
            <p className="font-display text-2xl sm:text-3xl italic text-washi tracking-tight">
              mitzuki.exe
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
