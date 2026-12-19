"use client";

import { useEffect, useState } from "react";
import { openAuthModal } from "./AuthModal";

const READ_KEY = "ew_read_articles_v1";
const DISMISS_KEY = "ew_login_prompt_dismissed_v1";
const READ_THRESHOLD = 3;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type ReadState = {
  weekStart: number;
  slugs: string[];
};

function recordRead(slug: string): number {
  const now = Date.now();
  let state: ReadState = { weekStart: now, slugs: [] };
  try {
    const raw = localStorage.getItem(READ_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReadState>;
      if (typeof parsed.weekStart === "number" && now - parsed.weekStart < WEEK_MS && Array.isArray(parsed.slugs)) {
        state = { weekStart: parsed.weekStart, slugs: parsed.slugs.filter((s): s is string => typeof s === "string") };
      }
    }
    if (!state.slugs.includes(slug)) {
      state.slugs.push(slug);
    }
    localStorage.setItem(READ_KEY, JSON.stringify(state));
  } catch {
    return 0;
  }
  return state.slugs.length;
}

function isDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < WEEK_MS;
  } catch {
    return false;
  }
}

/**
 * Non-blocking sign-in prompt shown after a guest reads 3+ unique articles in a week.
 * Never clips or hides article content (preserves UX and SEO).
 */
export function FreeReadPrompt({ slug }: { slug: string }) {
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    async function check() {
      if (isDismissedRecently()) return;

      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin" });
        const data = res.ok ? ((await res.json()) as { authenticated?: boolean }) : null;
        if (cancelled || data?.authenticated) return;
      } catch {
        // Proceed with local count if /api/auth/me fails
      }

      const reads = recordRead(slug);
      if (cancelled || reads < READ_THRESHOLD) return;

      setCount(reads);
      timer = window.setTimeout(() => {
        if (!cancelled) setVisible(true);
      }, 2500);
    }

    check();

    const onAuthChanged = () => setVisible(false);
    window.addEventListener("ew-auth-changed", onAuthChanged);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("ew-auth-changed", onAuthChanged);
    };
  }, [slug]);

  function dismiss() {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Free account prompt"
      className="fixed bottom-4 right-4 z-40 w-[min(23rem,calc(100vw-2rem))] rounded-2xl border border-hi/40 bg-surface p-5 shadow-[0_24px_60px_-15px_rgb(0_0_0/0.65)] ring-1 ring-white/10"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="kicker">Enjoying EtherWorld?</p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="-mr-1 -mt-1 inline-flex size-7 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
        >
          ×
        </button>
      </div>
      <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink">
        You’ve read {count} stories this week
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
        Sign in free with your email to save stories, follow topics, and join the discussion.
      </p>
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            dismiss();
            openAuthModal("signin");
          }}
          className="btn btn-primary px-4 py-2 text-xs"
        >
          Sign in free
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full border border-line px-3.5 py-2 text-xs font-semibold text-ink-2 hover:border-hi hover:text-ink"
        >
          Maybe later
        </button>
      </div>
    </aside>
  );
}
