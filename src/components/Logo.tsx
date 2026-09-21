import Image from "next/image";
import Link from "next/link";

export function Logo({ className = "", tone = "default" }: { className?: string; tone?: "default" | "light" }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="EtherWorld — home">
      <Image src="/brand/mark.png" alt="" width={36} height={36} priority className="size-9 rounded-full" />
      <span className={`font-display text-[1.7rem] font-semibold leading-none tracking-[-0.02em] ${tone === "light" ? "text-white" : "text-ink"}`}>
        EtherWorld<span className={tone === "light" ? "text-[#dcb27a]" : "text-accent-text"}>.Co</span>
      </span>
    </Link>
  );
}
