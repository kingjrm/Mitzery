"use client";

const LETTERS = [
  { char: "M", x: 118, y: 168, rotate: -7, scale: 1.02 },
  { char: "I", x: 256, y: 164, rotate: 2, scale: 1.0 },
  { char: "T", x: 372, y: 155, rotate: -3, scale: 1.06 },
  { char: "Z", x: 506, y: 166, rotate: 5, scale: 1.0 },
  { char: "U", x: 656, y: 159, rotate: -4, scale: 1.02 },
  { char: "K", x: 806, y: 166, rotate: 3, scale: 1.02 },
  { char: "I", x: 938, y: 161, rotate: -5, scale: 1.0 },
];

export function MitzukiBubbleTitle({
  className = "w-full max-w-[1040px]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1060 245"
      className={className}
      role="img"
      aria-label="MITZUKI"
      style={{ overflow: "visible" }}
    >
      <defs>
        {/* Exact MITZ glossy violet -> soft periwinkle-lavender gradient */}
        <linearGradient id="mitzBubbleFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B068FF" />
          <stop offset="32%" stopColor="#9B5BFF" />
          <stop offset="68%" stopColor="#9482FF" />
          <stop offset="100%" stopColor="#ACB5FF" />
        </linearGradient>

        {/* Soft balloon top gloss highlight gradient */}
        <linearGradient id="mitzBubbleGloss" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Puffy 3D balloon lighting + subtle dark rim shadow for crisp contrast */}
        <filter id="mitzInflate" x="-15%" y="-20%" width="130%" height="145%">
          {/* Inner puffy height map */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="6.5" result="blur" />
          {/* Glossy upper-left specular highlight */}
          <feSpecularLighting
            in="blur"
            surfaceScale="6.5"
            specularConstant="0.85"
            specularExponent="22"
            lightingColor="#F6EFFF"
            result="spec"
          >
            <fePointLight x="480" y="-120" z="260" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />

          {/* Deep violet inner bottom pillow shadow */}
          <feOffset in="blur" dx="0" dy="-7" result="offInner" />
          <feComposite in="SourceAlpha" in2="offInner" operator="out" result="innerMask" />
          <feFlood floodColor="#5B2AD1" floodOpacity="0.55" result="shadeColor" />
          <feComposite in="shadeColor" in2="innerMask" operator="in" result="innerShade" />

          {/* Clean outer shadow to pop off both light paper & dark circle */}
          <feDropShadow
            in="SourceGraphic"
            dx="0"
            dy="8"
            stdDeviation="5"
            floodColor="#24104F"
            floodOpacity="0.34"
            result="outerShadow"
          />

          <feMerge>
            <feMergeNode in="outerShadow" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerShade" />
            <feMergeNode in="specClip" />
          </feMerge>
        </filter>
      </defs>

      <g filter="url(#mitzInflate)">
        {LETTERS.map((item, idx) => (
          <g
            key={`${item.char}-${idx}`}
            transform={`translate(${item.x}, ${item.y}) rotate(${item.rotate}) scale(${item.scale})`}
          >
            {/* Outer rounded stroke fattens glyphs into plush balloon letters */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fill="url(#mitzBubbleFill)"
              stroke="#8B4CF5"
              strokeWidth="11"
              strokeLinejoin="round"
              strokeLinecap="round"
              paintOrder="stroke fill"
              fontSize="148"
              fontWeight="700"
              style={{
                fontFamily: "var(--font-dynapuff), 'Comic Sans MS', sans-serif",
              }}
            >
              {item.char}
            </text>

            {/* Subtle top glossy glaze */}
            <text
              x="-2"
              y="-3"
              textAnchor="middle"
              fill="url(#mitzBubbleGloss)"
              fontSize="144"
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
