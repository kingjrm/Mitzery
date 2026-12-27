"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ElectroCrest } from "./DangoMark";

const SESSION_KEY = "mitzuki_electro_intro_v2";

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
      // ignore
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Entering Mitzuki Electro Archive"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[95] flex cursor-pointer items-center justify-center bg-obsidian overflow-hidden"
        >
          {/* Upper split shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 top-0 h-1/2 border-b border-electro-bright/40 bg-obsidian"
          />
          {/* Lower split shutter */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-x-0 bottom-0 h-1/2 border-t border-electro-bright/40 bg-obsidian"
          />

          {/* Horizontal Electro Laser Slash */}
          <div
            aria-hidden="true"
            className="animate-laser-scan absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-electro-bright shadow-[0_0_24px_#a855f7]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center gap-4 text-center px-6"
          >
            <ElectroCrest className="h-12 w-12 text-electro-glow" />
            <div className="flex items-baseline gap-2 font-display text-4xl sm:text-5xl uppercase tracking-[0.04em] text-paper">
              <span>MITZUKI</span>
              <span className="text-electro-bright">//</span>
              <span className="text-gold">EXE</span>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-ash">
              永遠の怪談 · DANGO ARCHIVE
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
