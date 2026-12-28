"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Exact glossy deep metallic chrome-purple DynaPuff bubble wordmark
 * with added animated diagonal sheen sweep and properly anchored star sparkles.
 */
const LETTERS = [
  { char: "M", x: 108, y: 162, rotate: -6, scaleX: 1.03, scaleY: 1.06 },
  { char: "I", x: 214, y: 158, rotate: 3, scaleX: 1.02, scaleY: 1.02 },
  { char: "T", x: 300, y: 148, rotate: -3, scaleX: 1.06, scaleY: 1.08 },
  { char: "Z", x: 400, y: 160, rotate: 4, scaleX: 1.03, scaleY: 1.04 },
  { char: "U", x: 510, y: 153, rotate: -3, scaleX: 1.03, scaleY: 1.06 },
  { char: "K", x: 620, y: 160, rotate: 3, scaleX: 1.04, scaleY: 1.04 },
  { char: "I", x: 716, y: 156, rotate: -4, scaleX: 1.02, scaleY: 1.02 },
];

const SPARKLES = [
  { x: 94, y: 74, size: 14, delay: 0 },
  { x: 312, y: 58, size: 16, delay: 1.1 },
  { x: 526, y: 72, size: 13, delay: 2.2 },
  { x: 726, y: 66, size: 14, delay: 3.1 },
];

export function MitzukiBubbleTitle({
  className = "h-auto w-full max-w-[820px]",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const fillId = `mitz-fill-${uid}`;
  const rimId = `mitz-rim-${uid}`;
  const glossId = `mitz-gloss-${uid}`;
  const sheenId = `mitz-sheen-${uid}`;
  const shadowId = `mitz-shadow-${uid}`;
  const clipId = `mitz-clip-${uid}`;

  const textStyle = {
    fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
  } as const;

  return (
    <svg
      viewBox="0 0 824 232"
      className={className}
      role="img"
      aria-label="MITZUKI"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Exact Deep Metallic Chrome Purple-Violet Horizon Gradient */}
        <linearGradient id={fillId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3B0F82" />
          <stop offset="16%" stopColor="#7C3AED" />
          <stop offset="34%" stopColor="#C084FC" />
          <stop offset="46%" stopColor="#F5EDFF" />
          <stop offset="54%" stopColor="#5B21B6" />
          <stop offset="72%" stopColor="#9333EA" />
          <stop offset="88%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#2E0B68" />
        </linearGradient>

        {/* Iridescent metallic edge sheen */}
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#D8B4FE" stopOpacity="0.85" />
          <stop offset="68%" stopColor="#7C3AED" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#2E1065" stopOpacity="0.95" />
        </linearGradient>

        {/* Soft glossy liquid-metal reflection on upper half of glyphs */}
        <linearGradient id={glossId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
          <stop offset="28%" stopColor="#E9D5FF" stopOpacity="0.32" />
          <stop offset="46%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Animated diagonal metallic light sweep */}
        <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="43%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="56%" stopColor="#E9D5FF" stopOpacity="0.3" />
          <stop offset="64%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Crisp subtle outer shadow */}
        <filter id={shadowId} x="-10%" y="-12%" width="120%" height="132%">
          <feDropShadow
            dx="0"
            dy="8"
            stdDeviation="4"
            floodColor="#1E0845"
            floodOpacity="0.32"
          />
        </filter>

        {/* Exact glyph clip mask for the sweeping sheen */}
        <clipPath id={clipId}>
          {LETTERS.map((item, idx) => (
            <text
              key={`clip-${item.char}-${idx}`}
              transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
              x="0"
              y="0"
              textAnchor="middle"
              fontSize="144"
              fontWeight="700"
              style={textStyle}
            >
              {item.char}
            </text>
          ))}
        </clipPath>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* Layer 1: Hard offset 3D extrusion silhouette */}
        <g>
          {LETTERS.map((item, idx) => (
            <g
              key={`ext-${item.char}-${idx}`}
              transform={`translate(${item.x + 6}, ${item.y + 10}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
            >
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill="#180636"
                stroke="#180636"
                strokeWidth="16"
                strokeLinejoin="round"
                strokeLinecap="round"
                paintOrder="stroke fill"
                fontSize="144"
                fontWeight="700"
                style={textStyle}
              >
                {item.char}
              </text>
            </g>
          ))}
        </g>

        {/* Layer 2: Individual crisp deep-metallic bubble glyphs */}
        {LETTERS.map((item, idx) => (
          <g
            key={`letter-${item.char}-${idx}`}
            transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
          >
            {/* Dark violet crisp border separating overlapping neighbors */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#22094A"
              stroke="#22094A"
              strokeWidth="15"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="144"
              fontWeight="700"
              style={textStyle}
            >
              {item.char}
            </text>

            {/* Bright metallic inner edge bevel */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill={`url(#${rimId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="6"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="144"
              fontWeight="700"
              style={textStyle}
            >
              {item.char}
            </text>

            {/* Deep metallic chrome-purple horizon fill */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill={`url(#${fillId})`}
              fontSize="142"
              fontWeight="700"
              style={textStyle}
            >
              {item.char}
            </text>

            {/* Top glossy liquid-chrome specular shine */}
            <text
              x="-2"
              y="-5"
              textAnchor="middle"
              fill={`url(#${glossId})`}
              fontSize="132"
              fontWeight="700"
              style={textStyle}
            >
              {item.char}
            </text>
          </g>
        ))}

        {/* Layer 3: Animated sweeping metallic light sheen clipped to the letters */}
        {!prefersReduced && (
          <g clipPath={`url(#${clipId})`} style={{ pointerEvents: "none" }}>
            <motion.rect
              y="-10"
              width="280"
              height="260"
              transform="skewX(-22)"
              fill={`url(#${sheenId})`}
              initial={{ x: -320 }}
              animate={{ x: [-320, 1180] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                repeatDelay: 2.4,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
          </g>
        )}

        {/* Layer 4: Properly anchored twinkling 4-point chrome sparkles */}
        {SPARKLES.map((s, idx) => (
          <g key={idx} transform={`translate(${s.x}, ${s.y})`}>
            <motion.path
              d={`M0 ${-s.size} L${s.size * 0.24} ${-s.size * 0.24} L${s.size} 0 L${s.size * 0.24} ${s.size * 0.24} L0 ${s.size} L${-s.size * 0.24} ${s.size * 0.24} L${-s.size} 0 L${-s.size * 0.24} ${-s.size * 0.24} Z`}
              fill="#FFFFFF"
              stroke="#C084FC"
              strokeWidth="1"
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
