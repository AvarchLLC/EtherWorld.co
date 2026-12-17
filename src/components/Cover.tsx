import Image from "next/image";
import { canOptimize } from "@/lib/images";

type Props = {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Fills its (relatively positioned, aspect-ratio'd) parent. Falls back to a branded placeholder. */
export function Cover({ src, alt, sizes, priority = false, className = "" }: Props) {
  if (!src) {
    return (
      <div
        aria-hidden
        className={`absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,var(--accent-strong),var(--band-2))] ${className}`}
      >
        <Image src="/brand/mark.png" alt="" width={56} height={56} className="opacity-60 grayscale" />
      </div>
    );
  }

  if (!canOptimize(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={1200} height={675} loading={priority ? "eager" : "lazy"} decoding="async" className={`absolute inset-0 h-full w-full object-cover ${className}`} />;
  }

  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
