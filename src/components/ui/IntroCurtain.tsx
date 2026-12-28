"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const SESSION_KEY = "mitzuki_raiden_intro_v5";

type IntroStage = "charge" | "slash" | "done";

function ElectroResolveRing() {
  return (
    <svg
      viewBox="0 0 180 180"
      className="h-32 w-32 sm:h-44 sm:w-44"
      fill="none"
      aria-hidden="true"
    >
      {/* Outer dashed ring */}
      <motion.circle
        cx="90"
        cy="90"
        r="78"
        stroke="#C084FC"
        strokeWidth="1.6"
        strokeDasharray="6 8"
        initial={{ rotate: 0, opacity: 0 }}
        animate={{ rotate: 140, opacity: 0.85 }}
        transition={{ duration: 1.65, ease: "easeInOut" }}
        style={{ transformOrigin: "90px 90px" }}
      />
      {/* Main Resolve Ring arc */}
      <motion.circle
        cx="90"
        cy="90"
        r="62"
        stroke="#A855F7"
        strokeWidth="3.2"
        strokeLinecap="round"
        initial={{ pathLength: 0, rotate: -90, opacity: 0.35 }}
        animate={{ pathLength: 1, rotate: -90, opacity: 1 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "90px 90px" }}
      />
      {/* Imperial Gold inner accent ring */}
      <motion.circle
        cx="90"
        cy="90"
        r="46"
        stroke="#E5B85A"
        strokeWidth="1.6"
        strokeDasharray="2 6"
        initial={{ rotate: 0, scale: 0.82, opacity: 0 }}
        animate={{ rotate: -110, scale: 1, opacity: 0.95 }}
        transition={{ duration: 1.45, ease: "easeOut" }}
        style={{ transformOrigin: "90px 90px" }}
      />
      {/* Three glowing Mitsudomoe / Electro crest nodes */}
      {[
        { cx: 90, cy: 28 },
        { cx: 143.7, cy: 121 },
        { cx: 36.3, cy: 121 },
      ].map((dot, idx) => (
        <motion.g key={idx}>
          <motion.circle
            cx={dot.cx}
            cy={dot.cy}
            r="9"
            stroke="#C084FC"
            strokeWidth="1"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0.4, 1.35, 1], opacity: [0, 0.7, 0.25] }}
            transition={{ delay: 0.22 * idx + 0.25, duration: 0.95 }}
            style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
          />
          <motion.circle
            cx={dot.cx}
            cy={dot.cy}
            r="6"
            fill="#F2EFF5"
            stroke="#7C3AED"
            strokeWidth="2.5"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.22 * idx + 0.2, duration: 0.36 }}
            style={{ transformOrigin: `${dot.cx}px ${dot.cy}px` }}
          />
        </motion.g>
      ))}
      {/* Center sharp Electro diamond */}
      <motion.path
        d="M90 56 L102 78 L124 90 L102 102 L90 124 L78 102 L56 90 L78 78 Z"
        fill="#7C3AED"
        stroke="#F2EFF5"
        strokeWidth="1.8"
        initial={{ scale: 0.35, opacity: 0, rotate: -24 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ delay: 0.28, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "90px 90px" }}
      />
      <motion.circle
        cx="90"
        cy="90"
        r="5.5"
        fill="#F2EFF5"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.4, 1, 1.25, 1] }}
        transition={{ delay: 0.62, duration: 0.75 }}
        style={{ transformOrigin: "90px 90px" }}
      />
    </svg>
  );
}

export function IntroCurtain() {
  const prefersReduced = useReducedMotion();
  const [stage, setStage] = useState<IntroStage>("done");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (prefersReduced) return;

    try {
      const seen = window.sessionStorage.getItem(SESSION_KEY);
      if (!seen) {
        setStage("charge");
        const slashTimer = window.setTimeout(() => {
          setStage("slash");
        }, 1650);
        const doneTimer = window.setTimeout(() => {
          setStage("done");
          window.sessionStorage.setItem(SESSION_KEY, "1");
        }, 2550);
        return () => {
          window.clearTimeout(slashTimer);
          window.clearTimeout(doneTimer);
        };
      }
    } catch {
      setStage("done");
    }
  }, [prefersReduced]);

  function dismiss() {
    setStage("done");
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
  }

  if (!mounted) return null;

  const isVisible = stage !== "done";
  const isSlashing = stage === "slash";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="dialog"
          aria-label="Opening Mitzuki Electro Archive"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[95] cursor-pointer overflow-hidden bg-transparent"
        >
          {/* Upper Diagonal Half — cleaves up-left during Musou slash */}
          <motion.div
            initial={{ x: 0, y: 0 }}
            animate={
              isSlashing
                ? { x: "-40%", y: "-48%", opacity: 0.92 }
                : { x: 0, y: 0, opacity: 1 }
            }
            transition={{
              delay: isSlashing ? 0.16 : 0,
              duration: 0.65,
              ease: [0.76, 0, 0.24, 1],
            }}
            style={{
              clipPath: "polygon(0 0, 100% 0, 100% 34%, 0 68%)",
              backgroundImage:
                "radial-gradient(circle at 50% 42%, rgba(124, 58, 237, 0.36), #090611 66%)",
            }}
            className="absolute inset-0 bg-void"
          >
            <div className="halftone-electro absolute inset-0 opacity-22" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 select-none font-jp text-[clamp(8rem,26vw,22rem)] font-black leading-none text-electro/22"
            >
              永遠
            </span>
          </motion.div>

          {/* Lower Diagonal Half — cleaves down-right during Musou slash */}
          <motion.div
            initial={{ x: 0, y: 0 }}
            animate={
              isSlashing
                ? { x: "40%", y: "48%", opacity: 0.92 }
                : { x: 0, y: 0, opacity: 1 }
            }
            transition={{
              delay: isSlashing ? 0.16 : 0,
              duration: 0.65,
              ease: [0.76, 0, 0.24, 1],
            }}
            style={{
              clipPath: "polygon(0 68%, 100% 34%, 100% 100%, 0 100%)",
              backgroundImage:
                "radial-gradient(circle at 50% 62%, rgba(168, 85, 247, 0.28), #090611 66%)",
            }}
            className="absolute inset-0 bg-void"
          >
            <div className="halftone-electro absolute inset-0 opacity-22" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[68%] -translate-x-1/2 -translate-y-1/2 select-none font-jp text-[clamp(8rem,26vw,22rem)] font-black leading-none text-electro/22"
            >
              無想
            </span>
          </motion.div>

          {/* Center Electro Resolve Ring + Brand Lockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={
              isSlashing
                ? { opacity: 0, scale: 1.14 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: isSlashing ? 0.18 : 0.45 }}
            className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
          >
            <ElectroResolveRing />

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26, duration: 0.45 }}
              className="mt-4 flex items-baseline gap-2 font-display text-4xl sm:text-5xl uppercase tracking-[0.06em] text-paper"
            >
              <span>MITZUKI</span>
              <span className="text-electro-bright">//</span>
              <span className="text-gold">EXE</span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.48, duration: 0.45 }}
              className="mt-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.32em] text-electro-glow"
            >
              無想の一太刀 · DANGO ARCHIVE
            </motion.p>

            {/* Subtle charging progress rule */}
            <div className="mt-6 h-[2px] w-40 overflow-hidden bg-electro-line/70">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left" }}
                className="h-full w-full bg-gradient-to-r from-electro via-electro-glow to-gold"
              />
            </div>

            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.22em] text-ash/65">
              Tap anywhere to enter
            </p>
          </motion.div>

          {/* Dramatic Musou no Hitotachi Diagonal Lightning Blade Slash */}
          <AnimatePresence>
            {isSlashing && (
              <>
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.58, 0] }}
                  transition={{ duration: 0.32, times: [0, 0.22, 1] }}
                  className="pointer-events-none fixed inset-0 z-20 bg-electro-glow"
                />

                <motion.svg
                  viewBox="0 0 1000 1000"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 0.72, times: [0, 0.12, 0.58, 1] }}
                  className="pointer-events-none fixed inset-0 z-30 h-full w-full"
                >
                  <motion.path
                    d="M -20 687 L 240 598 L 480 516 L 760 422 L 1020 333"
                    stroke="#A855F7"
                    strokeWidth="26"
                    strokeLinecap="square"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M -20 687 L 200 612 L 320 578 L 490 512 L 660 458 L 830 398 L 1020 333"
                    stroke="#E5B85A"
                    strokeWidth="4.5"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  />
                  <motion.path
                    d="M -20 687 L 1020 333"
                    stroke="#F2EFF5"
                    strokeWidth="7.5"
                    strokeLinecap="square"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.path
                    d="M 280 585 L 250 530 L 292 505 M 520 503 L 555 552 L 535 588 M 740 428 L 712 372 L 758 348"
                    stroke="#F2EFF5"
                    strokeWidth="2.8"
                    fill="none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0.3, 1, 0] }}
                    transition={{ duration: 0.45, delay: 0.08 }}
                  />
                </motion.svg>
              </>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
