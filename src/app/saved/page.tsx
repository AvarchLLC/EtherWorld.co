"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { openAuthModal, type AuthUser } from "@/components/AuthModal";

type Bookmark = {
  slug: string;
  title: string | null;
  feature_image: string | null;
  excerpt: string | null;
  created_at: string;
};

export default function SavedPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const meRes = await fetch("/api/auth/me", { credentials: "same-origin" });
        const me = meRes.ok ? ((await meRes.json()) as { authenticated?: boolean; user?: AuthUser | null }) : null;
        if (cancelled) return;
        const currentUser = me?.authenticated ? (me.user ?? null) : null;
        setUser(currentUser);

        if (currentUser) {
          const bRes = await fetch("/api/bookmarks", { credentials: "same-origin" });
          if (!cancelled && bRes.ok) {
            const data = (await bRes.json()) as { bookmarks?: Bookmark[] };
            setBookmarks(data.bookmarks ?? []);
          }
        } else {
          setBookmarks([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    window.addEventListener("ew-auth-changed", load);
    return () => {
      cancelled = true;
      window.removeEventListener("ew-auth-changed", load);
    };
  }, []);

  async function remove(slug: string) {
    setBookmarks((prev) => prev.filter((b) => b.slug !== slug));
    await fetch(`/api/bookmarks/${encodeURIComponent(slug)}`, { method: "DELETE", credentials: "same-origin" }).catch(() => {});
  }

  return (
    <div className="page-container py-12 md:py-16">
      <p className="kicker">Your Library</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">Saved stories</h1>
      <p className="mt-2 text-sm text-ink-2">Synced across EtherWorld web and the iOS app.</p>

      {loading ? (
        <p className="mt-10 text-sm text-muted">Loading saved stories…</p>
      ) : !user ? (
        <div className="mt-10 rounded-2xl border border-line bg-surface p-8 text-center">
          <h2 className="font-display text-xl font-bold text-ink">Sign in to view your saved stories</h2>
          <p className="mt-2 text-sm text-ink-2">One account across EtherWorld.co and the iOS app.</p>
          <button type="button" onClick={() => openAuthModal("signin")} className="btn btn-primary mt-5 px-6 py-3 text-sm">
            Sign in with Email
          </button>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-line bg-surface p-8 text-center">
          <h2 className="font-display text-xl font-bold text-ink">No saved stories yet</h2>
          <p className="mt-2 text-sm text-ink-2">Tap the bookmark icon on any article to save it for later.</p>
          <Link href="/" className="btn btn-primary mt-5 inline-flex px-6 py-3 text-sm">
            Browse stories
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((b) => (
            <article key={b.slug} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
              <div>
                <Link href={`/${b.slug}/`} className="font-display text-lg font-bold leading-snug text-ink hover:text-accent-text">
                  {b.title || b.slug}
                </Link>
                {b.excerpt && <p className="mt-2 line-clamp-3 text-sm text-ink-2">{b.excerpt}</p>}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <time dateTime={b.created_at}>
                  Saved {new Date(b.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </time>
                <button type="button" onClick={() => remove(b.slug)} className="font-medium hover:text-accent-text">
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
