"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { eipInsightUrl, eipLabel, statusHue, type EipMeta } from "@/lib/eip-shared";

type Hit = { id: string; slug: string; href?: string; title: string; published_at: string; tag?: string };
type SearchResult = { q: string; hits: Hit[]; eip: EipMeta | null; failed: boolean };

const QUICK_LINKS = [
  { label: "Weekly", href: "/tag/weekly/" },
  { label: "All Core Devs", href: "/tag/acd/" },
  { label: "Fusaka", href: "/upgrade/fusaka/" },
  { label: "Pectra", href: "/upgrade/pectra/" },
  { label: "Security", href: "/tag/security/" },
  { label: "DeFi", href: "/tag/defi/" },
];

const EMPTY: SearchResult = { q: "", hits: [], eip: null, failed: false };

/** One combined, keyboard-navigable row of results: the EIP card (if any) first, then post hits. */
type Row = { href: string; external?: boolean; key: string } & ({ kind: "eip"; eip: EipMeta } | { kind: "hit"; hit: Hit });

export function SearchDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchResult>(EMPTY);
  // The latest completed search for the current query. Status is derived from it, so no state is set
  // synchronously inside an effect.
  const [result, setResult] = useState<SearchResult>(EMPTY);
  const [activeIndex, setActiveIndex] = useState(-1);

  const q = query.trim();
  const active = q.length >= 2;
  const status: "idle" | "loading" | "done" | "error" = !active ? "idle" : result.q !== q ? "loading" : result.failed ? "error" : "done";
  const showing = status === "idle" ? suggestions : status === "done" ? result : EMPTY;

  const rows = useMemo<Row[]>(() => {
    const eipRow: Row[] = showing.eip ? [{ kind: "eip", eip: showing.eip, href: eipInsightUrl(showing.eip), external: true, key: "eip" }] : [];
    const hitRows: Row[] = showing.hits.map((h) => ({ kind: "hit", hit: h, href: h.href ?? `/${h.slug}/`, key: h.id }));
    return [...eipRow, ...hitRows];
  }, [showing]);

  const open = useCallback(() => {
    setIsOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);
  // Closing (Escape, backdrop click, a result link, or the browser's own dialog-close) always resets the
  // session — done here, in the event handler, rather than in an effect keyed on `isOpen`.
  const close = useCallback(() => {
    setIsOpen(false);
    setQuery("");
    setResult(EMPTY);
    setActiveIndex(-1);
  }, []);

  function go(row: Row) {
    close();
    if (row.external) window.open(row.href, "_blank", "noopener,noreferrer");
    else router.push(row.href);
  }

  // sync the imperative <dialog> element to isOpen
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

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

  // trending suggestions, fetched once per dialog session (shown before the visitor types anything)
  useEffect(() => {
    if (!isOpen || suggestions !== EMPTY) return;
    fetch("/api/search/")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { hits: Hit[] }) => {
        setSuggestions({ q: "", hits: data.hits, eip: null, failed: false });
        setActiveIndex(-1);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally fetched only once, guarded above
  }, [isOpen]);

  // debounced live search (EIP lookup + post title match, resolved together server-side)
  useEffect(() => {
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { hits: Hit[]; eip?: EipMeta | null };
        setResult({ q, hits: data.hits, eip: data.eip ?? null, failed: false });
        setActiveIndex(-1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResult({ q, hits: [], eip: null, failed: true });
          setActiveIndex(-1);
        }
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  // keyboard roving through the current result rows: scroll the active row into view (activeIndex itself is
  // reset wherever new rows are produced — see the fetch callbacks and `close` above — not via an effect).
  useEffect(() => {
    if (activeIndex >= 0) rowRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      // A search input swallows the first Escape to clear itself; in a modal that should just close.
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" && rows.length > 0) {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, rows.length - 1));
    } else if (e.key === "ArrowUp" && rows.length > 0) {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0 && rows[activeIndex]) {
      e.preventDefault();
      go(rows[activeIndex]);
    }
  }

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
        onClose={close}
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
              onKeyDown={onInputKeyDown}
              role="combobox"
              aria-expanded={rows.length > 0}
              aria-controls="search-results"
              aria-activedescendant={activeIndex >= 0 ? `search-row-${activeIndex}` : undefined}
              type="search"
              placeholder="Search stories, or jump to an EIP (try “7702”)…"
              autoComplete="off"
              className="h-14 w-full bg-transparent font-display text-xl text-ink placeholder:text-muted focus:outline-none"
            />
            <button type="button" onClick={close} className="rounded border border-line px-1.5 py-0.5 text-[11px] font-semibold text-muted">
              esc
            </button>
          </form>

          {status === "idle" && (
            <div className="flex flex-wrap gap-2 border-b border-line px-5 py-3.5">
              {QUICK_LINKS.map((l) => (
                <Link key={l.href} href={l.href} onClick={close} className="rounded-full border border-line px-3 py-1.5 text-[0.8rem] font-semibold text-ink-2 transition-colors hover:border-hi hover:text-accent-text">
                  {l.label}
                </Link>
              ))}
            </div>
          )}

          <div id="search-results" role="listbox" aria-label="Results" className="min-h-[16rem] max-h-[55vh] overflow-y-auto" aria-live="polite">
            {status === "idle" && rows.length === 0 && <p className="px-5 py-6 text-sm text-muted">Type at least two characters. Press Enter for the full results page.</p>}
            {status === "idle" && rows.length > 0 && (
              <p className="px-5 pb-1 pt-3 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-accent-text">Trending now</p>
            )}
            {status === "loading" && <p className="px-5 py-6 text-sm text-muted">Searching…</p>}
            {status === "error" && <p className="px-5 py-6 text-sm text-accent-text">Search is unavailable right now. Try again in a moment.</p>}
            {status === "done" && rows.length === 0 && <p className="px-5 py-6 text-sm text-muted">No stories match “{q}”.</p>}

            {rows.length > 0 && (
              <ul>
                {rows.map((row, i) => {
                  const isActive = i === activeIndex;
                  const rowClass = `flex items-start gap-3 px-5 py-3.5 transition-colors ${isActive ? "bg-surface" : "hover:bg-surface"}`;
                  return (
                    <li key={row.key} role="presentation">
                      {row.kind === "eip" ? (
                        <a
                          id={`search-row-${i}`}
                          role="option"
                          aria-selected={isActive}
                          ref={(el) => {
                            rowRefs.current[i] = el;
                          }}
                          href={row.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={close}
                          onMouseEnter={() => setActiveIndex(i)}
                          className={rowClass}
                        >
                          <span
                            className="mt-0.5 rounded-full px-2 py-0.5 text-[0.66rem] font-bold uppercase tracking-wider"
                            style={{ background: `color-mix(in srgb, ${statusHue(row.eip.status)} 16%, transparent)`, color: `color-mix(in srgb, ${statusHue(row.eip.status)} 82%, var(--ink))` }}
                          >
                            {row.eip.status}
                          </span>
                          <span className="min-w-0">
                            <span className="font-sans text-[0.85rem] font-bold tabular-nums text-accent-text">{eipLabel(row.eip)}</span>
                            <span className="mt-0.5 block font-display text-[1.05rem] font-semibold leading-snug text-ink">{row.eip.title}</span>
                            <span className="text-xs text-muted">Standard · EIPsInsight ↗</span>
                          </span>
                        </a>
                      ) : (
                        <Link
                          id={`search-row-${i}`}
                          role="option"
                          aria-selected={isActive}
                          ref={(el) => {
                            rowRefs.current[i] = el;
                          }}
                          href={row.href}
                          onClick={close}
                          onMouseEnter={() => setActiveIndex(i)}
                          className={`block w-full ${rowClass}`}
                        >
                          <span className="min-w-0">
                            {row.hit.tag && <span className="kicker">{row.hit.tag}</span>}
                            <span className="mt-0.5 block font-display text-[1.05rem] font-semibold leading-snug text-ink">{row.hit.title}</span>
                          </span>
                        </Link>
                      )}
                    </li>
                  );
                })}
                {status === "done" && (
                  <li>
                    <Link href={`/search/?q=${encodeURIComponent(q)}`} onClick={close} className="block px-5 py-3 text-sm font-semibold text-accent-text hover:bg-surface">
                      See all results →
                    </Link>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
