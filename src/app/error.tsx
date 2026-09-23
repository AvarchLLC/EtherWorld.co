"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-container py-20 text-center md:py-28">
      <span
        aria-hidden
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-surface text-accent-text ring-1 ring-line"
      >
        <svg className="size-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 9v4m0 4h.01M10.3 3.9 2.5 17a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      </span>
      <h1 className="mt-5 font-display text-4xl font-semibold text-ink">Something went wrong.</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-ink-2">We couldn’t load this page — the newsroom backend may be briefly unavailable.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary px-6 py-2.5">
          Try again
        </button>
        <Link href="/" className="btn btn-ghost px-6 py-2.5">
          Back to home
        </Link>
      </div>
    </div>
  );
}
