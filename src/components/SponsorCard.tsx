"use client";

import { useEffect, useState } from "react";
import type { Sponsor } from "@/lib/sponsors";

const ROTATE_MS = 9000;

/** Compact rotating promo. Pauses on hover/focus, and doesn't auto-rotate at all for `prefers-reduced-motion`. */
export function SponsorCard({ items, start = 0 }: { items: Sponsor[]; start?: number }) {
  const [index, setIndex] = useState(start % Math.max(items.length, 1));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  const item = items[index];
  if (!item) return null;
  const external = /^https?:/i.test(item.href);

  return (
    <aside
      aria-label={item.kind === "sponsor" ? "Sponsored" : "From EtherWorld"}
      className="surface-card p-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-center justify-between">
        <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-muted">{item.kind === "sponsor" ? "Sponsored" : "EtherWorld"}</p>
        {items.length > 1 && (
          <div className="flex gap-1.5">
            {items.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show promo ${i + 1} of ${items.length}`}
                aria-current={i === index}
                className={`size-1.5 rounded-full transition-all ${i === index ? "w-4 bg-hi" : "bg-line hover:bg-muted"}`}
              />
            ))}
          </div>
        )}
      </div>

      <a
        href={item.href}
        {...(external ? { target: "_blank" } : {})}
        rel={item.kind === "sponsor" ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        className="group mt-4 block"
      >
        {item.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.logo} alt={item.name} className="sponsor-logo h-7 w-auto" loading="lazy" />
        ) : (
          <p className="font-display text-[1.05rem] font-semibold leading-tight text-ink">{item.name}</p>
        )}
        <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">{item.text}</p>
        <p className="mt-3 text-[0.8rem] font-semibold text-accent-text">
          {item.cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
        </p>
      </a>
    </aside>
  );
}
