import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { Pagination } from "@/components/Pagination";
import { StoryCard } from "@/components/Stories";
import { getAuthor, getPosts, getTag, getTags } from "@/lib/ghost";
import { compactNumber } from "@/lib/format";
import { absoluteUrl, POSTS_PER_PAGE } from "@/lib/site";

export function parsePage(raw: string | undefined): number {
  const n = raw === undefined ? 1 : Number.parseInt(raw, 10);
  if (!Number.isInteger(n) || n < 1 || String(n) !== (raw ?? "1")) notFound();
  return n;
}

const pageSuffix = (page: number) => (page > 1 ? ` | Page ${page}` : "");
const pagePath = (base: string, page: number) => (page > 1 ? `${base}/page/${page}/` : `${base}/`);

function Grid({ posts }: { posts: Awaited<ReturnType<typeof getPosts>>["posts"] }) {
  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <StoryCard key={p.id} post={p} priority={i < 3} />
      ))}
    </div>
  );
}

/* --------------------------------------------------------------------- tag */

export async function tagMetadata(slug: string, page: number): Promise<Metadata> {
  const tag = await getTag(slug);
  if (!tag) return { title: "Topic not found" };
  const description = tag.meta_description ?? tag.description ?? `Latest ${tag.name} stories, explainers and updates from EtherWorld.`;
  return {
    title: `${tag.meta_title ?? tag.name}${pageSuffix(page)}`,
    description,
    alternates: { canonical: pagePath(`/tag/${tag.slug}`, page) },
    // Tags almost never have a feature_image — explicitly fall back to the branded card rather than leaving
    // `images` undefined, which (once this segment sets its own `openGraph` block) suppresses the site-wide
    // opengraph-image.tsx fallback Next would otherwise inherit.
    openGraph: {
      title: tag.name,
      description,
      url: absoluteUrl(pagePath(`/tag/${tag.slug}`, page)),
      images: [tag.feature_image ?? absoluteUrl("/opengraph-image")],
    },
  };
}

export async function TagListing({ slug, page }: { slug: string; page: number }) {
  const tag = await getTag(slug);
  if (!tag) notFound();
  const { posts, pagination } = await getPosts({ limit: POSTS_PER_PAGE, page, filter: `tag:${tag.slug}` });
  if (page > pagination.pages && page > 1) notFound();

  return (
    <div className="glow-top page-container py-14 md:py-20">
      <header className="mb-14 max-w-3xl">
        <p className="kicker-pill">Topic</p>
        <h1 className="mt-5 font-display text-5xl font-semibold leading-none tracking-[-0.035em] text-ink md:text-7xl">{tag.name}</h1>
        {tag.description && <p className="mt-4 text-lg leading-relaxed text-ink-2">{tag.description}</p>}
        <p className="mt-5 text-sm font-semibold text-muted">{compactNumber(pagination.total)} stories</p>
        <div className="rule-gold mt-8" />
      </header>
      {posts.length === 0 ? (
        <EmptyState
          title="No stories here yet"
          message={`We haven't published anything under ${tag.name} yet. Check back soon, or see what's new elsewhere.`}
          actions={[{ label: "Latest news", href: "/tag/news/", primary: true }, { label: "Back to home", href: "/" }]}
          topics={(await getTags()).filter((t) => t.slug !== tag.slug).slice(0, 8)}
        />
      ) : (
        <>
          <Grid posts={posts} />
          {posts.length >= 6 && <AdSlot variant="in-feed" className="mt-12" />}
          <Pagination basePath={`/tag/${tag.slug}`} pagination={pagination} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ author */

export async function authorMetadata(slug: string, page: number): Promise<Metadata> {
  const author = await getAuthor(slug);
  if (!author) return { title: "Author not found" };
  const description = author.meta_description ?? author.bio ?? `Stories by ${author.name} on EtherWorld.`;
  return {
    title: `${author.meta_title ?? author.name}${pageSuffix(page)}`,
    description,
    alternates: { canonical: pagePath(`/author/${author.slug}`, page) },
    // Explicit fallback for the same reason as tagMetadata above — an undefined `images` here would silently
    // drop the site-wide branded card instead of inheriting it.
    openGraph: {
      title: author.name,
      description,
      url: absoluteUrl(pagePath(`/author/${author.slug}`, page)),
      images: [author.profile_image ?? absoluteUrl("/opengraph-image")],
    },
  };
}

export async function AuthorListing({ slug, page }: { slug: string; page: number }) {
  const author = await getAuthor(slug);
  if (!author) notFound();
  const { posts, pagination } = await getPosts({ limit: POSTS_PER_PAGE, page, filter: `author:${author.slug}` });
  if (page > pagination.pages && page > 1) notFound();
  const topics = posts.length === 0 ? (await getTags()).slice(0, 8) : [];

  return (
    <div className="glow-top page-container py-14 md:py-20">
      <header className="mb-14 flex max-w-3xl flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-center">
        <Avatar src={author.profile_image} name={author.name} size={104} />
        <div>
          <p className="kicker-pill">Author</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-ink md:text-6xl">{author.name}</h1>
          {author.bio && <p className="mt-3 whitespace-pre-line text-[1.05rem] leading-relaxed text-ink-2">{author.bio}</p>}
          <p className="mt-3 flex flex-wrap gap-x-4 text-sm font-semibold text-muted">
            <span>{compactNumber(pagination.total)} stories</span>
            {author.location && <span>{author.location}</span>}
            {author.twitter && (
              <a className="text-accent-text hover:underline" href={`https://twitter.com/${author.twitter.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer">
                {author.twitter}
              </a>
            )}
            {author.website && (
              <a className="text-accent-text hover:underline" href={author.website} target="_blank" rel="noopener noreferrer">
                Website
              </a>
            )}
          </p>
        </div>
      </header>
      {posts.length === 0 ? (
        <EmptyState
          title="No stories yet"
          message={`${author.name} hasn't published anything on EtherWorld yet.`}
          actions={[{ label: "Latest news", href: "/tag/news/", primary: true }, { label: "Back to home", href: "/" }]}
          topics={topics}
        />
      ) : (
        <>
          <Grid posts={posts} />
          {posts.length >= 6 && <AdSlot variant="in-feed" className="mt-12" />}
          <Pagination basePath={`/author/${author.slug}`} pagination={pagination} />
        </>
      )}
    </div>
  );
}
