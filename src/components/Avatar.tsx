import Image from "next/image";
import { canOptimize } from "@/lib/images";

type Props = { src: string | null | undefined; name: string; size?: number; className?: string };

export function Avatar({ src, name, size = 32, className = "" }: Props) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const box = `inline-flex shrink-0 overflow-hidden rounded-full bg-accent-soft ring-1 ring-line ${className}`;

  if (!src) {
    return (
      <span
        aria-hidden
        style={{ width: size, height: size, fontSize: size * 0.38 }}
        className={`${box} items-center justify-center font-sans font-bold text-accent-text`}
      >
        {initials}
      </span>
    );
  }

  return canOptimize(src) ? (
    <Image src={src} alt="" width={size} height={size} className={`${box} object-cover`} style={{ width: size, height: size }} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} className={`${box} object-cover`} style={{ width: size, height: size }} />
  );
}
