import Link from "next/link";
import { formatDate, readingLabel } from "@/lib/format";
import type { Post } from "@/lib/types";

/** Vertical rail of an upgrade's coverage, newest first — a running log rather than a card grid. */
export function CoverageTimeline({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <ol className="relative border-l border-line pl-8 sm:pl-10">
      {posts.map((p) => (
        <li key={p.id} className="story relative pb-10 last:pb-0">
          <span aria-hidden className="absolute -left-[calc(2rem+4.5px)] top-1.5 size-[9px] rounded-full bg-hi ring-4 ring-paper sm:-left-[calc(2.5rem+4.5px)]" />
          <time dateTime={p.published_at} className="block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-muted">
            {formatDate(p.published_at)}
          </time>
          <h3 className="story-title mt-1.5 font-display text-[1.15rem] font-semibold leading-snug text-ink transition-colors">
            <Link href={`/${p.slug}/`} className="after:absolute after:inset-0">
              {p.title}
            </Link>
          </h3>
          <p className="clamp-2 mt-1.5 max-w-2xl text-[0.92rem] leading-relaxed text-ink-2">{p.custom_excerpt ?? p.excerpt}</p>
          {Number.isFinite(p.reading_time) && <p className="mt-1.5 text-xs text-muted">{readingLabel(p.reading_time)}</p>}
        </li>
      ))}
    </ol>
  );
}
