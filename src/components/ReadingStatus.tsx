"use client";

import { useReadingProgress } from "@/lib/useReadingProgress";
import { useActiveHeading } from "@/lib/useActiveHeading";
import type { Heading } from "@/lib/content";

/** "Section 4 of 8 · 3 min left" — lives beside the section nav, updates as you scroll. */
export function ReadingStatus({ targetId, headings, readingTime }: { targetId: string; headings: Heading[]; readingTime: number }) {
  const progress = useReadingProgress(targetId);
  const active = useActiveHeading(headings);
  const sectionIndex = headings.findIndex((h) => h.id === active);

  const remaining = Math.ceil(readingTime * (1 - progress));
  const timeLabel = progress >= 0.98 || remaining <= 0 ? "Finished" : `${remaining} min left`;

  return (
    <p className="flex items-center gap-2 text-[0.78rem] font-semibold text-muted">
      {sectionIndex >= 0 && (
        <>
          <span className="text-ink-2">
            Section {sectionIndex + 1} of {headings.length}
          </span>
          <span aria-hidden className="text-line">
            ·
          </span>
        </>
      )}
      <span className={progress >= 0.98 ? "text-accent-text" : ""}>{timeLabel}</span>
    </p>
  );
}
