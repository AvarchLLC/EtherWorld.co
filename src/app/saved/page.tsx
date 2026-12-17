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

type AccountState = {
  name: string;
  newsletter_opt_in: boolean;
};

export default function SavedPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [account, setAccount] = useState<AccountState>({ name: "", newsletter_opt_in: false });
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
            const acc = (await aRes.json()) as { name?: string; newsletter_opt_in?: boolean };
            setAccount({
              name: acc.name || currentUser.name || "",
              newsletter_opt_in: Boolean(acc.newsletter_opt_in),
            });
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
      ) : (
        <>
          {bookmarks.length === 0 ? (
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

          {/* Account & Preferences */}
          <section className="mt-14 border-t border-line pt-10" aria-labelledby="account-heading">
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
                <form onSubmit={saveProfile} className="rounded-2xl border border-line bg-surface p-6 space-y-5">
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
        </>
      )}
    </div>
  );
}
