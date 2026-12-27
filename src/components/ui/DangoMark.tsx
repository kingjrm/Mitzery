export function ElectroCrest({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="2" strokeOpacity="0.9" />
      <circle cx="24" cy="24" r="14" stroke="#E5B85A" strokeWidth="1.2" strokeDasharray="3 3" />
      <path
        d="M24 7 L29 19 L41 24 L29 29 L24 41 L19 29 L7 24 L19 19 Z"
        fill="#7C3AED"
        stroke="#F2EFF5"
        strokeWidth="1.2"
      />
      <circle cx="24" cy="24" r="3.5" fill="#F2EFF5" />
    </svg>
  );
}

export function DangoMark({
  className = "h-7 w-7",
  withFrame = false,
}: {
  className?: string;
  withFrame?: boolean;
}) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {withFrame && (
        <rect x="2" y="2" width="44" height="44" stroke="#7C3AED" strokeWidth="2" />
      )}
      <line
        x1="10"
        y1="38"
        x2="39"
        y2="9"
        stroke="#E5B85A"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
      <circle cx="17.5" cy="30.5" r="6" fill="#7C3AED" stroke="#F2EFF5" strokeWidth="1.2" />
      <circle cx="24.5" cy="23.5" r="6" fill="#F2EFF5" stroke="#0D0A14" strokeWidth="1" />
      <circle cx="31.5" cy="16.5" r="6" fill="#E14D8C" stroke="#F2EFF5" strokeWidth="1.2" />
    </svg>
  );
}

export function WaxSeal({
  className = "h-12 w-12",
  label = "雷",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <polygon
        points="32,2 45,7 57,19 62,32 57,45 45,57 32,62 19,57 7,45 2,32 7,19 19,7"
        fill="#7C3AED"
        stroke="#E5B85A"
        strokeWidth="2"
      />
      <polygon
        points="32,9 43,13 51,21 55,32 51,43 43,51 32,55 21,51 13,43 9,32 13,21 21,13"
        fill="#160F26"
        stroke="#C084FC"
        strokeWidth="1.2"
        strokeDasharray="3 2"
      />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fill="#F2EFF5"
        fontSize="21"
        fontWeight="900"
        style={{ fontFamily: "var(--font-noto-jp), serif" }}
      >
        {label}
      </text>
    </svg>
  );
}

export function HankoStamp({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center border-2 border-current px-2.5 py-1 font-jp text-xs font-black uppercase leading-none tracking-[0.12em] ${className}`}
    >
      {text}
    </span>
  );
}
