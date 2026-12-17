import Link from "next/link";

export function Logo({ className = "", tone = "default" }: { className?: string; tone?: "default" | "light" }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="EtherWorld home">
      <svg
        viewBox="0 0 36 36"
        width={36}
        height={36}
        aria-hidden
        className="size-9 shrink-0 rounded-full"
      >
        <defs>
          <linearGradient id="ew-mark-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b1e2d" />
            <stop offset="100%" stopColor="#4f0d18" />
          </linearGradient>
          <linearGradient id="ew-mark-eth" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5dfb9" />
            <stop offset="100%" stopColor="#c79556" />
          </linearGradient>
        </defs>
        <circle cx="18" cy="18" r="17.5" fill="url(#ew-mark-bg)" stroke="#dcb27a" strokeOpacity="0.45" />
        <path d="M18 6.5 11.2 18 18 22l6.8-4L18 6.5Z" fill="url(#ew-mark-eth)" />
        <path d="M18 23.5 11.2 19.5 18 29.5l6.8-10-6.8 4Z" fill="url(#ew-mark-eth)" fillOpacity="0.82" />
      </svg>
      <span className={`font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] ${tone === "light" ? "text-white" : "text-ink"}`}>
        EtherWorld<span className={tone === "light" ? "text-[#dcb27a]" : "text-accent-text"}>.Co</span>
      </span>
    </Link>
  );
}
