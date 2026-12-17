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

function formatCommentDate(iso: string): string {
  const date = new Date(iso);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function InitialAvatar({ name }: { name: string }) {
  const initial = (name.trim()[0] || "?").toUpperCase();
  return (
    <span
      aria-hidden
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-hi/40 bg-accent-soft text-xs font-bold text-accent-text"
    >
      {initial}
    </span>
  );
}

/** Native EtherWorld comments backed by Postgres (/api/comments/[slug]). */
export function Comments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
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

  async function submitComment() {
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
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setConfirmDeleteId(null);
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
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">Join the discussion</h2>
        </div>
        <span className="rounded-full border border-line bg-paper/60 px-3 py-1 text-xs font-semibold text-muted">
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {user ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitComment();
          }}
          className="mt-6 space-y-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-muted">
            <InitialAvatar name={user.name || user.email} />
            <span>
              Commenting as <strong className="font-semibold text-ink">{user.name || user.email}</strong>
            </span>
          </div>
          <textarea
            rows={3}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                submitComment();
              }
            }}
            placeholder="Add your perspective to the conversation…"
            disabled={submitting}
            className="w-full rounded-xl border border-line bg-paper p-3.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-accent-text focus:outline-none"
          />
          {error && <p className="text-sm font-medium text-accent-text">{error}</p>}
          <div className="flex items-center justify-between gap-3">
            <span className="text-[0.72rem] text-muted">
              {body.length}/2000 · ⌘↵ to post
            </span>
            <button type="submit" disabled={submitting || !body.trim()} className="btn btn-primary px-5 py-2 text-sm disabled:opacity-60">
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

      <div className="mt-7 space-y-3.5">
        {loading ? (
          <p className="text-sm text-muted">Loading comments…</p>
        ) : comments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-6 text-center text-sm text-muted">
            No comments yet. Be the first to share your thoughts.
          </p>
        ) : (
          comments.map((c) => (
            <article key={c.id} className="rounded-xl border border-line bg-paper/55 p-4 transition-colors hover:border-hi/40">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <InitialAvatar name={c.author_name} />
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{c.author_name}</span>
                    <time className="block text-[0.72rem] text-muted" dateTime={c.created_at}>
                      {formatCommentDate(c.created_at)}
                    </time>
                  </div>
                </div>
                {user && user.id === c.user_id && (
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    onBlur={() => setConfirmDeleteId((cur) => (cur === c.id ? null : cur))}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      confirmDeleteId === c.id
                        ? "bg-accent text-on-accent"
                        : "text-muted hover:bg-surface-2 hover:text-accent-text"
                    }`}
                  >
                    {confirmDeleteId === c.id ? "Confirm delete?" : "Delete"}
                  </button>
                )}
              </div>
              <p className="mt-3 whitespace-pre-wrap pl-[2.625rem] text-[0.94rem] leading-relaxed text-ink-2">{c.body}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
