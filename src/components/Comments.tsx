"use client";

import { useEffect, useState } from "react";
import { openAuthModal, type AuthUser } from "./AuthModal";

type CommentItem = {
  id: number;
  post_slug: string;
  user_id: string;
  author_name: string;
  body: string;
  created_at: string;
};

/** Native EtherWorld comments backed by Postgres (/api/comments/[slug]). */
export function Comments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [commentsRes, meRes] = await Promise.all([
          fetch(`/api/comments/${encodeURIComponent(slug)}`),
          fetch("/api/auth/me", { credentials: "same-origin" }),
        ]);
        if (cancelled) return;
        if (commentsRes.ok) {
          const data = (await commentsRes.json()) as { comments?: CommentItem[] };
          setComments(data.comments ?? []);
        }
        if (meRes.ok) {
          const me = (await meRes.json()) as { authenticated?: boolean; user?: AuthUser | null };
          setUser(me.authenticated ? (me.user ?? null) : null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();

    const onAuth = (e: Event) => {
      const next = (e as CustomEvent<{ user: AuthUser | null }>).detail?.user ?? null;
      setUser(next);
    };
    window.addEventListener("ew-auth-changed", onAuth);
    return () => {
      cancelled = true;
      window.removeEventListener("ew-auth-changed", onAuth);
    };
  }, [slug]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ body: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; comment?: CommentItem };
      if (!res.ok) throw new Error(data.error ?? "Failed to post comment.");
      if (data.comment) setComments((prev) => [data.comment!, ...prev]);
      setBody("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteComment(id: number) {
    const res = await fetch(`/api/comments/${encodeURIComponent(slug)}/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (res.ok) setComments((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <section aria-label="Comments" className="mx-auto mt-12 max-w-[44rem] rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-baseline justify-between border-b border-line pb-4">
        <div>
          <p className="kicker text-xs">Discussion</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">
            Join the discussion
          </h2>
        </div>
        <span className="text-sm font-semibold text-muted">
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {user ? (
        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <textarea
            rows={3}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={`Share your thoughts as ${user.name || user.email}…`}
            disabled={submitting}
            className="w-full rounded-xl border border-line bg-paper p-3.5 text-sm text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
          />
          {error && <p className="text-sm font-medium text-accent-text">{error}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={submitting || !body.trim()} className="btn btn-primary px-5 py-2.5 text-sm disabled:opacity-60">
              {submitting ? "Posting…" : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-line bg-paper/60 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-ink-2">Sign in with your EtherWorld account to comment.</p>
          <button type="button" onClick={() => openAuthModal("signin")} className="btn btn-primary shrink-0 px-5 py-2.5 text-sm">
            Sign in to comment
          </button>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-sm text-muted">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          comments.map((c) => (
            <article key={c.id} className="rounded-xl border border-line bg-paper/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{c.author_name}</span>
                <div className="flex items-center gap-3">
                  <time className="text-xs text-muted" dateTime={c.created_at}>
                    {new Date(c.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </time>
                  {user && user.id === c.user_id && (
                    <button
                      type="button"
                      onClick={() => deleteComment(c.id)}
                      className="text-xs font-medium text-muted hover:text-accent-text"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-2">{c.body}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
