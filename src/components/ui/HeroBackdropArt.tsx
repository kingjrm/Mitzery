"use client";

/**
 * Soft, low-contrast Japanese editorial backdrop elements layered over the
 * crisp light paper hero background (`#F2EFF5`). Fills the open corners with
 * subtle sakura branches, traditional drifting cloud contours, fine magazine
 * print gridlines, registration crosshairs, and whisper-soft ambient washes —
 * without ever overpowering Mitzuki, the Electro Eclipse, or the white canvas.
 */
export function HeroBackdropArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Soft atmospheric ambient washes (keeps crisp white paper feel!) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "radial-gradient(circle at 14% 20%, rgba(168, 85, 247, 0.13), transparent 44%)",
            "radial-gradient(circle at 86% 18%, rgba(244, 114, 182, 0.12), transparent 42%)",
            "radial-gradient(circle at 82% 84%, rgba(229, 184, 90, 0.11), transparent 38%)",
            "radial-gradient(circle at 20% 82%, rgba(124, 58, 237, 0.08), transparent 40%)",
          ].join(", "),
        }}
      />

      {/* 2. Subtle fine Japanese graph-paper / architectural dot-grid fading out near center */}
      <div
        className="absolute inset-0 opacity-[0.42]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(91, 33, 182, 0.24) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage:
            "radial-gradient(ellipse 88% 82% at 50% 48%, rgba(0,0,0,0.18) 25%, rgba(0,0,0,0.95) 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 82% at 50% 48%, rgba(0,0,0,0.18) 25%, rgba(0,0,0,0.95) 100%)",
        }}
      />

      {/* 3. Soft corner halftone shading patches (top-left & bottom-right) */}
      <div
        className="halftone-dark absolute -left-8 -top-8 h-64 w-72 opacity-[0.06] hidden sm:block"
        style={{
          maskImage:
            "radial-gradient(circle at 0% 0%, black 0%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(circle at 0% 0%, black 0%, transparent 72%)",
        }}
      />
      <div
        className="halftone-electro absolute -bottom-6 -right-6 h-72 w-80 opacity-[0.22] hidden sm:block"
        style={{
          maskImage:
            "radial-gradient(circle at 100% 100%, black 0%, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(circle at 100% 100%, black 0%, transparent 70%)",
        }}
      />

      {/* 4. Delicate editorial hairline margins & corner registration marks */}
      <div className="hidden md:block">
        <div className="absolute inset-y-20 left-8 w-px bg-obsidian/[0.065]" />
        <div className="absolute inset-y-20 right-8 w-px bg-obsidian/[0.065]" />
        <div className="absolute inset-x-12 top-[76px] h-px bg-obsidian/[0.055]" />

        {/* Crosshair registration ticks */}
        {[
          "left-[27px] top-[98px]",
          "right-[27px] top-[98px]",
          "left-[27px] bottom-[98px]",
        ].map((pos) => (
          <svg
            key={pos}
            viewBox="0 0 12 12"
            className={`absolute ${pos} h-3 w-3 text-electro/40`}
            fill="none"
          >
            <path d="M6 0V12M0 6H12" stroke="currentColor" strokeWidth="1" />
          </svg>
        ))}

        {/* Soft vertical left-margin metadata */}
        <div className="writing-vertical absolute left-11 top-32 font-jp text-[11px] font-bold tracking-[0.42em] text-electro/30">
          月夜の怪談・団子の隠れ家
        </div>

        {/* Soft upper-left print stamp */}
        <div className="absolute left-14 top-[104px] hidden lg:flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.26em] text-obsidian/30">
          <span className="inline-block h-1.5 w-1.5 rotate-45 bg-electro/45" />
          <span>VOL.01 // 稲妻アーカイブ</span>
        </div>
      </div>

      {/* 5. Soft minimalist Japanese Sakura Branch framing the top-right corner */}
      <svg
        viewBox="0 0 420 280"
        className="absolute -right-6 top-12 hidden w-[290px] sm:block lg:w-[370px] xl:w-[410px] opacity-[0.68]"
        fill="none"
      >
        {/* Graceful ink-brush plum/sakura branch */}
        <path
          d="M425 22 C355 44 300 58 242 98 C196 130 156 150 96 168"
          stroke="#2E1065"
          strokeOpacity="0.22"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M294 68 C258 46 218 40 182 26"
          stroke="#2E1065"
          strokeOpacity="0.18"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M222 114 C236 144 252 166 276 190"
          stroke="#2E1065"
          strokeOpacity="0.16"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M158 144 C132 130 108 122 86 112"
          stroke="#2E1065"
          strokeOpacity="0.14"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Soft pastel sakura blossoms along the branch */}
        {[
          { x: 184, y: 28, r: 9, op: 0.48 },
          { x: 256, y: 60, r: 11, op: 0.42 },
          { x: 312, y: 48, r: 8, op: 0.36 },
          { x: 222, y: 112, r: 12, op: 0.46 },
          { x: 274, y: 186, r: 8.5, op: 0.38 },
          { x: 152, y: 146, r: 10, op: 0.44 },
          { x: 96, y: 168, r: 7.5, op: 0.42 },
          { x: 100, y: 116, r: 6.5, op: 0.34 },
        ].map((b, i) => (
          <g key={i} transform={`translate(${b.x}, ${b.y})`} opacity={b.op}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy={-b.r * 0.65}
                rx={b.r * 0.44}
                ry={b.r * 0.66}
                fill={i % 2 === 0 ? "#F472B6" : "#C084FC"}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle r={b.r * 0.24} fill="#E5B85A" />
          </g>
        ))}
      </svg>

      {/* 6. Traditional stylized Japanese Kumo clouds (soft ink-line silhouettes) */}
      <svg
        viewBox="0 0 360 110"
        className="absolute -left-10 top-[21%] hidden w-[260px] md:block lg:w-[320px] opacity-[0.42]"
        fill="none"
      >
        <path
          d="M-10 72 H120 C142 72 152 54 134 42 C122 34 102 42 94 50 C88 26 58 22 44 40 C26 30 0 38 -10 54 Z"
          fill="#EDE9FE"
          stroke="#7C3AED"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
        <path
          d="M36 90 H214 C232 90 238 74 222 66 C210 60 198 68 190 74 C184 58 164 56 154 68 H68"
          stroke="#E5B85A"
          strokeOpacity="0.34"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <svg
        viewBox="0 0 320 100"
        className="absolute -right-8 bottom-[23%] hidden w-[220px] lg:block xl:w-[280px] opacity-[0.42]"
        fill="none"
      >
        <path
          d="M330 68 H160 C138 68 130 50 148 38 C160 30 178 38 186 46 C194 22 224 18 240 36 C262 24 300 32 330 48 Z"
          fill="#FCE7F3"
          stroke="#C084FC"
          strokeOpacity="0.26"
          strokeWidth="1.4"
        />
        <path
          d="M290 84 H92 C78 84 74 72 86 66"
          stroke="#7C3AED"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {/* 7. Subtle distant Inazuma Torii silhouette softly tinted on the lower-right horizon */}
      <svg
        viewBox="0 0 220 180"
        className="pointer-events-none absolute right-[8%] bottom-6 hidden w-[170px] xl:block opacity-[0.075]"
        fill="#3B0764"
      >
        <path d="M18 34 Q110 52 202 34 L208 20 Q110 38 12 20 Z" />
        <rect x="34" y="56" width="152" height="10" />
        <rect x="52" y="42" width="14" height="138" />
        <rect x="154" y="42" width="14" height="138" />
        <rect x="103" y="44" width="14" height="18" />
      </svg>

      {/* 8. Soft scattered diamond dust motes in open corners */}
      {[
        { x: "11%", y: "38%", size: "h-2.5 w-2.5", color: "bg-electro/25" },
        { x: "19%", y: "16%", size: "h-2 w-2", color: "bg-gold/40" },
        { x: "78%", y: "33%", size: "h-2 w-2", color: "bg-sakura-soft/45" },
        { x: "86%", y: "52%", size: "h-3 w-3", color: "bg-electro/20" },
        { x: "74%", y: "74%", size: "h-2 w-2", color: "bg-gold/38" },
      ].map((m, i) => (
        <span
          key={i}
          style={{ left: m.x, top: m.y }}
          className={`hidden sm:block absolute ${m.size} rotate-45 ${m.color}`}
        />
      ))}
    </div>
  );
}
