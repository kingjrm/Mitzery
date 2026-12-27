"use client";

/**
 * Tightly-packed deep metallic chrome bubble wordmark.
 * Matches the chunky overlapping bubble geometry & hard drop shadow of the
 * STYLE reference combined with the liquid-metal purple-chrome sheen of YTWOK.
 */
const LETTERS = [
  { char: "M", x: 102, y: 162, rotate: -6, scaleX: 1.04, scaleY: 1.08 },
  { char: "I", x: 202, y: 158, rotate: 3, scaleX: 1.02, scaleY: 1.02 },
  { char: "T", x: 286, y: 146, rotate: -4, scaleX: 1.08, scaleY: 1.1 },
  { char: "Z", x: 382, y: 160, rotate: 4, scaleX: 1.04, scaleY: 1.04 },
  { char: "U", x: 486, y: 152, rotate: -3, scaleX: 1.04, scaleY: 1.08 },
  { char: "K", x: 590, y: 160, rotate: 3, scaleX: 1.05, scaleY: 1.04 },
  { char: "I", x: 678, y: 155, rotate: -5, scaleX: 1.02, scaleY: 1.02 },
];

export function MitzukiBubbleTitle({
  className = "h-auto w-full max-w-[820px]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 780 230"
      className={className}
      role="img"
      aria-label="MITZUKI"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Deep Metallic Chrome Purple-Violet Horizon Gradient */}
        <linearGradient id="mitzChromeFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E0942" />
          <stop offset="18%" stopColor="#6D28D9" />
          <stop offset="38%" stopColor="#C084FC" />
          <stop offset="47%" stopColor="#F5EBFF" />
          <stop offset="56%" stopColor="#4C1D95" />
          <stop offset="76%" stopColor="#8B5CF6" />
          <stop offset="92%" stopColor="#3B0764" />
          <stop offset="100%" stopColor="#16062E" />
        </linearGradient>

        {/* Secondary iridescent lavender-gold metallic glint */}
        <linearGradient id="mitzChromeRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#A855F7" stopOpacity="0.15" />
          <stop offset="75%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#581C87" stopOpacity="0" />
        </linearGradient>

        {/* Upper liquid-chrome specular shine */}
        <linearGradient id="mitzSpecular" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="28%" stopColor="#E9D5FF" stopOpacity="0.35" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Subtle 3D puffy liquid-metal bevel */}
        <filter id="mitzChrome3D" x="-12%" y="-18%" width="124%" height="145%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
          <feSpecularLighting
            in="blur"
            surfaceScale="7"
            specularConstant="1.1"
            specularExponent="28"
            lightingColor="#F5EEFF"
            result="spec"
          >
            <fePointLight x="390" y="-140" z="220" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />

          {/* Deep purple inner lower bevel */}
          <feOffset in="blur" dx="0" dy="-6" result="innerOff" />
          <feComposite in="SourceAlpha" in2="innerOff" operator="out" result="innerMask" />
          <feFlood floodColor="#1A0538" floodOpacity="0.72" result="bevelColor" />
          <feComposite in="bevelColor" in2="innerMask" operator="in" result="innerBevel" />

          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerBevel" />
            <feMergeNode in="specClip" />
          </feMerge>
        </filter>
      </defs>

      {/* Hard offset graffiti-bubble 3D extrusion silhouette (behind main letters) */}
      <g>
        {LETTERS.map((item, idx) => (
          <g
            key={`shadow-${item.char}-${idx}`}
            transform={`translate(${item.x + 7}, ${item.y + 11}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
          >
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#110426"
              stroke="#110426"
              strokeWidth="26"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="146"
              fontWeight="700"
              style={{
                fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
              }}
            >
              {item.char}
            </text>
          </g>
        ))}
      </g>

      {/* Thick obsidian-violet outer cartoon border uniting overlapping glyphs */}
      <g>
        {LETTERS.map((item, idx) => (
          <g
            key={`outline-${item.char}-${idx}`}
            transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
          >
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="#1A0938"
              stroke="#1A0938"
              strokeWidth="24"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="146"
              fontWeight="700"
              style={{
                fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
              }}
            >
              {item.char}
            </text>
          </g>
        ))}
      </g>

      {/* Main glossy deep metallic chrome-purple bubble fill */}
      <g filter="url(#mitzChrome3D)">
        {LETTERS.map((item, idx) => (
          <g
            key={`fill-${item.char}-${idx}`}
            transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scaleX}, ${item.scaleY})`}
          >
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="url(#mitzChromeFill)"
              stroke="url(#mitzChromeRim)"
              strokeWidth="12"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="146"
              fontWeight="700"
              style={{
                fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
              }}
            >
              {item.char}
            </text>

            {/* Tight glossy top reflection highlight */}
            <text
              x="-2"
              y="-5"
              textAnchor="middle"
              fill="url(#mitzSpecular)"
              fontSize="140"
              fontWeight="700"
              style={{
                fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
              }}
            >
              {item.char}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
