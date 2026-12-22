import { Suspense } from "react";
import Link from "next/link";
import { HeroCarousel, type HeroSlide } from "@/components/HeroCarousel";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeader } from "@/components/SectionHeader";
import { StartHere } from "@/components/StartHere";
import { TodayStrip } from "@/components/TodayStrip";
import { VideoShelf } from "@/components/VideoShelf";
import { FeatureCard, RankRow, StoryCard, StoryRow, WeeklyCard } from "@/components/Stories";
import { compactNumber, formatDate, readingLabel, shortAuthorName } from "@/lib/format";
import { STARTER_READ_SLUGS } from "@/lib/starterReads";
import { UPGRADES } from "@/lib/upgrades";
import { getPosts, getStarterReads, getTag, getTags, kickerTag } from "@/lib/ghost";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Post, Tag } from "@/lib/types";

export const revalidate = 300;

const notIn = (posts: Post[]) => (posts.length ? `+id:-[${posts.map((p) => p.id).join(",")}]` : "");

function toSlide(p: Post): HeroSlide {
  const k = kickerTag(p);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.custom_excerpt ?? p.excerpt,
    image: p.feature_image,
    kicker: k ? { name: k.name, slug: k.slug } : undefined,
    author: p.authors?.[0]?.name ? shortAuthorName(p.authors[0].name) : undefined,
    date: formatDate(p.published_at),
    reading: Number.isFinite(p.reading_time) ? readingLabel(p.reading_time) : undefined,
  };
}

export default async function HomePage() {
  // Stage 1 — hero, curated in Ghost with the internal #ew-promoted-top tag (falls back to newest).
  const promoted = (await getPosts({ limit: 5, filter: "tag:hash-ew-promoted-top" })).posts;
  const hero = promoted.length >= 5 ? promoted : [...promoted, ...(await getPosts({ limit: 5 })).posts].slice(0, 5);
  const exclude = notIn(hero);

  // Stage 2 — everything else in parallel, each section skipping what the hero already shows.
  const [picks, latest, trending, protocol, weekly, tech, ecosystem, tags, upgradeTags, upgradeLatest, starterReads] = await Promise.all([
    getPosts({ limit: 4, filter: `featured:true${exclude}` }),
    getPosts({ limit: 5, filter: exclude.slice(1) }),
    getPosts({ limit: 5, filter: `tag:hash-trending${exclude}` }),
    getPosts({ limit: 4, filter: `tag:[acd,acde,acdc,eip,upgrade]${exclude}` }),
    getPosts({ limit: 3, filter: "tag:weekly" }),
    getPosts({ limit: 5, filter: `tag:technology${exclude}` }),
    getPosts({ limit: 5, filter: `tag:projects${exclude}` }),
    getTags(),
    Promise.all(UPGRADES.map((u) => getTag(u.slug))),
    Promise.all(UPGRADES.map((u) => getPosts({ limit: 1, filter: `tag:${u.slug}` }))),
    getStarterReads(STARTER_READ_SLUGS),
  ]);

  const tagBySlug = new Map<string, Tag>(upgradeTags.flatMap((t) => (t ? [[t.slug, t] as const] : [])));
  const topics = tags.filter((t) => !["latest", "news", "crypto-news"].includes(t.slug) && (t.count?.posts ?? 0) >= 5).slice(0, 30);
  const [featuredEdition, ...pastEditions] = weekly.posts;
  const [feature, ...latestRest] = latest.posts;
  const edition = featuredEdition ? /edition\s+(\d+)/i.exec(featuredEdition.title)?.[1] : undefined;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
          potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search/?q={search_term_string}`, "query-input": "required name=search_term_string" },
        }}
      />
      <h1 className="sr-only">EtherWorld: independent Ethereum news, protocol development and research</h1>

      <HeroCarousel slides={hero.map(toSlide)} />
      <TodayStrip />
      <StartHere posts={starterReads} />

      {/* ─────────────── Editor's picks */}
      {picks.posts.length > 0 && (
        <section className="page-container mt-8 md:mt-14">
          <SectionHeader eyebrow="Hand-picked" title="Editor’s picks" />
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {picks.posts.map((p) => (
              <StoryCard key={p.id} post={p} excerpt={false} />
            ))}
          </div>
        </section>
      )}

      {/* ─────────────── Latest (bento) + Trending */}
      <section className="page-container mt-14 md:mt-16">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <SectionHeader eyebrow="Fresh off the wire" title="Latest" href="/tag/news/" />
            {feature && <FeatureCard post={feature} />}
            <div className="mt-8 grid gap-x-7 gap-y-10 border-t border-line pt-8 sm:grid-cols-2">
              {latestRest.map((p) => (
                <StoryCard key={p.id} post={p} excerpt={false} />
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 lg:border-l lg:border-line lg:pl-10">
            <div className="lg:sticky lg:top-28">
              <SectionHeader eyebrow="Most read" title="Trending" />
              <div className="divide-y divide-line">
                {trending.posts.map((p, i) => (
                  <RankRow key={p.id} post={p} rank={i + 1} />
                ))}
              </div>
              <a
                href="https://eipsinsight.com"
                target="_blank"
                rel="noopener noreferrer"
                className="surface-card group relative mt-10 block overflow-hidden p-6"
              >
                <span aria-hidden className="numeral pointer-events-none absolute -bottom-5 -right-2 text-[6rem] opacity-25">EIP</span>
                <p className="kicker">EIPsInsight</p>
                <p className="relative mt-2 max-w-[16rem] font-display text-[1.25rem] font-semibold leading-snug text-ink">Track every EIP, editor and upgrade in one place.</p>
                <p className="mt-4 text-sm font-semibold text-accent-text">Open the dashboard <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">↗</span></p>
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* ─────────────── Upgrade tracker */}
      <section className="relative mt-14 overflow-hidden border-y border-line bg-surface py-12 md:mt-20 md:py-14">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0 opacity-70" />
        <div className="page-container relative">
          <SectionHeader eyebrow="Roadmap" title="Ethereum upgrades" href="/tag/upgrade/" linkLabel="All upgrades" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {UPGRADES.map((u, i) => {
              const tag = tagBySlug.get(u.slug);
              const newest = upgradeLatest[i]?.posts[0];
              return (
                <Link key={u.slug} href={`/upgrade/${u.slug}/`} className="surface-card group relative flex min-h-[15rem] flex-col overflow-hidden p-6">
                  {tag?.count && (
                    <span aria-hidden className="numeral pointer-events-none absolute -right-2 -top-3 text-[7rem] opacity-30 transition-opacity group-hover:opacity-60">
                      {tag.count.posts}
                    </span>
                  )}
                  <p className="kicker">Upgrade</p>
                  <h3 className="relative mt-2 font-display text-[2rem] font-semibold leading-none tracking-[-0.02em] text-ink transition-colors group-hover:text-accent-text">{u.name}</h3>
                  {newest && (
                    <p className="clamp-3 relative mt-5 text-[0.93rem] leading-snug text-ink-2">
                      <span className="mb-1 block text-[0.66rem] font-bold uppercase tracking-[0.12em] text-muted">Latest</span>
                      {newest.title}
                    </p>
                  )}
                  <p className="relative mt-auto pt-5 text-[0.8rem] font-semibold text-accent-text">
                    {tag?.count ? `${compactNumber(tag.count.posts)} stories` : "Explore"} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────────── Protocol & governance */}
      <section className="page-container mt-14 md:mt-20">
        <SectionHeader eyebrow="Core development" title="Protocol & governance" href="/tag/acd/" linkLabel="All Core Devs" />
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {protocol.posts.map((p) => (
            <StoryCard key={p.id} post={p} excerpt={false} />
          ))}
        </div>
      </section>

      {/* ─────────────── Weekly */}
      {featuredEdition && (
        <section className="weekly-band mt-14 py-12 md:mt-20 md:py-14">
          <div className="page-container">
            <SectionHeader tone="band" eyebrow="Every week" title="EtherWorld Weekly" href="/tag/weekly/" linkLabel="All editions" />
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <article className="story relative lg:col-span-7">
                <div className="flex items-end gap-6">
                  {edition && (
                    <span aria-hidden className="numeral text-[6.5rem] leading-[0.8] sm:text-[9rem]">
                      {edition}
                    </span>
                  )}
                  <p className="pb-2 text-xs font-bold tracking-[0.12em] text-[#e6c08a]"><span className="uppercase tracking-[0.16em]">Latest edition</span> · {formatDate(featuredEdition.published_at)}</p>
                </div>
                <h3 className="mt-6 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-white md:text-[2.5rem]">
                  <Link href={`/${featuredEdition.slug}/`} className="after:absolute after:inset-0 hover:text-[#e6c08a]">
                    {featuredEdition.title.replace(/^EtherWorld Weekly\s*[-–—]?\s*(?:Edition\s+)?/i, "This week in Ethereum · Edition ")}
                  </Link>
                </h3>
                <p className="clamp-3 mt-4 max-w-xl text-[1.02rem] leading-relaxed text-white/75">{featuredEdition.custom_excerpt ?? featuredEdition.excerpt}</p>
                <span className="btn btn-gold mt-7 px-6 py-3.5">Read the digest →</span>
              </article>
              <div className="grid gap-4 lg:col-span-5">
                {pastEditions.map((p) => (
                  <WeeklyCard key={p.id} post={p} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── Technology / Ecosystem */}
      <section className="page-container mt-14 md:mt-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeader eyebrow="Research & analysis" title="Technology" href="/tag/technology/" />
            <div className="divide-y divide-line">
              {tech.posts.map((p) => (
                <StoryRow key={p.id} post={p} />
              ))}
            </div>
          </div>
          <div>
            <SectionHeader eyebrow="Builders & protocols" title="Ecosystem" href="/tag/projects/" />
            <div className="divide-y divide-line">
              {ecosystem.posts.map((p) => (
                <StoryRow key={p.id} post={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={null}>
        <VideoShelf />
      </Suspense>

      {/* ─────────────── Topics */}
      <section className="page-container mt-14 md:mt-20">
        <SectionHeader eyebrow="Explore" title="Browse by topic" />
        <ul className="flex flex-wrap gap-2.5">
          {topics.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tag/${t.slug}/`}
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-4 py-2 text-sm font-semibold text-ink-2 transition-colors hover:border-hi hover:bg-surface hover:text-accent-text"
              >
                {t.name}
                <span className="text-xs font-medium text-muted">{t.count?.posts}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
