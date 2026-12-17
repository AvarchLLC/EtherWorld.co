"use client";

import { useCallback, useEffect, useState } from "react";

const SIZES = ["sm", "md", "lg", "xl"] as const;
type Size = (typeof SIZES)[number];
const SIZE_LABEL: Record<Size, string> = { sm: "Small", md: "Default", lg: "Large", xl: "Extra large" };
const KEY = "ew-text-size";

const btn = "inline-flex size-10 items-center justify-center rounded-full border border-line text-ink-2 transition-all hover:-translate-y-0.5 hover:border-hi hover:bg-surface hover:text-accent-text";

/**
 * Reading-column controls: cycle text size (persisted, like the theme toggle) and a distraction-free
 * "Focus" mode that hides the share rail and sidebar. Focus mode is intentionally session-only — see the
 * `[data-focus]` rule in globals.css — so it can't silently hide the sidebar on the next article too.
 */
export function ReadingTools({ variant = "rail" }: { variant?: "rail" | "inline" }) {
  // `size` here only drives this button's own label — layout.tsx's blocking init script already applies the
  // real saved size to the DOM before paint, so nothing needs to (re-)write `dataset.textSize` on mount; only
  // `cycleSize`, in response to an actual click, writes it. That keeps the initial size the script applied
  // from ever being clobbered back to "md" while this component catches its label up to it.
  const [size, setSize] = useState<Size>("md");
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    // Deferred a tick (rather than set synchronously here) so the first client render still matches the
    // server-rendered "Default" label; the real value lands a moment after hydration.
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(KEY);
        if (saved && (SIZES as readonly string[]).includes(saved)) setSize(saved as Size);
      } catch {
        /* private mode — falls back to the default size for this page view */
      }
    });
  }, []);

  useEffect(() => {
    if (focus) document.documentElement.dataset.focus = "true";
    else delete document.documentElement.dataset.focus;
    // Leaving the article page (or unmounting for any reason) always restores the normal layout.
    return () => {
      delete document.documentElement.dataset.focus;
    };
  }, [focus]);

  const cycleSize = useCallback(() => {
    setSize((current) => {
      const next = SIZES[(SIZES.indexOf(current) + 1) % SIZES.length];
      document.documentElement.dataset.textSize = next;
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* private mode — the choice still applies for this page view */
      }
      return next;
    });
  }, []);

  const wrap = variant === "rail" ? "flex flex-col items-center gap-2.5" : "flex items-center gap-2";

  return (
    <div role="group" aria-label="Reading tools" className={wrap}>
      {variant === "rail" && (
        <span aria-hidden className="mb-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted [writing-mode:vertical-rl]">
          Aa
        </span>
      )}
      <button type="button" onClick={cycleSize} title={`Text size: ${SIZE_LABEL[size]} (click to change)`} aria-label={`Text size: ${SIZE_LABEL[size]}. Click to change.`} className={btn}>
        <span aria-hidden className="font-display text-[0.95rem] font-bold leading-none">
          Aa
        </span>
      </button>
      <button
        type="button"
        onClick={() => setFocus((f) => !f)}
        aria-pressed={focus}
        title={focus ? "Exit focus mode" : "Focus mode: hide the sidebar"}
        aria-label={focus ? "Exit focus mode" : "Focus mode: hide the sidebar"}
        className={`${btn} ${focus ? "!border-hi !text-accent-text" : ""}`}
      >
        {focus ? (
          <svg className="size-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 3H5a2 2 0 0 0-2 2v4m18 0V5a2 2 0 0 0-2-2h-4M3 15v4a2 2 0 0 0 2 2h4m10-6v4a2 2 0 0 1-2 2h-4" />
          </svg>
        ) : (
          <svg className="size-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m11-5v3a2 2 0 0 1-2 2h-3" />
          </svg>
        )}
      </button>
    </div>
  );
}
