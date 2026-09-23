import Link from "next/link";
import type { Tag } from "@/lib/types";

type Action = { label: string; href: string; primary?: boolean };

/** Shared "nothing here" state for search, tag, and author pages — always offers somewhere productive to go. */
export function EmptyState({
  title,
  message,
  actions = [],
  topics = [],
}: {
  title: string;
  message: string;
  actions?: Action[];
  topics?: Tag[];
}) {
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <span
        aria-hidden
        className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-accent-text ring-1 ring-line"
      >
        <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </span>
      <h2 className="mt-5 font-display text-2xl font-semibold text-ink">{title}</h2>
      <p className="mt-2.5 text-[1.02rem] leading-relaxed text-ink-2">{message}</p>

      {actions.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className={a.primary ? "btn btn-primary px-6 py-2.5" : "btn btn-ghost px-6 py-2.5"}>
              {a.label}
            </Link>
          ))}
        </div>
      )}

      {topics.length > 0 && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted">Or browse a topic</p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {topics.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/tag/${t.slug}/`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[0.82rem] font-semibold text-ink-2 transition-colors hover:border-hi hover:text-accent-text"
                >
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
