import Link from "next/link";

// Símbolo M com seta ascendente. As mesmas formas estão em public/marca/.
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="MARTES FINANCE — início">
      <svg width="34" height="34" viewBox="0 0 512 512" aria-hidden="true">
        <rect width="512" height="512" rx="112" fill={inverted ? "#fff" : "#0b1f4d"} />
        <g transform="translate(0 24)">
          <path fill={inverted ? "#0b1f4d" : "#fff"} d="M72 400V124H110L228 242V321L128 221V400ZM328 253L384 197V400H328Z" />
          <path fill="#1aa56c" d="M228 242L361 109L316 64H440V188L400.5 148.5L228 321Z" />
        </g>
      </svg>
      <span className={`font-display text-sm font-extrabold tracking-wide whitespace-nowrap ${inverted ? "text-white" : "text-navy-900"}`}>
        MARTES <span className="font-medium">FINANCE</span>
      </span>
    </Link>
  );
}
