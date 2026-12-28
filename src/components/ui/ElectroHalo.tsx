"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Clean, high-contrast editorial Electro backdrop disc.
 * Rich deep-violet radial depth, subtle halftone texture, crisp minimal
 * concentric rings, and a soft breathing sheen — zero visual clutter.
 */
export function ElectroHalo({ className = "h-full w-full" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const coreGradId = `disc-core-${uid}`;
  const ringGradId = `disc-ring-${uid}`;
  const patternId = `disc-dots-${uid}`;

  return (
    <svg
      viewBox="0 0 560 560"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Rich smooth deep-obsidian -> royal violet -> soft electric glow */}
        <radialGradient id={coreGradId} cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="45%" stopColor="#5B21B6" />
          <stop offset="82%" stopColor="#2E1065" />
          <stop offset="100%" stopColor="#14062B" />
        </radialGradient>

        {/* Minimal gold-to-lavender metallic ring accent */}
        <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5B85A" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#F5EDFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#A855F7" stopOpacity="0.85" />
        </linearGradient>

        {/* Clean subtle halftone dot texture */}
        <pattern
          id={patternId}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="5" r="1.3" fill="#0D0A14" fillOpacity="0.26" />
        </pattern>
      </defs>

      {/* Subtle breathing outer aura ring */}
      <motion.circle
        cx="280"
        cy="280"
        r="268"
        stroke={`url(#${ringGradId})`}
        strokeWidth="2"
        animate={
          prefersReduced
            ? undefined
            : { opacity: [0.45, 0.9, 0.45], scale: [0.995, 1.01, 0.995] }
        }
        transition={
          prefersReduced
            ? undefined
            : { duration: 4.6, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "280px 280px" }}
      />

      {/* Main rich gradient disc */}
      <circle
        cx="280"
        cy="280"
        r="248"
        fill={`url(#${coreGradId})`}
        stroke="#0D0A14"
        strokeWidth="3"
      />

      {/* Subtle halftone screen */}
      <circle cx="280" cy="280" r="248" fill={`url(#${patternId})`} />

      {/* One crisp inner hairline ring */}
      <circle
        cx="280"
        cy="280"
        r="224"
        stroke="#F5EDFF"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Soft diagonal studio rim highlight */}
      <path
        d="M 105 125 A 248 248 0 0 1 435 105"
        stroke="#E9D5FF"
        strokeOpacity="0.4"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
