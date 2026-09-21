import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/components/Avatar";
import { AuthorCard } from "@/components/AuthorCard";
import { Comments } from "@/components/Comments";
import { Cover } from "@/components/Cover";
import { EipPanel } from "@/components/EipCards";
import { GatedContent } from "@/components/GatedContent";
import { JsonLd } from "@/components/JsonLd";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ShareBar } from "@/components/ShareBar";
import { StoryCard } from "@/components/Stories";
import { Toc } from "@/components/Toc";
import { processArticleHtml } from "@/lib/content";
import { getEipMetas } from "@/lib/eip";
import { formatDateLong, readingLabel } from "@/lib/format";
import { getPageBySlug, getPostBySlug, getPosts, getRelatedPosts, getSettings, publicTags } from "@/lib/ghost";
import { absoluteUrl, COMMENTS_SRC, GHOST_URL, MEMBERS_UI, SITE_NAME } from "@/lib/site";
import type { Post } from "@/lib/types";
import "@/styles/ghost-cards.css";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Pre-render the newest stories at build time; the rest of the 2,000-post archive renders on first
// request and is then cached (ISR), so builds stay fast.
export async function generateStaticParams() {
  const { posts } = await getPosts({ limit: 40 });
  return posts.map((p) => ({ slug: p.slug }));
}

/** Ghost serves posts and static pages from the same /slug/ namespace. */
const getEntry = cache(async (slug: string): Promise<{ kind: "post" | "page"; item: Post } | null> => {
  const post = await getPostBySlug(slug);
  if (post) return { kind: "post", item: post };
  const page = await getPageBySlug(slug);
  return page ? { kind: "page", item: page } : null;
});

const clip = (s: string, n = 160) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) return { title: "Not found" };

  const p = entry.item;
  const description = clip(p.meta_description ?? p.custom_excerpt ?? p.excerpt ?? "");
  const image = p.og_image ?? p.twitter_image ?? p.feature_image ?? undefined;
  const isPost = entry.kind === "post";

  return {
    title: p.meta_title ?? p.title,
    description,
    alternates: { canonical: p.canonical_url ?? `/${p.slug}/` },
    openGraph: {
      type: isPost ? "article" : "website",
      title: p.og_title ?? p.title,
      description: p.og_description ?? description,
      url: absoluteUrl(`/${p.slug}/`),
      images: image ? [{ url: image }] : undefined,
      ...(isPost && {
        publishedTime: p.published_at,
        modifiedTime: p.updated_at,
        authors: p.authors?.map((a) => a.name),
        tags: publicTags(p).map((t) => t.name),
      }),
    },
    twitter: {
      card: "summary_large_image",
      title: p.twitter_title ?? p.og_title ?? p.title,
      description: p.twitter_description ?? p.og_description ?? description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function EntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) notFound();

  return entry.kind === "page" ? <StaticPage page={entry.item} /> : <Article post={entry.item} />;
}

/* ------------------------------------------------------------ static pages */

function StaticPage({ page }: { page: Post }) {
  const { html } = processArticleHtml(page.html ?? "");
  return (
    <div className="article-shell page-container py-12 md:py-16">
      <header className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink md:text-6xl">{page.title}</h1>
        {page.custom_excerpt && <p className="mt-5 font-display text-xl italic leading-relaxed text-ink-2">{page.custom_excerpt}</p>}
      </header>
      <div className="mt-12 prose-ew" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

/* ---------------------------------------------------------------- articles */

async function Article({ post }: { post: Post }) {
  const { html, headings, eips } = processArticleHtml(post.html ?? "");
  const tags = publicTags(post);
  const isWeekly = tags.some((t) => t.slug === "weekly");
  const url = absoluteUrl(`/${post.slug}/`);
  // Members-only posts: the cached page carries only Ghost's free preview; members get the rest via /api/member-content.
  const gated = post.visibility !== "public";

  const [related, eipMetas, settings] = await Promise.all([getRelatedPosts(post, 3), getEipMetas(eips.slice(0, 6)), getSettings()]);
  const showComments = MEMBERS_UI && settings.comments_enabled !== "off" && !!process.env.GHOST_CONTENT_API_KEY;

  return (
    <>
      <ReadingProgress targetId="article-body" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: post.title,
          description: post.custom_excerpt ?? post.excerpt,
          image: post.feature_image ? [post.feature_image] : undefined,
          datePublished: post.published_at,
          dateModified: post.updated_at,
          mainEntityOfPage: url,
          author: (post.authors ?? []).map((a) => ({ "@type": "Person", name: a.name, url: absoluteUrl(`/author/${a.slug}/`) })),
          publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
          keywords: tags.map((t) => t.name).join(", "),
          ...(gated && {
            isAccessibleForFree: false,
            hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".member-gate" },
          }),
        }}
      />

      <article className="article-shell">
        {/* Headline block */}
        <header className="page-container pt-10 md:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            {tags.length > 0 && (
              <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                {tags.slice(0, 3).map((t) => (
                  <Link key={t.id} href={`/tag/${t.slug}/`} className="kicker hover:underline">
                    {t.name}
                  </Link>
                ))}
              </p>
            )}
            <h1 className="mt-4 font-display text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-5xl md:text-[3.6rem]">
              {post.title}
            </h1>
            {post.custom_excerpt && (
              <p className="mx-auto mt-6 max-w-2xl font-display text-[1.3rem] leading-relaxed text-ink-2 text-pretty md:text-2xl">{post.custom_excerpt}</p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-muted">
              <div className="flex items-center gap-3">
                <span className="flex -space-x-2">
                  {post.authors?.map((a) => (
                    <Avatar key={a.id} src={a.profile_image} name={a.name} size={36} className="ring-2 ring-paper" />
                  ))}
                </span>
                <span className="text-left">
                  <span className="block font-semibold text-ink">
                    {post.authors?.map((a, i) => (
                      <span key={a.id}>
                        {i > 0 && ", "}
                        <Link href={`/author/${a.slug}/`} className="hover:text-accent-text">
                          {a.name}
                        </Link>
                      </span>
                    ))}
                  </span>
                  <span>
                    <time dateTime={post.published_at}>{formatDateLong(post.published_at)}</time> · {readingLabel(post.reading_time)}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Hero image */}
        {post.feature_image && (
          <figure className="page-container mt-10 md:mt-14">
            <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-xl bg-surface">
              <Cover src={post.feature_image} alt={post.feature_image_alt ?? post.title} priority sizes="(min-width:1024px) 64rem, 100vw" />
            </div>
            {post.feature_image_caption && (
              <figcaption
                className="mx-auto mt-3 max-w-5xl text-center text-[0.85rem] text-muted [&_a]:text-accent-text [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: post.feature_image_caption }}
              />
            )}
          </figure>
        )}

        {/* Body */}
        <div className="page-container mt-12 md:mt-16">
          {!gated && !isWeekly && post.reading_time >= 4 && headings.length >= 3 && <Toc headings={headings} />}
          {gated ? (
            <GatedContent slug={post.slug} previewHtml={html} paid={post.visibility !== "members"} />
          ) : (
            <div id="article-body" className="prose-ew" dangerouslySetInnerHTML={{ __html: html }} />
          )}

          <EipPanel eips={eipMetas} />

          <div className="mx-auto mt-14 max-w-[44rem] space-y-8 border-t border-line pt-8">
            {tags.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tag/${t.slug}/`} className="rounded-full bg-surface px-3.5 py-1.5 text-[0.8rem] font-semibold text-ink-2 transition-colors hover:bg-accent hover:text-on-accent">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <ShareBar url={url} title={post.title} />
            {post.authors?.map((a) => (
              <AuthorCard key={a.id} author={a} />
            ))}
          </div>

          {showComments && (
            <Comments
              key={post.id}
              postId={post.id}
              ghostUrl={GHOST_URL}
              apiKey={process.env.GHOST_CONTENT_API_KEY!}
              scriptSrc={COMMENTS_SRC}
              accentColor={settings.accent_color ?? "#8B1E2D"}
              publication={settings.title}
              mode={settings.comments_enabled === "paid" ? "paid" : "all"}
            />
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section className="page-container mt-20 md:mt-28" aria-labelledby="related">
          <div className="mb-7 border-b border-ink pb-3">
            <h2 id="related" className="font-display text-2xl font-semibold tracking-tight text-ink md:text-[1.9rem]">
              Keep reading
            </h2>
          </div>
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <StoryCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
