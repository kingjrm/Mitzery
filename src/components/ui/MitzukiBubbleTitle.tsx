"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Regal, razor-sharp Raiden Shogun / Inazuma-inspired metallic chrome wordmark.
 * Uses Cinzel 900 with chiseled deep-violet obsidian chrome, subtle gold/silver
 * bevel edges, an animated light sweep, and cleanly anchored Electro star glints.
 */
const SPARKLES = [
  { x: 112, y: 52, size: 12, delay: 0.2 },
  { x: 468, y: 46, size: 15, delay: 1.6 },
  { x: 808, y: 56, size: 11, delay: 2.9 },
];

export function MitzukiBubbleTitle({
  className = "h-auto w-full max-w-[920px]",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const fillId = `mitz-chrome-${uid}`;
  const bevelId = `mitz-bevel-${uid}`;
  const sheenId = `mitz-sheen-${uid}`;
  const depthFilterId = `mitz-depth-${uid}`;
  const clipId = `mitz-clip-${uid}`;

  const textStyle = {
    fontFamily: "var(--font-cinzel), Georgia, serif",
    fontWeight: 900,
    letterSpacing: "0.09em",
  } as const;

  return (
    <svg
      viewBox="0 0 920 190"
      className={className}
      role="img"
      aria-label="MITZUKI"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Sharp brushed dark-violet & obsidian chrome horizon gradient */}
        <linearGradient id={fillId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#14052B" />
          <stop offset="18%" stopColor="#3B0764" />
          <stop offset="38%" stopColor="#8B5CF6" />
          <stop offset="47%" stopColor="#F5EEFF" />
          <stop offset="52%" stopColor="#180533" />
          <stop offset="68%" stopColor="#4C1D95" />
          <stop offset="86%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#0D031D" />
        </linearGradient>

        {/* Fine imperial gold-to-lavender metallic edge trim */}
        <linearGradient id={bevelId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E8FF" />
          <stop offset="28%" stopColor="#A855F7" />
          <stop offset="52%" stopColor="#E5B85A" />
          <stop offset="78%" stopColor="#581C87" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>

        {/* Animated diagonal metallic light sweep */}
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="43%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#E9D5FF" stopOpacity="0.3" />
          <stop offset="63%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Crisp sculptural elevation shadow */}
        <filter id={depthFilterId} x="-8%" y="-20%" width="116%" height="150%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="5"
            floodColor="#0D031D"
            floodOpacity="0.46"
          />
          <feDropShadow
            dx="0"
            dy="1"
            stdDeviation="1.5"
            floodColor="#5B21B6"
            floodOpacity="0.42"
          />
        </filter>

        {/* Exact glyph clip mask for the sweeping metallic reflection */}
        <clipPath id={clipId}>
          <text
            x="460"
            y="142"
            textAnchor="middle"
            fontSize="140"
            style={textStyle}
          >
            MITZUKI
          </text>
        </clipPath>
      </defs>

      <g filter={`url(#${depthFilterId})`}>
        {/* Subtle chiseled dark 3D extrusion offset */}
        <text
          x="460"
          y="146"
          textAnchor="middle"
          fontSize="140"
          fill="#0B021A"
          style={textStyle}
        >
          MITZUKI
        </text>

        {/* Razor metallic gold-violet outer edge bevel */}
        <text
          x="460"
          y="142"
          textAnchor="middle"
          fontSize="140"
          fill={`url(#${bevelId})`}
          stroke={`url(#${bevelId})`}
          strokeWidth="3.5"
          strokeLinejoin="miter"
          paintOrder="stroke fill"
          style={textStyle}
        >
          MITZUKI
        </text>

        {/* Main deep-violet liquid-obsidian brushed chrome face */}
        <text
          x="460"
          y="142"
          textAnchor="middle"
          fontSize="140"
          fill={`url(#${fillId})`}
          style={textStyle}
        >
          MITZUKI
        </text>

        {/* Subtle fine inner specular crease line */}
        <text
          x="460"
          y="141"
          textAnchor="middle"
          fontSize="140"
          fill="none"
          stroke="#F5EEFF"
          strokeWidth="0.9"
          strokeOpacity="0.52"
          style={textStyle}
        >
          MITZUKI
        </text>

        {/* Animated diagonal chrome glint sweeping across the letters */}
        {!prefersReduced && (
          <g clipPath={`url(#${clipId})`} style={{ pointerEvents: "none" }}>
            <motion.rect
              y="0"
              width="260"
              height="200"
              transform="skewX(-24)"
              fill={`url(#${sheenId})`}
              initial={{ x: -300 }}
              animate={{ x: [-300, 1220] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                repeatDelay: 2.8,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
          </g>
        )}

        {/* Properly anchored 4-point Electro metallic star glints */}
        {SPARKLES.map((s, idx) => (
          <g key={idx} transform={`translate(${s.x}, ${s.y})`}>
            <motion.path
              d={`M0 ${-s.size} L${s.size * 0.22} ${-s.size * 0.22} L${s.size} 0 L${s.size * 0.22} ${s.size * 0.22} L0 ${s.size} L${-s.size * 0.22} ${s.size * 0.22} L${-s.size} 0 L${-s.size * 0.22} ${-s.size * 0.22} Z`}
              fill="#FFFFFF"
              stroke="#C084FC"
              strokeWidth="0.8"
              animate={
                prefersReduced
                  ? undefined
                  : { opacity: [0.15, 1, 0.2], scale: [0.7, 1.15, 0.7] }
              }
              transition={
                prefersReduced
                  ? undefined
                  : {
                      duration: 3.2,
                      repeat: Infinity,
                      delay: s.delay,
                      ease: "easeInOut",
                    }
              }
              style={{ transformOrigin: "0px 0px" }}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
