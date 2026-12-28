"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Balanced Japanese poster-style Electro Eclipse backdrop.
 * Sits right between plain and cluttered: deep violet-to-obsidian radial core,
 * manga-style faded halftone dots, offset gold & violet eclipse arcs, crisp
 * diagonal energy accents, and 3 slowly orbiting Electro tomoe nodes.
 */
const ORBIT_NODES = [-90, 30, 150];

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function ElectroHalo({ className = "h-full w-full" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const coreGradId = `eclipse-core-${uid}`;
  const crescentGradId = `eclipse-crescent-${uid}`;
  const rimGradId = `eclipse-rim-${uid}`;
  const dotsId = `eclipse-dots-${uid}`;
  const dotsFadeId = `eclipse-dots-fade-${uid}`;
  const dotsMaskId = `eclipse-dots-mask-${uid}`;
  const clipId = `eclipse-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Dramatic twilight storm-violet core gradient */}
        <radialGradient id={coreGradId} cx="46%" cy="34%" r="64%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="30%" stopColor="#7C3AED" />
          <stop offset="64%" stopColor="#3B0764" />
          <stop offset="100%" stopColor="#120526" />
        </radialGradient>

        {/* Soft luminous top-left lavender crescent sheen */}
        <linearGradient id={crescentGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5EDFF" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#C084FC" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
        </linearGradient>

        {/* Imperial gold -> bright violet eclipse ring gradient */}
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5B85A" />
          <stop offset="42%" stopColor="#F5EDFF" stopOpacity="0.9" />
          <stop offset="72%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#E5B85A" />
        </linearGradient>

        {/* Bold manga halftone dots */}
        <pattern
          id={dotsId}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5.5" cy="5.5" r="1.8" fill="#0D0A14" />
        </pattern>

        {/* Halftone fade mask: dense bottom-right, clean top-left */}
        <linearGradient id={dotsFadeId} x1="20%" y1="15%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.52" />
        </linearGradient>
        <mask id={dotsMaskId}>
          <circle cx="300" cy="300" r="242" fill={`url(#${dotsFadeId})`} />
        </mask>

        <clipPath id={clipId}>
          <circle cx="300" cy="300" r="242" />
        </clipPath>
      </defs>

      {/* Offset dark graphic shadow crescent (editorial depth, zero muddiness) */}
      <circle
        cx="312"
        cy="310"
        r="242"
        fill="#0D0A14"
        fillOpacity="0.16"
      />

      {/* Slowly orbiting split eclipse ring with 3 minimal Electro nodes */}
      <motion.g
        style={{ transformOrigin: "300px 300px" }}
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={
          prefersReduced
            ? undefined
            : { duration: 42, repeat: Infinity, ease: "linear" }
        }
      >
        <circle
          cx="300"
          cy="300"
          r="272"
          stroke={`url(#${rimGradId})`}
          strokeWidth="2.2"
          strokeDasharray="190 95"
          strokeLinecap="round"
        />

        {ORBIT_NODES.map((angle, i) => {
          const p = polar(300, 300, 272, angle);
          return (
            <g key={angle} transform={`translate(${p.x}, ${p.y})`}>
              <circle
                r="10"
                fill="#0D0A14"
                stroke={i === 0 ? "#E5B85A" : "#C084FC"}
                strokeWidth="2"
              />
              <circle r="3.8" fill={i === 0 ? "#E5B85A" : "#F5EDFF"} />
            </g>
          );
        })}
      </motion.g>

      {/* Subtle counter-tilted thin gold orbit arc for dynamic tension */}
      <motion.ellipse
        cx="300"
        cy="300"
        rx="282"
        ry="112"
        transform="rotate(-24 300 300)"
        stroke="#E5B85A"
        strokeWidth="1.6"
        strokeOpacity="0.55"
        strokeDasharray="240 60 80 40"
        animate={
          prefersReduced
            ? undefined
            : { strokeOpacity: [0.35, 0.72, 0.35] }
        }
        transition={
          prefersReduced
            ? undefined
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
      />

      {/* Main Rich Storm-Violet Eclipse Sphere */}
      <circle
        cx="300"
        cy="300"
        r="242"
        fill={`url(#${coreGradId})`}
        stroke="#0D0A14"
        strokeWidth="3.2"
      />

      {/* Manga halftone overlay masked diagonally */}
      <circle
        cx="300"
        cy="300"
        r="242"
        fill={`url(#${dotsId})`}
        mask={`url(#${dotsMaskId})`}
      />

      {/* Clipped interior graphic layers */}
      <g clipPath={`url(#${clipId})`}>
        {/* Soft glowing top-left crescent wash */}
        <path
          d="M 55 280 A 245 245 0 0 1 395 62 A 268 268 0 0 0 112 370 Z"
          fill={`url(#${crescentGradId})`}
        />

        {/* Two crisp diagonal poster light-bands (echoing the lightning slash angle) */}
        <rect
          x="10"
          y="185"
          width="620"
          height="18"
          transform="rotate(-11 300 300)"
          fill="#F5EDFF"
          fillOpacity="0.09"
        />
        <rect
          x="10"
          y="395"
          width="620"
          height="8"
          transform="rotate(-11 300 300)"
          fill="#E5B85A"
          fillOpacity="0.16"
        />

        {/* Clean inner partial moon-ring arc */}
        <circle
          cx="300"
          cy="300"
          r="204"
          stroke="#F5EDFF"
          strokeOpacity="0.28"
          strokeWidth="1.5"
          strokeDasharray="150 28 32 28"
        />

        {/* Delicate floating Electro diamond sparks inside the sphere */}
        <motion.path
          d="M 148 168 L 152 180 L 164 184 L 152 188 L 148 200 L 144 188 L 132 184 L 144 180 Z"
          fill="#F5EDFF"
          animate={
            prefersReduced
              ? { opacity: 0.7 }
              : { opacity: [0.25, 0.95, 0.25], scale: [0.85, 1.12, 0.85] }
          }
          transition={
            prefersReduced
              ? undefined
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          style={{ transformOrigin: "148px 184px" }}
        />
        <motion.path
          d="M 454 196 L 457 205 L 466 208 L 457 211 L 454 220 L 451 211 L 442 208 L 451 205 Z"
          fill="#E5B85A"
          animate={
            prefersReduced
              ? { opacity: 0.7 }
              : { opacity: [0.2, 0.9, 0.2], scale: [0.85, 1.1, 0.85] }
          }
          transition={
            prefersReduced
              ? undefined
              : { duration: 3.9, repeat: Infinity, delay: 1.2, ease: "easeInOut" }
          }
          style={{ transformOrigin: "454px 208px" }}
        />
      </g>

      {/* Crisp imperial gold partial rim highlight */}
      <path
        d="M 118 140 A 242 242 0 0 1 446 112"
        stroke="#E5B85A"
        strokeOpacity="0.85"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 474 446 A 242 242 0 0 1 154 484"
        stroke="#C084FC"
        strokeOpacity="0.7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
