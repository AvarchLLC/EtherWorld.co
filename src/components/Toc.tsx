import type { Heading } from "@/lib/content";

export function Toc({ headings }: { headings: Heading[] }) {
  return (
    <details open className="group mx-auto mb-10 max-w-[44rem] rounded-xl border border-line bg-surface/70 px-5 py-4 font-sans">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-accent-text">
        In this article
        <svg className="size-4 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <ol className="mt-3 space-y-1.5 text-[0.95rem]">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
            <a href={`#${h.id}`} className="text-ink-2 transition-colors hover:text-accent-text">
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
