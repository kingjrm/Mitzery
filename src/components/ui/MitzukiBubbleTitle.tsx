"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Molten deep-violet liquid-mercury chrome wordmark inspired by Y2K liquid
 * metal alphabets. Every SVG gradient/filter/clipPath uses React `useId()`
 * so mobile & desktop instances render with zero ID collisions.
 */
const LETTERS = [
  { char: "M", x: 112, y: 162, rotate: -5, scaleX: 1.02, scaleY: 1.08 },
  { char: "I", x: 222, y: 156, rotate: 3, scaleX: 1.0, scaleY: 1.02 },
  { char: "T", x: 306, y: 147, rotate: -4, scaleX: 1.04, scaleY: 1.08 },
  { char: "Z", x: 408, y: 160, rotate: 3, scaleX: 1.02, scaleY: 1.04 },
  { char: "U", x: 518, y: 152, rotate: -3, scaleX: 1.02, scaleY: 1.06 },
  { char: "K", x: 632, y: 159, rotate: 2.5, scaleX: 1.03, scaleY: 1.05 },
  { char: "I", x: 728, y: 154, rotate: -4, scaleX: 1.0, scaleY: 1.02 },
];

const SPARKLES = [
  { x: 96, y: 74, s: 1.05, delay: 0 },
  { x: 320, y: 58, s: 1.2, delay: 1.1 },
  { x: 536, y: 80, s: 0.9, delay: 2.2 },
  { x: 734, y: 68, s: 1.0, delay: 3.1 },
];

function SparkleStar({
  x,
  y,
  scale,
  delay,
  animateSparkle,
}: {
  x: number;
  y: number;
  scale: number;
  delay: number;
  animateSparkle: boolean;
}) {
  return (
    <motion.g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      initial={{ opacity: 0.35, scale: scale * 0.7 }}
      animate={
        animateSparkle
          ? {
              opacity: [0.15, 1, 0.25, 0.9, 0.15],
              rotate: [0, 22, 0],
            }
          : { opacity: 0.85 }
      }
      transition={
        animateSparkle
          ? {
              duration: 3.8,
              repeat: Infinity,
              delay,
              ease: "easeInOut",
            }
          : undefined
      }
    >
      <path
        d="M0 -18 C2 -4 4 -2 18 0 C4 2 2 4 0 18 C-2 4 -4 2 -18 0 C-4 -2 -2 -4 0 -18 Z"
        fill="#FFFFFF"
        stroke="#C084FC"
        strokeWidth="1.2"
      />
      <circle cx="0" cy="0" r="2.2" fill="#FFFFFF" />
    </motion.g>
  );
}

export function MitzukiBubbleTitle({
  className = "h-auto w-full max-w-[820px]",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const mercuryFillId = `mitz-merc-fill-${uid}`;
  const rimGradId = `mitz-merc-rim-${uid}`;
  const sheenGradId = `mitz-merc-sheen-${uid}`;
  const liquidFilterId = `mitz-merc-3d-${uid}`;
  const shadowFilterId = `mitz-merc-shadow-${uid}`;
  const clipId = `mitz-merc-clip-${uid}`;

  const textStyle = {
    fontFamily: "var(--font-cherry-bomb), 'Comic Sans MS', sans-serif",
  } as const;

  return (
    <svg
      viewBox="0 0 832 232"
      className={className}
      role="img"
      aria-label="MITZUKI"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Ultra-deep liquid-mercury obsidian + royal violet + silver horizon chrome */}
        <linearGradient id={mercuryFillId} x1="0%" y1="0%" x2="8%" y2="100%">
          <stop offset="0%" stopColor="#080212" />
          <stop offset="12%" stopColor="#3B0764" />
          <stop offset="25%" stopColor="#A855F7" />
          <stop offset="36%" stopColor="#F5EEFF" />
          <stop offset="44%" stopColor="#120326" />
          <stop offset="56%" stopColor="#581C87" />
          <stop offset="68%" stopColor="#D8B4FE" />
          <stop offset="76%" stopColor="#FFFFFF" />
          <stop offset="84%" stopColor="#2E0859" />
          <stop offset="94%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#090214" />
        </linearGradient>

        {/* Crisp metallic liquid silver-violet edge bevel */}
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="22%" stopColor="#9333EA" />
          <stop offset="46%" stopColor="#0D031C" />
          <stop offset="68%" stopColor="#E9D5FF" />
          <stop offset="85%" stopColor="#4C1D95" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>

        {/* Diagonal animated specular sweep across liquid metal */}
        <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
          <stop offset="56%" stopColor="#E9D5FF" stopOpacity="0.35" />
          <stop offset="64%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* True 3D sculpted molten-metal specular & obsidian inner-trough lighting */}
        <filter
          id={liquidFilterId}
          x="-15%"
          y="-20%"
          width="130%"
          height="145%"
          colorInterpolationFilters="sRGB"
        >
          {/* Rounded height map representing inflated molten mercury */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="5.2" result="heightMap" />

          {/* Sharp cool liquid-silver specular highlight from top-left */}
          <feSpecularLighting
            in="heightMap"
            surfaceScale="8.5"
            specularConstant="1.65"
            specularExponent="36"
            lightingColor="#FFFFFF"
            result="specCool"
          >
            <feDistantLight azimuth="235" elevation="52" />
          </feSpecularLighting>
          <feComposite
            in="specCool"
            in2="SourceAlpha"
            operator="in"
            result="specCoolMasked"
          />

          {/* Secondary royal-violet bounce reflection from bottom-right */}
          <feSpecularLighting
            in="heightMap"
            surfaceScale="6.5"
            specularConstant="1.15"
            specularExponent="20"
            lightingColor="#C084FC"
            result="specBounce"
          >
            <feDistantLight azimuth="52" elevation="26" />
          </feSpecularLighting>
          <feComposite
            in="specBounce"
            in2="SourceAlpha"
            operator="in"
            result="specBounceMasked"
          />

          {/* Deep dark mercury inner curve shadow */}
          <feOffset in="heightMap" dx="2" dy="4" result="innerOff" />
          <feComposite
            in="SourceAlpha"
            in2="innerOff"
            operator="out"
            result="innerMask"
          />
          <feFlood floodColor="#090216" floodOpacity="0.72" result="innerDark" />
          <feComposite
            in="innerDark"
            in2="innerMask"
            operator="in"
            result="innerBevel"
          />

          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerBevel" />
            <feMergeNode in="specBounceMasked" />
            <feMergeNode in="specCoolMasked" />
          </feMerge>
        </filter>

        {/* Grounded floating dark-violet drop shadow + crisp aura */}
        <filter id={shadowFilterId} x="-12%" y="-15%" width="124%" height="145%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="5.5"
            floodColor="#14042E"
            floodOpacity="0.48"
          />
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2"
            floodColor="#581C87"
            floodOpacity="0.38"
          />
        </filter>

        {/* Clip mask matching exact letterforms for animated chrome sweep */}
        <clipPath id={clipId}>
          {LETTERS.map((item, idx) => (
            <text
              key={`clip-${item.char}-${idx}`}
              transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
              x="0"
              y="0"
              textAnchor="middle"
              fontSize="146"
              fontWeight="400"
              style={textStyle}
            >
              {item.char}
            </text>
          ))}
        </clipPath>
      </defs>

      <g filter={`url(#${shadowFilterId})`}>
        {/* Layer 1: Tight obsidian-chrome back shell for crisp separation */}
        {LETTERS.map((item, idx) => (
          <g
            key={`shell-${item.char}-${idx}`}
            transform={`translate(${item.x + 2}, ${item.y + 5}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
          >
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#0B021A"
              stroke="#0B021A"
              strokeWidth="12"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="146"
              fontWeight="400"
              style={textStyle}
            >
              {item.char}
            </text>
          </g>
        ))}

        {/* Layer 2: Sculpted 3D liquid-mercury deep-violet chrome letters */}
        <g filter={`url(#${liquidFilterId})`}>
          {LETTERS.map((item, idx) => (
            <g
              key={`merc-${item.char}-${idx}`}
              transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
            >
              {/* Razor metallic rim stroke */}
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill={`url(#${rimGradId})`}
                stroke={`url(#${rimGradId})`}
                strokeWidth="7"
                strokeLinejoin="round"
                strokeLinecap="round"
                paintOrder="stroke fill"
                fontSize="146"
                fontWeight="400"
                style={textStyle}
              >
                {item.char}
              </text>

              {/* Molten deep-violet mercury core */}
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fill={`url(#${mercuryFillId})`}
                fontSize="143"
                fontWeight="400"
                style={textStyle}
              >
                {item.char}
              </text>
            </g>
          ))}
        </g>

        {/* Layer 3: Animated sweeping metallic light reflection */}
        {!prefersReduced && (
          <g clipPath={`url(#${clipId})`} style={{ pointerEvents: "none" }}>
            <motion.rect
              x="-320"
              y="-20"
              width="340"
              height="280"
              transform="skewX(-22)"
              fill={`url(#${sheenGradId})`}
              initial={{ x: -320 }}
              animate={{ x: [ -320, 1180 ] }}
              transition={{
                duration: 3.8,
                repeat: Infinity,
                repeatDelay: 2.2,
                ease: [0.4, 0, 0.2, 1],
              }}
            />
          </g>
        )}

        {/* Layer 4: Crisp chrome star glints */}
        {SPARKLES.map((s, idx) => (
          <SparkleStar
            key={idx}
            x={s.x}
            y={s.y}
            scale={s.s}
            delay={s.delay}
            animateSparkle={!prefersReduced}
          />
        ))}
      </g>
    </svg>
  );
}
