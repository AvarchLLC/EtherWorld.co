"use client";

import { useActiveHeading } from "@/lib/useActiveHeading";
import type { Heading } from "@/lib/content";

/** Sticky, numbered rail of a Weekly edition's own sections (desktop, replaces the generic TOC there). */
export function WeeklySectionNav({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings);

  return (
    <nav aria-label="This edition">
      <p className="mb-3 flex items-center gap-2.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-accent-text">
        <span aria-hidden className="h-px w-5 bg-hi" />
        This edition
      </p>
      <ol className="space-y-1">
        {headings.map((h, i) => {
          const on = h.id === active;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={on ? "location" : undefined}
                className={`flex items-baseline gap-3 rounded-lg px-2.5 py-2 transition-colors ${on ? "bg-surface" : "hover:bg-surface/60"}`}
              >
                <span
                  aria-hidden
                  className={`font-display text-[0.9rem] font-semibold tabular-nums transition-colors ${on ? "text-accent-text" : "text-muted"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`text-[0.86rem] leading-snug transition-colors ${on ? "font-semibold text-ink" : "text-ink-2"}`}>{h.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
