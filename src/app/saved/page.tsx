"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { openAuthModal, type AuthUser } from "@/components/AuthModal";

type Bookmark = {
  slug: string;
  title: string | null;
  feature_image: string | null;
  excerpt: string | null;
  created_at: string;
};

type TopicOption = {
  slug: string;
  name: string;
  count: number;
};

type FeedPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  reading?: string;
  author?: string;
  kicker?: { name: string; slug: string };
};

type AccountState = {
  name: string;
  newsletter_opt_in: boolean;
  preferred_topics: string[];
};

export default function SavedPage() {
  const [tab, setTab] = useState<"saved" | "for-you" | "account">("saved");
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [account, setAccount] = useState<AccountState>({ name: "", newsletter_opt_in: false, preferred_topics: [] });
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState<string | null>(null);

  const [topics, setTopics] = useState<TopicOption[]>([]);
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [savingTopics, setSavingTopics] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadForYou = useCallback(async (followedSlugs: string[]) => {
    setLoadingFeed(true);
    try {
      const qs = followedSlugs.length > 0 ? `?topics=${encodeURIComponent(followedSlugs.join(","))}` : "";
      const res = await fetch(`/api/for-you/${qs}`);
      if (res.ok) {
        const data = (await res.json()) as { topics?: TopicOption[]; posts?: FeedPost[] };
        setTopics(data.topics ?? []);
        setFeedPosts(data.posts ?? []);
      }
    } finally {
      setLoadingFeed(false);
    }
  }, []);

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
          const [bRes, aRes] = await Promise.all([
            fetch("/api/bookmarks", { credentials: "same-origin" }),
            fetch("/api/auth/account", { credentials: "same-origin" }),
          ]);
          if (!cancelled && bRes.ok) {
            const data = (await bRes.json()) as { bookmarks?: Bookmark[] };
            setBookmarks(data.bookmarks ?? []);
          }
          if (!cancelled && aRes.ok) {
            const acc = (await aRes.json()) as { name?: string; newsletter_opt_in?: boolean; preferred_topics?: string[] };
            const prefTopics = Array.isArray(acc.preferred_topics) ? acc.preferred_topics : [];
            setAccount({
              name: acc.name || currentUser.name || "",
              newsletter_opt_in: Boolean(acc.newsletter_opt_in),
              preferred_topics: prefTopics,
            });
            loadForYou(prefTopics);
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
  }, [loadForYou]);

  async function remove(slug: string) {
    setBookmarks((prev) => prev.filter((b) => b.slug !== slug));
    await fetch(`/api/bookmarks/${encodeURIComponent(slug)}`, { method: "DELETE", credentials: "same-origin" }).catch(() => {});
  }

  async function toggleTopic(slug: string) {
    const next = account.preferred_topics.includes(slug)
      ? account.preferred_topics.filter((t) => t !== slug)
      : [...account.preferred_topics, slug];

    setAccount((a) => ({ ...a, preferred_topics: next }));
    setSavingTopics(true);
    try {
      await fetch("/api/auth/account", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferred_topics: next }),
      });
      await loadForYou(next);
    } finally {
      setSavingTopics(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingAccount(true);
    setAccountMsg(null);
    try {
      const res = await fetch("/api/auth/account", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: account.name.trim(),
          newsletter_opt_in: account.newsletter_opt_in,
        }),
      });
      if (!res.ok) throw new Error();
      setAccountMsg("Preferences saved.");
      window.dispatchEvent(new Event("ew-auth-changed"));
    } catch {
      setAccountMsg("Could not save preferences. Please try again.");
    } finally {
      setSavingAccount(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/auth/account", { method: "DELETE", credentials: "same-origin" });
      if (!res.ok) throw new Error();
      setUser(null);
      setBookmarks([]);
      setConfirmDelete(false);
      window.dispatchEvent(new Event("ew-auth-changed"));
    } catch {
      setAccountMsg("Could not delete account right now. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page-container py-12 md:py-16">
      <p className="kicker">Your Library</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {tab === "for-you" ? "For you" : tab === "account" ? "Account & preferences" : "Saved stories"}
      </h1>
      <p className="mt-2 text-sm text-ink-2">Synced across EtherWorld web and the iOS app.</p>

      {loading ? (
        <p className="mt-10 text-sm text-muted">Loading your library…</p>
      ) : !user ? (
        <div className="mt-10 rounded-2xl border border-line bg-surface p-8 text-center">
          <h2 className="font-display text-xl font-bold text-ink">Sign in to view your library</h2>
          <p className="mt-2 text-sm text-ink-2">Follow topics, sync bookmarks, and manage preferences across EtherWorld.co and iOS.</p>
          <button type="button" onClick={() => openAuthModal("signin")} className="btn btn-primary mt-5 px-6 py-3 text-sm">
            Sign in with Email
          </button>
        </div>
      ) : (
        <>
          <div className="mt-7 flex flex-wrap gap-2 border-b border-line pb-4" role="tablist" aria-label="Library sections">
            {[
              { id: "saved" as const, label: `Saved stories (${bookmarks.length})` },
              { id: "for-you" as const, label: `For you (${account.preferred_topics.length})` },
              { id: "account" as const, label: "Account" },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    active ? "bg-accent text-on-accent" : "border border-line bg-surface text-ink-2 hover:border-hi hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === "saved" &&
            (bookmarks.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-line bg-surface p-8 text-center">
                <h2 className="font-display text-xl font-bold text-ink">No saved stories yet</h2>
                <p className="mt-2 text-sm text-ink-2">Tap the bookmark icon on any article to save it for later.</p>
                <Link href="/" className="btn btn-primary mt-5 inline-flex px-6 py-3 text-sm">
                  Browse stories
                </Link>
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            ))}

          {tab === "for-you" && (
            <div className="mt-8 space-y-8">
              <section className="rounded-2xl border border-line bg-surface p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-ink">Topics you follow</h2>
                  <span className="text-xs text-muted">{savingTopics ? "Saving…" : "Tap to follow or unfollow"}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {topics.map((t) => {
                    const selected = account.preferred_topics.includes(t.slug);
                    return (
                      <button
                        key={t.slug}
                        type="button"
                        onClick={() => toggleTopic(t.slug)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? "bg-accent text-on-accent"
                            : "border border-line bg-paper text-ink-2 hover:border-hi hover:text-ink"
                        }`}
                      >
                        <span>{selected ? "✓" : "+"}</span>
                        <span>{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {account.preferred_topics.length === 0 ? (
                <div className="rounded-2xl border border-line bg-surface p-8 text-center">
                  <h2 className="font-display text-xl font-bold text-ink">Pick a few topics above</h2>
                  <p className="mt-2 text-sm text-ink-2">Your personalized feed will update here automatically.</p>
                </div>
              ) : loadingFeed ? (
                <p className="text-sm text-muted">Loading your feed…</p>
              ) : feedPosts.length === 0 ? (
                <p className="text-sm text-muted">No recent stories found for your selected topics.</p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {feedPosts.map((p) => (
                    <article key={p.id} className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5">
                      <div>
                        {p.kicker && (
                          <Link href={`/tag/${p.kicker.slug}/`} className="kicker hover:underline">
                            {p.kicker.name}
                          </Link>
                        )}
                        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink">
                          <Link href={`/${p.slug}/`} className="hover:text-accent-text">
                            {p.title}
                          </Link>
                        </h3>
                        {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-ink-2">{p.excerpt}</p>}
                      </div>
                      <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
                        {p.author && <span className="font-semibold text-ink-2">{p.author} · </span>}
                        {p.date}
                        {p.reading && ` · ${p.reading}`}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "account" && (
            <section className="mt-8" aria-labelledby="account-heading">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="kicker">Account</p>
                  <h2 id="account-heading" className="mt-2 font-display text-2xl font-bold text-ink">
                    Profile & preferences
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">
                    Signed in as <span className="font-semibold text-ink">{user.email}</span>. Changes apply across comments, saved stories, and the iOS app.
                  </p>
                </div>

                <div className="space-y-6 lg:col-span-7">
                  <form onSubmit={saveProfile} className="space-y-5 rounded-2xl border border-line bg-surface p-6">
                    <div>
                      <label htmlFor="account-name" className="block text-xs font-bold uppercase tracking-wider text-muted">
                        Display name (used in comments)
                      </label>
                      <input
                        id="account-name"
                        type="text"
                        maxLength={80}
                        value={account.name}
                        onChange={(e) => setAccount((a) => ({ ...a, name: e.target.value }))}
                        placeholder="Your name"
                        className="mt-2 h-11 w-full rounded-xl border border-line bg-paper px-3.5 text-sm text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
                      />
                    </div>

                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={account.newsletter_opt_in}
                        onChange={(e) => setAccount((a) => ({ ...a, newsletter_opt_in: e.target.checked }))}
                        className="mt-0.5 size-4 rounded border-line accent-[var(--accent)]"
                      />
                      <span className="text-sm text-ink-2">
                        <span className="block font-semibold text-ink">EtherWorld Weekly digest</span>
                        Receive weekly protocol call summaries and EIP updates by email.
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button type="submit" disabled={savingAccount} className="btn btn-primary px-5 py-2.5 text-sm disabled:opacity-60">
                        {savingAccount ? "Saving…" : "Save preferences"}
                      </button>
                      {accountMsg && <p className="text-xs font-medium text-accent-text">{accountMsg}</p>}
                    </div>
                  </form>

                  <div className="rounded-2xl border border-line bg-surface/60 p-6">
                    <h3 className="font-display text-lg font-semibold text-ink">Delete account</h3>
                    <p className="mt-1 text-sm text-ink-2">
                      Permanently removes your EtherWorld account, saved bookmarks, preferences, and posted comments.
                    </p>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="mt-4 rounded-full border border-red-500/40 px-4 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        Delete my account
                      </button>
                    ) : (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={deleteAccount}
                          className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                        >
                          {deleting ? "Deleting…" : "Confirm permanent deletion"}
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => setConfirmDelete(false)}
                          className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink-2 hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
