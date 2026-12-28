"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Ornate Raiden Shogun Chakra Desiderata-inspired Electro Halo.
 * Pure inline SVG (zero image requests, crisp at any resolution) with subtle
 * counter-rotating Resolve rings, compass ticks, Mitsudomoe nodes, and gentle
 * lightning arcs behind Mitzuki's portrait.
 */
const TICK_ANGLES = Array.from({ length: 36 }, (_, i) => i * 10);
const NODE_ANGLES = [-90, 30, 150];
const DIAMOND_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function ElectroHalo({ className = "h-full w-full" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const coreGradId = `halo-core-${uid}`;
  const ringGradId = `halo-ring-${uid}`;
  const patternId = `halo-dots-${uid}`;
  const clipId = `halo-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      fill="none"
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Rich dimensional deep-indigo -> electric-violet -> lavender radial core */}
        <radialGradient id={coreGradId} cx="50%" cy="44%" r="54%">
          <stop offset="0%" stopColor="#C084FC" stopOpacity="0.96" />
          <stop offset="32%" stopColor="#7C3AED" stopOpacity="0.98" />
          <stop offset="68%" stopColor="#4C1D95" stopOpacity="1" />
          <stop offset="100%" stopColor="#1B0A38" stopOpacity="1" />
        </radialGradient>

        {/* Imperial gold -> electro violet metallic ring stroke */}
        <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5B85A" />
          <stop offset="35%" stopColor="#F5EDFF" />
          <stop offset="68%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#E5B85A" />
        </linearGradient>

        {/* Crisp halftone print pattern inside the disc */}
        <pattern
          id={patternId}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5.5" cy="5.5" r="1.45" fill="#0D0A14" fillOpacity="0.28" />
        </pattern>

        <clipPath id={clipId}>
          <circle cx="300" cy="300" r="246" />
        </clipPath>
      </defs>

      {/* Outer subtle Electro aura ring */}
      <circle
        cx="300"
        cy="300"
        r="292"
        stroke="#7C3AED"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="4 10"
      />

      {/* Slowly rotating outer Chakra Desiderata astrolabe ring */}
      <motion.g
        style={{ transformOrigin: "300px 300px" }}
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={
          prefersReduced
            ? undefined
            : { duration: 48, repeat: Infinity, ease: "linear" }
        }
      >
        <circle
          cx="300"
          cy="300"
          r="272"
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.4"
          strokeOpacity="0.88"
        />
        <circle
          cx="300"
          cy="300"
          r="258"
          stroke="#E5B85A"
          strokeWidth="1"
          strokeOpacity="0.5"
          strokeDasharray="3 5"
        />

        {/* Precision compass tick marks */}
        {TICK_ANGLES.map((angle) => {
          const isMajor = angle % 30 === 0;
          const p1 = polar(300, 300, isMajor ? 256 : 264, angle);
          const p2 = polar(300, 300, 272, angle);
          return (
            <line
              key={angle}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={isMajor ? "#E5B85A" : "#C084FC"}
              strokeWidth={isMajor ? 2 : 1}
              strokeOpacity={isMajor ? 0.9 : 0.45}
            />
          );
        })}

        {/* 8 sharp gold/violet crest diamonds framing the halo */}
        {DIAMOND_ANGLES.map((angle, i) => {
          const p = polar(300, 300, 272, angle);
          const size = i % 2 === 0 ? 7.5 : 4.5;
          return (
            <g
              key={angle}
              transform={`translate(${p.x}, ${p.y}) rotate(${angle + 45})`}
            >
              <rect
                x={-size}
                y={-size}
                width={size * 2}
                height={size * 2}
                fill={i % 2 === 0 ? "#E5B85A" : "#F2EFF5"}
                stroke="#0D0A14"
                strokeWidth="1.2"
              />
            </g>
          );
        })}
      </motion.g>

      {/* Main dimensional Electro disc with halftone overlay */}
      <circle
        cx="300"
        cy="300"
        r="246"
        fill={`url(#${coreGradId})`}
        stroke="#0D0A14"
        strokeWidth="3.5"
      />
      <circle
        cx="300"
        cy="300"
        r="246"
        fill={`url(#${patternId})`}
      />

      {/* Clipped inner celestial geometry & crackling Electro veins */}
      <g clipPath={`url(#${clipId})`}>
        {/* Soft diagonal luminous sheen across disc */}
        <path
          d="M 40 210 L 390 -40 L 540 80 L 170 430 Z"
          fill="#E9D5FF"
          fillOpacity="0.11"
        />

        {/* Engraved geometric octagonal sacred seal lines */}
        <rect
          x="130"
          y="130"
          width="340"
          height="340"
          stroke="#F5EDFF"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
        <rect
          x="130"
          y="130"
          width="340"
          height="340"
          transform="rotate(45 300 300)"
          stroke="#E5B85A"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />

        {/* Concentric subtle soundwave / resolve arcs */}
        <circle
          cx="300"
          cy="300"
          r="192"
          stroke="#F2EFF5"
          strokeOpacity="0.24"
          strokeWidth="1.4"
          strokeDasharray="18 10 4 10"
        />
        <circle
          cx="300"
          cy="300"
          r="146"
          stroke="#E5B85A"
          strokeOpacity="0.28"
          strokeWidth="1.2"
        />

        {/* Delicate animated Electro lightning bolts curving around inner edge */}
        <motion.path
          d="M 102 186 L 128 214 L 116 238 L 146 270 L 128 294"
          stroke="#F5EDFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={
            prefersReduced
              ? { opacity: 0.45 }
              : { opacity: [0.1, 0.9, 0.15, 0.75, 0.1] }
          }
          transition={
            prefersReduced
              ? undefined
              : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
          }
        />
        <motion.path
          d="M 498 176 L 474 206 L 488 228 L 456 262 L 470 296"
          stroke="#E5B85A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={
            prefersReduced
              ? { opacity: 0.45 }
              : { opacity: [0.08, 0.85, 0.12, 0.7, 0.08] }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 3.6,
                  repeat: Infinity,
                  delay: 1.4,
                  ease: "easeInOut",
                }
          }
        />
        <motion.path
          d="M 164 468 L 194 452 L 222 470 L 254 446"
          stroke="#C084FC"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={
            prefersReduced
              ? { opacity: 0.4 }
              : { opacity: [0.1, 0.85, 0.2, 0.1] }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 4.8,
                  repeat: Infinity,
                  delay: 0.8,
                  ease: "easeInOut",
                }
          }
        />
      </g>

      {/* Counter-rotating glowing Resolve Ring with 3 Electro Mitsudomoe nodes */}
      <motion.g
        style={{ transformOrigin: "300px 300px" }}
        animate={prefersReduced ? undefined : { rotate: -360 }}
        transition={
          prefersReduced
            ? undefined
            : { duration: 64, repeat: Infinity, ease: "linear" }
        }
      >
        <circle
          cx="300"
          cy="300"
          r="224"
          stroke="#F5EDFF"
          strokeOpacity="0.48"
          strokeWidth="1.8"
          strokeDasharray="110 24"
        />

        {NODE_ANGLES.map((angle) => {
          const p = polar(300, 300, 224, angle);
          return (
            <g key={angle} transform={`translate(${p.x}, ${p.y})`}>
              <circle
                r="13"
                fill="#160F26"
                stroke="#E5B85A"
                strokeWidth="2"
              />
              <circle
                r="6.5"
                fill="#C084FC"
                stroke="#F2EFF5"
                strokeWidth="1.5"
              />
              <circle r="2.2" fill="#F2EFF5" />
            </g>
          );
        })}
      </motion.g>

      {/* Inner gold hairline ring */}
      <circle
        cx="300"
        cy="300"
        r="241"
        stroke="#E5B85A"
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
    </svg>
  );
}
