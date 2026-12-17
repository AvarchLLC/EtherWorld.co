"use client";

import { useEffect, useState } from "react";
import { openAuthModal } from "./AuthModal";

type State = { status: "checking" | "denied" } | { status: "granted"; html: string };

/**
 * Renders the free preview for everyone, then swaps in the full story if the visitor is a signed-in member.
 * The gate is enforced on the server (/api/member-content); this component only asks for the content.
 */
export function GatedContent({ slug, previewHtml, paid }: { slug: string; previewHtml: string; paid: boolean }) {
  const [state, setState] = useState<State>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/member-content/${slug}/`, { credentials: "same-origin" })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) return setState({ status: "denied" });
        const data = (await res.json()) as { html: string };
        setState({ status: "granted", html: data.html });
      })
      .catch(() => !cancelled && setState({ status: "denied" }));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const granted = state.status === "granted";

  return (
    <div id="article-body">
      <div className="prose-ew" dangerouslySetInnerHTML={{ __html: granted ? state.html : previewHtml }} />

      {!granted && (
        <div className="member-gate relative mx-auto max-w-[44rem]">
          {/* fade the end of the preview into the call-to-action */}
          <div aria-hidden className="pointer-events-none -mt-24 h-24 bg-gradient-to-t from-paper to-transparent" />
          <div className="rounded-2xl border border-line bg-surface px-6 py-9 text-center font-sans sm:px-10">
            {state.status === "checking" ? (
              <p role="status" className="text-sm font-semibold text-muted">
                Checking your membership…
              </p>
            ) : (
              <>
                <svg className="mx-auto size-7 text-accent-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="4" y="10" width="16" height="11" rx="2.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                <h2 className="mt-3 font-display text-2xl font-semibold text-ink">{paid ? "This story is for paid subscribers" : "This story is for members"}</h2>
                <p className="mx-auto mt-2 max-w-md text-[0.98rem] leading-relaxed text-ink-2">
                  {paid ? "Upgrade your membership to keep reading." : "Join EtherWorld for free to keep reading — one email, no password."}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={() => openAuthModal("subscribe")} className="btn btn-primary px-6 py-3">
                    Sign up free
                  </button>
                  <button type="button" onClick={() => openAuthModal("signin")} className="btn btn-ghost px-6 py-3">
                    Sign in
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
