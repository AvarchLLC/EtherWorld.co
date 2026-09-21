"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type Hit = { id: string; slug: string; title: string; published_at: string; tag?: string };

export function SearchDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  // The latest completed search. Status is derived from it, so no state is set synchronously in an effect.
  const [result, setResult] = useState<{ q: string; hits: Hit[]; failed: boolean }>({ q: "", hits: [], failed: false });

  const q = query.trim();
  const active = q.length >= 2;
  const status: "idle" | "loading" | "done" | "error" = !active ? "idle" : result.q !== q ? "loading" : result.failed ? "error" : "done";
  const hits = status === "done" ? result.hits : [];

  const open = useCallback(() => {
    dialogRef.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  // "/" or Cmd/Ctrl+K opens search from anywhere (unless typing in a field)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // debounced live search
  useEffect(() => {
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        setResult({ q, hits: ((await res.json()) as { hits: Hit[] }).hits, failed: false });
      } catch (err) {
        if ((err as Error).name !== "AbortError") setResult({ q, hits: [], failed: true });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q) return;
    close();
    router.push(`/search/?q=${encodeURIComponent(q)}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search (press /)"
        className="inline-flex size-9 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface hover:text-accent-text"
      >
        <svg className="size-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        className="search-dialog"
        aria-label="Search EtherWorld"
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        <div className="mx-auto mt-[10vh] w-[min(42rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-paper shadow-2xl">
          <form onSubmit={submit} className="flex items-center gap-3 border-b border-line px-5">
            <svg className="size-5 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              // A search input swallows the first Escape to clear itself; in a modal that should just close.
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
              }}
              type="search"
              placeholder="Search EIPs, upgrades, ACD calls…"
              autoComplete="off"
              className="h-14 w-full bg-transparent font-display text-xl text-ink placeholder:text-muted focus:outline-none"
            />
            <button type="button" onClick={close} className="rounded border border-line px-1.5 py-0.5 text-[11px] font-semibold text-muted">
              esc
            </button>
          </form>

          <div className="max-h-[55vh] overflow-y-auto" aria-live="polite">
            {status === "loading" && <p className="px-5 py-6 text-sm text-muted">Searching…</p>}
            {status === "error" && <p className="px-5 py-6 text-sm text-accent-text">Search is unavailable right now. Try again in a moment.</p>}
            {status === "done" && hits.length === 0 && <p className="px-5 py-6 text-sm text-muted">No stories match “{q}”.</p>}
            {status === "idle" && <p className="px-5 py-6 text-sm text-muted">Type at least two characters. Press Enter for the full results page.</p>}

            {hits.length > 0 && (
              <ul className="divide-y divide-line">
                {hits.map((h) => (
                  <li key={h.id}>
                    <Link href={`/${h.slug}/`} onClick={close} className="block px-5 py-3.5 transition-colors hover:bg-surface">
                      {h.tag && <span className="kicker">{h.tag}</span>}
                      <span className="mt-0.5 block font-display text-[1.05rem] font-semibold leading-snug text-ink">{h.title}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={`/search/?q=${encodeURIComponent(q)}`}
                    onClick={close}
                    className="block px-5 py-3 text-sm font-semibold text-accent-text hover:bg-surface"
                  >
                    See all results →
                  </Link>
                </li>
              </ul>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
