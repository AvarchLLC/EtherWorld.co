import Link from "next/link";
import { readingLabel } from "@/lib/format";
import type { Post } from "@/lib/types";

/**
 * A short, fixed reading path for someone new to Ethereum — not a feed, so no "view all" link and no
 * kicker/date noise on the cards. A numbered list rather than an image grid: some of these older explainers
 * share the same generic cross-promo thumbnail in Ghost, which looked wrong sitting in a photo grid, and a
 * syllabus-style list reads better for "here's what to read, in order" anyway.
 */
export function StartHere({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="page-container mt-14 md:mt-20" aria-labelledby="start-here">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-text">
            New to Ethereum?
          </p>
          <h2 id="start-here" className="mt-1.5 font-display text-[1.75rem] font-semibold leading-none tracking-[-0.025em] text-ink md:text-[2.1rem]">
            Start here
          </h2>
        </div>
        <p className="max-w-md text-sm text-ink-2">
          A short reading path from the fundamentals to what Ethereum is working on right now.
        </p>
      </div>

      <ol className="grid gap-x-10 gap-y-6 border-y border-line py-6 sm:grid-cols-2">
        {posts.map((p, i) => (
          <li key={p.id} className="story relative flex items-baseline gap-4 sm:gap-5">
            <span aria-hidden className="numeral w-9 shrink-0 text-[2.2rem] sm:w-11 sm:text-[2.6rem]">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h3 className="story-title font-display text-[1.15rem] font-semibold leading-snug text-ink transition-colors sm:text-[1.25rem]">
                <Link href={`/${p.slug}/`} className="after:absolute after:inset-0">
                  {p.title}
                </Link>
              </h3>
              {Number.isFinite(p.reading_time) && (
                <p className="mt-1 text-xs text-muted">{readingLabel(p.reading_time)}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
