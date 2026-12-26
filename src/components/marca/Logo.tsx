import Link from "next/link";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="MARTES FINANCE — início">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill={inverted ? "#fff" : "#0b1f4d"} />
        <path d="M8 25V11l9 8 9-10v16" fill="none" stroke="#1aa56c" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`font-display text-sm font-extrabold tracking-wide whitespace-nowrap ${inverted ? "text-white" : "text-navy-900"}`}>
        MARTES <span className="font-medium">FINANCE</span>
      </span>
    </Link>
  );
}
