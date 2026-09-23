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
    <section className="page-container mt-20 md:mt-28" aria-labelledby="start-here">
      <div className="mb-8 max-w-2xl">
        <p className="flex items-center gap-2.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-text">
          <span aria-hidden className="h-px w-6 bg-hi" />
          New to Ethereum?
        </p>
        <h2 id="start-here" className="mt-2 font-display text-[2rem] font-semibold leading-none tracking-[-0.025em] text-ink md:text-[2.4rem]">
          Start here
        </h2>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-ink-2">A short reading path from the fundamentals to what Ethereum is working on right now.</p>
      </div>

      <ol className="divide-y divide-line border-y border-line">
        {posts.map((p, i) => (
          <li key={p.id} className="story relative flex items-baseline gap-5 py-6 first:pt-0 last:pb-0 sm:gap-8">
            <span aria-hidden className="numeral w-10 shrink-0 text-[2.4rem] sm:w-14 sm:text-[3.2rem]">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h3 className="story-title font-display text-[1.3rem] font-semibold leading-snug text-ink transition-colors sm:text-[1.5rem]">
                <Link href={`/${p.slug}/`} className="after:absolute after:inset-0">
                  {p.title}
                </Link>
              </h3>
              {(p.custom_excerpt ?? p.excerpt) && (
                <p className="clamp-2 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-ink-2">{p.custom_excerpt ?? p.excerpt}</p>
              )}
              {Number.isFinite(p.reading_time) && <p className="mt-2 text-[0.78rem] text-muted">{readingLabel(p.reading_time)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
