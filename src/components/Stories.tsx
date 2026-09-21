import Link from "next/link";
import { kickerTag } from "@/lib/ghost";
import { formatDate, readingLabel } from "@/lib/format";
import type { Post } from "@/lib/types";
import { Cover } from "./Cover";

/**
 * Story cards use the "stretched link" pattern: the headline link covers the whole card,
 * and the kicker link sits above it — so we never nest one <a> inside another.
 */

function Kicker({ post }: { post: Post }) {
  const tag = kickerTag(post);
  if (!tag) return null;
  return (
    <Link href={`/tag/${tag.slug}/`} className="kicker relative z-10 hover:underline">
      {tag.name}
    </Link>
  );
}

function Lock() {
  return (
    <svg role="img" aria-label="Members only" className="ml-1.5 inline size-3 -translate-y-px text-accent-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="10" width="16" height="11" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function Meta({ post, showReading = true }: { post: Post; showReading?: boolean }) {
  const author = post.authors?.[0];
  return (
    <p className="text-[0.8rem] text-muted">
      {author && <span className="font-semibold text-ink-2">{author.name}</span>}
      {author && <span aria-hidden> · </span>}
      <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
      {/* Ghost omits reading_time from HTML-less list queries, so only show it when present. */}
      {showReading && Number.isFinite(post.reading_time) && (
        <>
          <span aria-hidden> · </span>
          {readingLabel(post.reading_time)}
        </>
      )}
      {post.visibility !== "public" && <Lock />}
    </p>
  );
}

/** Standard vertical card: image, kicker, headline, excerpt, byline. */
export function StoryCard({ post, priority = false, excerpt = true }: { post: Post; priority?: boolean; excerpt?: boolean }) {
  return (
    <article className="story relative flex flex-col">
      <div className="story-media relative aspect-[16/10] overflow-hidden rounded-lg bg-surface">
        <Cover src={post.feature_image} alt={post.feature_image_alt ?? ""} priority={priority} sizes="(min-width:1024px) 26vw, (min-width:640px) 45vw, 92vw" />
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-2">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.3rem] font-semibold leading-[1.22] tracking-[-0.01em] text-ink">
          <Link href={`/${post.slug}/`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {excerpt && <p className="clamp-2 text-[0.95rem] leading-relaxed text-ink-2">{post.custom_excerpt ?? post.excerpt}</p>}
        <div className="mt-auto pt-1">
          <Meta post={post} />
        </div>
      </div>
    </article>
  );
}

/** Compact row: headline + byline with a small thumbnail. */
export function StoryRow({ post, index }: { post: Post; index?: number }) {
  return (
    <article className="story relative flex items-start gap-4 py-4 first:pt-0 last:pb-0">
      {index !== undefined && (
        <span aria-hidden className="w-7 shrink-0 font-display text-3xl font-semibold leading-none text-accent-text/80 tabular-nums">
          {index}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.08rem] font-semibold leading-snug text-ink">
          <Link href={`/${post.slug}/`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <Meta post={post} showReading={false} />
      </div>
      {post.feature_image && (
        <div className="story-media relative aspect-square w-20 shrink-0 overflow-hidden rounded-md bg-surface sm:w-24">
          <Cover src={post.feature_image} alt="" sizes="96px" />
        </div>
      )}
    </article>
  );
}

/** Hero story: large image with the headline underneath (magazine cover feel). */
export function LeadStory({ post }: { post: Post }) {
  return (
    <article className="story relative">
      <div className="story-media relative aspect-[16/10] overflow-hidden rounded-xl bg-surface">
        <Cover src={post.feature_image} alt={post.feature_image_alt ?? ""} priority sizes="(min-width:1024px) 55vw, 100vw" />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        <Kicker post={post} />
        <h2 className="story-title font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.6rem]">
          <Link href={`/${post.slug}/`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        <p className="clamp-3 max-w-2xl text-lg leading-relaxed text-ink-2">{post.custom_excerpt ?? post.excerpt}</p>
        <Meta post={post} />
      </div>
    </article>
  );
}

/** Card for the maroon Weekly band. */
export function WeeklyCard({ post }: { post: Post }) {
  const edition = /edition\s+(\d+)/i.exec(post.title)?.[1];
  return (
    <article className="story relative flex flex-col justify-between rounded-xl border border-white/15 bg-white/[0.07] p-6 transition-colors hover:bg-white/[0.12]">
      <div>
        {edition && <p className="font-display text-6xl font-semibold leading-none text-white/25 tabular-nums">#{edition}</p>}
        <h3 className="story-title mt-4 font-display text-xl font-semibold leading-snug text-white">
          <Link href={`/${post.slug}/`} className="after:absolute after:inset-0">
            {post.title.replace(/^EtherWorld Weekly\s*-\s*/i, "")}
          </Link>
        </h3>
        <p className="clamp-3 mt-2 text-sm leading-relaxed text-white/75">{post.custom_excerpt ?? post.excerpt}</p>
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/70">
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
      </p>
    </article>
  );
}
