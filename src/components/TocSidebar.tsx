"use client";

import { useActiveHeading } from "@/lib/useActiveHeading";
import type { Heading } from "@/lib/content";

/** Sticky "In this article" list that highlights the section currently being read. */
export function TocSidebar({ headings }: { headings: Heading[] }) {
  const active = useActiveHeading(headings);

  return (
    <nav aria-label="In this article">
      <p className="mb-3 flex items-center gap-2.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-accent-text">
        <span aria-hidden className="h-px w-5 bg-hi" />
        In this article
      </p>
      <ol className="max-h-[17rem] space-y-0.5 overflow-y-auto border-l border-line pr-1 text-[0.86rem] leading-snug">
        {headings.map((h) => {
          const on = h.id === active;
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={on ? "location" : undefined}
                className={`-ml-px block border-l-2 py-1.5 transition-colors ${h.level === 3 ? "pl-6" : "pl-4"} ${
                  on ? "border-hi font-semibold text-accent-text" : "border-transparent text-ink-2 hover:border-line hover:text-ink"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
