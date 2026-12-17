"use client";

import { useEffect, useState } from "react";
import { openAuthModal } from "./AuthModal";

type Props = {
  slug: string;
  title: string;
  featureImage?: string | null;
  excerpt?: string | null;
};

const btn =
  "inline-flex size-10 items-center justify-center rounded-full border border-line text-ink-2 transition-all hover:-translate-y-0.5 hover:border-hi hover:bg-surface hover:text-accent-text";

export function BookmarkButton({ slug, title, featureImage = null, excerpt = null }: Props) {
  const [saved, setSaved] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/bookmarks", { credentials: "same-origin" });
        if (cancelled) return;
        if (res.status === 401) {
          setSignedIn(false);
          setSaved(false);
          return;
        }
        if (res.ok) {
          setSignedIn(true);
          const data = (await res.json()) as { bookmarks?: { slug: string }[] };
          setSaved((data.bookmarks ?? []).some((b) => b.slug === slug));
        }
      } catch {
        /* ignore */
      }
    }
    load();
    const onAuth = () => load();
    window.addEventListener("ew-auth-changed", onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener("ew-auth-changed", onAuth);
    };
  }, [slug]);

  async function toggle() {
    if (!signedIn) {
      openAuthModal("signin");
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !saved;
    setSaved(next);
    try {
      const res = next
        ? await fetch("/api/bookmarks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ slug, title, feature_image: featureImage, excerpt }),
          })
        : await fetch(`/api/bookmarks/${encodeURIComponent(slug)}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
      if (!res.ok) setSaved(!next);
    } catch {
      setSaved(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      disabled={busy}
      title={saved ? "Remove bookmark" : "Save story"}
      aria-label={saved ? "Remove bookmark" : "Save story"}
      className={`${btn} ${saved ? "!border-hi !bg-accent-soft !text-accent-text" : ""}`}
    >
      <svg
        className="size-4"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
