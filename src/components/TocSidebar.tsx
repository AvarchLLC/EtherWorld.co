"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/content";

/** Sticky "In this article" list that highlights the section currently being read. */
export function TocSidebar({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    if (els.length === 0) return;

    // A heading is "current" once it crosses the upper part of the viewport, until the next one does.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -68% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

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
