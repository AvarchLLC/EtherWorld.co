import Link from "next/link";
import { kickerTag } from "@/lib/ghost";
import { formatDate, readingLabel, shortAuthorName } from "@/lib/format";
import type { Post } from "@/lib/types";
import { Cover } from "./Cover";

/**
 * Story cards use the "stretched link" pattern: the headline link covers the whole card and the kicker link sits above it,
 * so an <a> is never nested inside another <a>. Thumbnails are 16:9 art with their own headline plate — always show them whole.
 */

function Kicker({ post }: { post: Post }) {
  const tag = kickerTag(post);
  if (!tag) return null;
  return (
    <Link href={`/tag/${tag.slug}/`} prefetch={false} className="kicker relative z-10 hover:underline">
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
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.78rem] text-muted">
      {author && <span className="font-semibold text-ink-2">{shortAuthorName(author.name)}</span>}
      <time dateTime={post.published_at} className={`whitespace-nowrap ${author ? "before:mr-1.5 before:content-['·']" : ""}`}>
        {formatDate(post.published_at)}
      </time>
      {/* Ghost omits reading_time from HTML-less list queries, so only show it when present. */}
      {showReading && Number.isFinite(post.reading_time) && (
        <span className="whitespace-nowrap before:mr-1.5 before:content-['·']">{readingLabel(post.reading_time)}</span>
      )}
      {post.visibility !== "public" && <Lock />}
    </p>
  );
}

function Star() {
  return (
    <span
      title="Editor's pick"
      className="absolute left-3 top-3 z-10 inline-flex size-7 items-center justify-center rounded-full bg-[#1c1409]/80 text-[#e6c08a] ring-1 ring-[#e6c08a]/40 backdrop-blur-sm"
    >
      <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="m12 2.8 2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.7l-5.7 3.3 1.4-6.3L2.9 9.4l6.4-.7z" />
      </svg>
      <span className="sr-only">Editor’s pick</span>
    </span>
  );
}

/** Standard vertical card. */
export function StoryCard({ post, priority = false, excerpt = true }: { post: Post; priority?: boolean; excerpt?: boolean }) {
  return (
    <article className="story relative flex flex-col">
      <div className="frame story-media aspect-video">
        {post.featured && <Star />}
        <Cover src={post.feature_image} alt={post.feature_image_alt || post.title} priority={priority} sizes="(min-width:1024px) 26vw, (min-width:640px) 45vw, 92vw" />
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-2">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.28rem] font-semibold leading-[1.2] tracking-[-0.015em] text-ink transition-colors">
          <Link href={`/${post.slug}/`} prefetch={priority} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        {excerpt && <p className="clamp-2 text-[0.93rem] leading-relaxed text-ink-2">{post.custom_excerpt ?? post.excerpt}</p>}
        <div className="mt-auto pt-1">
          <Meta post={post} />
        </div>
      </div>
    </article>
  );
}

/** Wide feature card: art left, copy right (stacks on mobile). */
export function FeatureCard({ post }: { post: Post }) {
  return (
    <article className="story relative grid items-center gap-6 md:grid-cols-[1.25fr_1fr] md:gap-8">
      <div className="frame story-media aspect-video">
        {post.featured && <Star />}
        <Cover src={post.feature_image} alt={post.feature_image_alt || post.title} priority sizes="(min-width:1024px) 40vw, 100vw" />
      </div>
      <div className="flex flex-col gap-3">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.75rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink transition-colors md:text-[2rem]">
          <Link href={`/${post.slug}/`} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className="clamp-3 text-[1rem] leading-relaxed text-ink-2">{post.custom_excerpt ?? post.excerpt}</p>
        <Meta post={post} />
      </div>
    </article>
  );
}

/** Compact row: thumbnail + headline (used in lists). */
export function StoryRow({ post }: { post: Post }) {
  return (
    <article className="story relative flex items-start gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.06rem] font-semibold leading-snug text-ink transition-colors">
          <Link href={`/${post.slug}/`} prefetch={false} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <Meta post={post} showReading={false} />
      </div>
      {post.feature_image && (
        <div className="frame story-media aspect-video w-28 shrink-0 !rounded-lg sm:w-32">
          <Cover src={post.feature_image} alt={post.feature_image_alt || post.title} sizes="128px" />
        </div>
      )}
    </article>
  );
}

/** Ranked, text-only row with a big outlined numeral (Trending). */
export function RankRow({ post, rank }: { post: Post; rank: number }) {
  return (
    <article className="story relative flex items-start gap-4 py-4 first:pt-0 last:pb-0">
      <span aria-hidden className="numeral w-11 shrink-0 text-[2.6rem]">
        {rank}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Kicker post={post} />
        <h3 className="story-title font-display text-[1.06rem] font-semibold leading-snug text-ink transition-colors">
          <Link href={`/${post.slug}/`} prefetch={false} className="after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <Meta post={post} showReading={false} />
      </div>
    </article>
  );
}

/** Smaller edition card for the Weekly band. */
export function WeeklyCard({ post }: { post: Post }) {
  const edition = /edition\s+(\d+)/i.exec(post.title)?.[1];
  return (
    <article className="story relative flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm transition-colors hover:border-[#e6c08a]/50 hover:bg-white/[0.09]">
      {edition && <span aria-hidden className="numeral w-20 shrink-0 text-center text-[3.2rem]">{edition}</span>}
      <div className="min-w-0">
        <h3 className="story-title font-display text-lg font-semibold leading-snug text-white">
          <Link href={`/${post.slug}/`} prefetch={false} className="after:absolute after:inset-0">
            {post.title.replace(/^EtherWorld Weekly\s*[-–—]?\s*(?:Edition\s+)?/i, "Edition ")}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-semibold text-white/60">
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
        </p>
      </div>
    </article>
  );
}
