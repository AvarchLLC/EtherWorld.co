"use client";

import { useActiveHeading } from "@/lib/useActiveHeading";
import type { Heading } from "@/lib/content";

/** Horizontal, scroll-snapping chip strip — the phone/tablet equivalent of WeeklySectionNav. */
export function WeeklySectionPills({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings);

  return (
    <nav aria-label="This edition" className="xl:hidden">
      <div className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {headings.map((h, i) => {
          const on = h.id === active;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              aria-current={on ? "location" : undefined}
              className={`flex shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 py-2 text-[0.82rem] font-semibold transition-colors ${
                on ? "border-hi bg-accent-soft text-accent-text" : "border-line text-ink-2 hover:border-hi hover:text-accent-text"
              }`}
            >
              <span aria-hidden className="tabular-nums opacity-70">
                {String(i + 1).padStart(2, "0")}
              </span>
              {h.text}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
