import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, ViewTransition } from "react";
import { Avatar } from "@/components/Avatar";
import { AdSlot } from "@/components/AdSlot";
import { ArticleAudioPlayer } from "@/components/ArticleAudioPlayer";
import { ArticleTranslator } from "@/components/ArticleTranslator";
import { AuthorCard } from "@/components/AuthorCard";
import { BookmarkButton } from "@/components/BookmarkButton";
import { CodeCopyLayer } from "@/components/CodeCopyLayer";
import { Comments } from "@/components/Comments";
import { Cover } from "@/components/Cover";
import { EipPanel } from "@/components/EipCards";
import { EipHoverLayer } from "@/components/EipHoverLayer";
import { FreeReadPrompt } from "@/components/FreeReadPrompt";
import { GatedContent } from "@/components/GatedContent";
import { JsonLd } from "@/components/JsonLd";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ReadingStatus } from "@/components/ReadingStatus";
import { ReadingTools } from "@/components/ReadingTools";
import { ShareBar } from "@/components/ShareBar";
import { SponsorCard } from "@/components/SponsorCard";
import { StoryCard } from "@/components/Stories";
import { Toc } from "@/components/Toc";
import { TocSidebar } from "@/components/TocSidebar";
import { TweetEmbedLayer } from "@/components/TweetEmbedLayer";
import { WeeklyMasthead } from "@/components/WeeklyMasthead";
import { WeeklySectionNav } from "@/components/WeeklySectionNav";
import { WeeklySectionPills } from "@/components/WeeklySectionPills";
import { processArticleHtml } from "@/lib/content";
import { getEipMetas } from "@/lib/eip";
import { formatDate, formatDateLong, parseWeeklyEdition, readingLabel } from "@/lib/format";
import { getPageBySlug, getPostBySlug, getPosts, getRelatedPosts, getSettings, kickerTag, publicTags } from "@/lib/ghost";
import { SPONSORS } from "@/lib/sponsors";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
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
  // Once this segment defines its own `openGraph`/`twitter` blocks at all, Next stops inheriting the
  // site-wide opengraph-image.tsx/twitter-image.tsx fallback for the missing `images` field — so point at
  // them explicitly rather than leaving `images` undefined and losing the image entirely.
  const ogImages = image ? [{ url: image }] : [{ url: absoluteUrl("/opengraph-image") }];
  const twitterImages = image ? [image] : [absoluteUrl("/twitter-image")];

  return {
    title: p.meta_title ?? p.title,
    description,
    alternates: { canonical: p.canonical_url ?? `/${p.slug}/` },
    openGraph: {
      type: isPost ? "article" : "website",
      title: p.og_title ?? p.title,
      description: p.og_description ?? description,
      url: absoluteUrl(`/${p.slug}/`),
      images: ogImages,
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
      images: twitterImages,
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

function BrandAssetsFallback() {
  const swatches = [
    { name: "Obsidian Ground", hex: "#0F0C09", role: "Primary dark canvas" },
    { name: "Ether Crimson", hex: "#8B1E2D", role: "Primary brand accent" },
    { name: "Editorial Bronze", hex: "#9A7448", role: "Hairlines & numeral strokes" },
    { name: "Warm Gold", hex: "#DCB27A", role: "Highlights & interactive focus" },
  ];

  return (
    <div className="mx-auto mt-10 max-w-3xl space-y-10">
      <p className="text-center text-[1.05rem] leading-relaxed text-ink-2">
        Official EtherWorld.Co brand mark, wordmark lockups, and editorial palette for press, partners, and event listings.
      </p>

      <section className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-line bg-[#0F0C09] p-8 text-[#F5EFE6]">
          <div className="flex items-center gap-3">
            <img src="/brand/mark.png" alt="EtherWorld mark" width={48} height={48} className="size-12 rounded-full" />
            <span className="font-display text-2xl font-semibold tracking-tight">EtherWorld.Co</span>
          </div>
          <a href="/brand/mark.png" download="etherworld-mark.png" className="btn btn-ghost !border-white/20 !text-[#F5EFE6] text-xs">
            Download mark (PNG)
          </a>
        </div>

        <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-line bg-[#FAF7F2] p-8 text-[#1C1409]">
          <div className="flex items-center gap-3">
            <img src="/brand/mark.png" alt="EtherWorld mark" width={48} height={48} className="size-12 rounded-full" />
            <span className="font-display text-2xl font-semibold tracking-tight">EtherWorld.Co</span>
          </div>
          <span className="text-xs font-medium text-[#6B5A45]">Light background lockup</span>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold text-ink">Color palette</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {swatches.map((s) => (
            <div key={s.hex} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-3.5">
              <span className="size-11 shrink-0 rounded-lg border border-white/10" style={{ backgroundColor: s.hex }} aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink">{s.name}</p>
                <p className="font-mono text-xs text-muted">{s.hex} · {s.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 text-sm leading-relaxed text-ink-2">
        <h2 className="font-display text-xl font-semibold text-ink">Usage & press inquiries</h2>
        <p className="mt-2">
          Please keep clear space around the EtherWorld mark and do not alter its proportions or colors. For high-resolution vector files or press questions, contact{" "}
          <a href="mailto:team@etherworld.co" className="font-semibold text-accent-text hover:underline">
            team@etherworld.co
          </a>
          .
        </p>
      </section>
    </div>
  );
}

function StaticPage({ page }: { page: Post }) {
  const { html } = processArticleHtml(page.html ?? "");
  const isEmptyBrand = page.slug === "brand" && html.trim().length === 0;
  return (
    <div className="article-shell page-container py-12 md:py-16">
      <header className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-ink md:text-6xl">{page.title}</h1>
        {page.custom_excerpt && <p className="mt-5 font-display text-xl italic leading-relaxed text-ink-2">{page.custom_excerpt}</p>}
      </header>
      {isEmptyBrand ? <BrandAssetsFallback /> : <div className="mt-12 prose-ew" dangerouslySetInnerHTML={{ __html: html }} />}
    </div>
  );
}

/* ---------------------------------------------------------------- articles */

async function Article({ post }: { post: Post }) {
  const tags = publicTags(post);
  const isWeekly = tags.some((t) => t.slug === "weekly");
  const edition = isWeekly ? parseWeeklyEdition(post.title) : null;
  // Weekly editions open with a hand-written "Direct Links" jump-list that duplicates the section nav below.
  const { html, headings, eips } = processArticleHtml(post.html ?? "", { stripHeadingId: isWeekly ? "direct-links" : undefined });
  const url = absoluteUrl(`/${post.slug}/`);
  // Members-only posts: the cached page carries only Ghost's free preview; members get the rest via /api/member-content.
  const gated = post.visibility !== "public";

  const [related, eipMetas, settings, popularRes] = await Promise.all([
    getRelatedPosts(post, 3),
    getEipMetas(eips.slice(0, 6)),
    getSettings(),
    getPosts({ limit: 5, filter: `tag:hash-trending+id:-${post.id}` }),
  ]);
  const popular = popularRes.posts.slice(0, 4);
  const showSectionNav = !gated && headings.length >= (edition ? 2 : 3);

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
        {edition ? (
          <WeeklyMasthead
            edition={edition.number}
            title={edition.cleanTitle}
            excerpt={post.custom_excerpt ?? post.excerpt}
            authors={post.authors}
            publishedAt={post.published_at}
            readingTime={post.reading_time}
            url={url}
          />
        ) : null}
        {edition && (
          <div className="mt-4 flex justify-center xl:hidden">
            <ReadingTools variant="inline" />
          </div>
        )}
        {!edition && (
          <header className="glow-top page-container pt-8 md:pt-12">
            <div className="mx-auto max-w-4xl text-center">
              {tags.length > 0 && (
                <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
                  {tags.slice(0, 3).map((t) => (
                    <Link key={t.id} href={`/tag/${t.slug}/`} className="kicker-pill">
                      {t.name}
                    </Link>
                  ))}
                </p>
              )}
              <h1 className="mt-4 font-display text-[2rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-4xl md:text-[3rem]">
                {post.title}
              </h1>
              {post.custom_excerpt && (
                <p className="mx-auto mt-4 max-w-3xl font-display text-lg leading-relaxed text-ink-2 text-pretty md:text-xl">{post.custom_excerpt}</p>
              )}

              <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-3 border-y border-line py-3 text-sm text-muted sm:justify-between">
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
                {!gated && <ArticleTranslator slug={post.slug} title={post.title} />}
              </div>
              <div className="mt-6 flex flex-col items-center gap-3 xl:hidden">
                <ShareBar url={url} title={post.title} variant="inline" />
                <div className="flex items-center gap-2">
                  <ReadingTools variant="inline" />
                  <BookmarkButton slug={post.slug} title={post.title} featureImage={post.feature_image} excerpt={post.custom_excerpt ?? post.excerpt} />
                </div>
              </div>
            </div>
          </header>
        )}

        {edition && showSectionNav && (
          <div className="page-container mt-8">
            <WeeklySectionPills headings={headings} />
          </div>
        )}

        {/* Hero image */}
        {post.feature_image && (
          <figure className="page-container mt-8 md:mt-10">
            <div className="hero-frame mx-auto max-w-5xl">
              {/* Matches the name given to this post's thumbnail in HeroCarousel.tsx — the browser morphs one
                  into the other when navigating from a still-prefetched hero slide. */}
              <ViewTransition name={`post-${post.id}`}>
                <Cover src={post.feature_image} alt={post.feature_image_alt ?? post.title} priority sizes="(min-width:1024px) 64rem, 100vw" />
              </ViewTransition>
            </div>
            {post.feature_image_caption && (
              <figcaption
                className="mx-auto mt-3 max-w-5xl text-center text-[0.85rem] text-muted [&_a]:text-accent-text [&_a]:underline"
                dangerouslySetInnerHTML={{ __html: post.feature_image_caption }}
              />
            )}
          </figure>
        )}

        {/* Body: share rail | reading column | sticky sidebar (xl+); single column below */}
        <div className="page-container mt-10 md:mt-12">
          <div className="article-grid">
            <div className="article-rail hidden xl:block">
              <div className="sticky top-28 flex flex-col items-center gap-4">
                <ShareBar url={url} title={post.title} variant="rail" />
                <div className="h-px w-6 bg-line" aria-hidden />
                <ReadingTools variant="rail" />
                <BookmarkButton slug={post.slug} title={post.title} featureImage={post.feature_image} excerpt={post.custom_excerpt ?? post.excerpt} />
              </div>
            </div>

            <div className="article-main min-w-0">
              {!gated && <ArticleAudioPlayer slug={post.slug} readingTime={post.reading_time} />}
              {!gated && !isWeekly && post.reading_time >= 4 && headings.length >= 3 && (
                <div className="xl:hidden">
                  <Toc headings={headings} />
                </div>
              )}
              {gated ? (
                <GatedContent slug={post.slug} previewHtml={html} paid={post.visibility !== "members"} />
              ) : (
                <div id="article-body" className={`prose-ew ${edition ? "weekly-prose" : ""}`} dangerouslySetInnerHTML={{ __html: html }} />
              )}
              {!gated && <EipHoverLayer eips={eipMetas} />}
              {!gated && <CodeCopyLayer />}
              {!gated && <AdSlot variant="in-article" className="mt-10" />}

              <EipPanel eips={eipMetas} />

              <div className="mt-10 space-y-6 border-t border-line pt-6">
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
                {post.authors?.map((a) => (
                  <AuthorCard key={a.id} author={a} />
                ))}
              </div>

              {settings.comments_enabled !== "off" && <Comments key={post.id} slug={post.slug} />}
              <TweetEmbedLayer />
              <FreeReadPrompt slug={post.slug} />
            </div>

            <aside aria-label="Article extras" className="article-aside mt-16 xl:mt-0">
              <div className="space-y-8 xl:sticky xl:top-28 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto xl:pb-2 xl:pr-1 sidebar-scroll">
                {showSectionNav && (
                  <div className="hidden space-y-4 xl:block">
                    <ReadingStatus targetId="article-body" headings={headings} readingTime={post.reading_time} />
                    {edition ? <WeeklySectionNav headings={headings} /> : <TocSidebar headings={headings} />}
                  </div>
                )}
                <SponsorCard items={SPONSORS} />
                {popular.length > 0 && (
                  <section aria-labelledby="popular">
                    <p id="popular" className="mb-4 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-accent-text">
                      Most popular
                    </p>
                    <ol className="divide-y divide-line">
                      {popular.map((p, i) => (
                        <li key={p.id} className="story relative flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                          <span aria-hidden className="numeral w-7 shrink-0 text-[1.9rem]">{i + 1}</span>
                          <div className="min-w-0">
                            <p className="kicker">{kickerTag(p)?.name}</p>
                            <Link href={`/${p.slug}/`} className="story-title mt-0.5 block font-display text-[0.98rem] font-semibold leading-snug text-ink transition-colors after:absolute after:inset-0">
                              {p.title}
                            </Link>
                            <time dateTime={p.published_at} className="mt-1 block text-xs text-muted">{formatDate(p.published_at)}</time>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
                <AdSlot variant="sidebar" />
              </div>
            </aside>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="page-container mt-24 md:mt-32" aria-labelledby="related">
          <div className="mb-8">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-text">More from EtherWorld</p>
            <h2 id="related" className="mt-2 font-display text-[2rem] font-semibold leading-none tracking-[-0.025em] text-ink md:text-[2.4rem]">
              Keep reading
            </h2>
            <div className="rule-gold mt-5" />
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
