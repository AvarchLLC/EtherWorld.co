"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-container py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-ink">Something went wrong.</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-ink-2">We couldn’t load this page — the newsroom backend may be briefly unavailable.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">
        Try again
      </button>
    </div>
  );
}
