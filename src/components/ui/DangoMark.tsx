export function DangoMark({
  className = "h-7 w-7",
  withFrame = false,
}: {
  className?: string;
  withFrame?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {withFrame && (
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
      )}
      <line
        x1="10"
        y1="38"
        x2="39"
        y2="9"
        stroke="#C48A3A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="30.5" r="6" fill="#4F6B4E" stroke="#F4EDE4" strokeWidth="1" />
      <circle cx="24.5" cy="23.5" r="6" fill="#F4EDE4" stroke="#1A1716" strokeWidth="0.7" />
      <circle cx="31.5" cy="16.5" r="6" fill="#B8424A" stroke="#F4EDE4" strokeWidth="1" />
    </svg>
  );
}

export function WaxSeal({
  className = "h-12 w-12",
  label = "秘",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 4C40 4 46 6 51 11C56 16 60 22 60 31C60 40 55 47 49 52C43 57 38 60 29 60C20 60 13 56 9 49C5 42 4 36 5 28C6 20 11 13 18 9C23 6 27 4 32 4Z"
        fill="#B8424A"
      />
      <path
        d="M32 9C39 9 44 11 48 15C52 19 55 24 55 31C55 38 51 44 46 48C41 52 37 55 30 55C22 55 16 51 13 46C10 40 9 35 10 29C11 22 15 16 21 12C25 10 28 9 32 9Z"
        stroke="#8F2D34"
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="19"
        stroke="#E2B5B8"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fill="#F4EDE4"
        fontSize="20"
        style={{ fontFamily: "var(--font-shippori-mincho), Georgia, serif" }}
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
      className={`hanko-stamp inline-flex items-center justify-center px-2 py-1 text-xs font-medium uppercase leading-none ${className}`}
    >
      {text}
    </span>
  );
}
