import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeader } from "@/components/SectionHeader";
import { LeadStory, StoryCard, StoryRow, WeeklyCard } from "@/components/Stories";
import { compactNumber } from "@/lib/format";
import { getPosts, getTag, getTags } from "@/lib/ghost";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Post, Tag } from "@/lib/types";

export const revalidate = 300;

const UPGRADES = [
  { slug: "hegota", name: "Hegotá" },
  { slug: "glamsterdam", name: "Glamsterdam" },
  { slug: "fusaka", name: "Fusaka" },
  { slug: "pectra", name: "Pectra" },
] as const;

const notIn = (posts: Post[]) => (posts.length ? `+id:-[${posts.map((p) => p.id).join(",")}]` : "");

export default async function HomePage() {
  // Stage 1 — the hero, curated in Ghost with the internal #ew-promoted-top tag (falls back to newest).
  const promoted = (await getPosts({ limit: 5, filter: "tag:hash-ew-promoted-top" })).posts;
  const hero = promoted.length >= 5 ? promoted : [...promoted, ...(await getPosts({ limit: 5 })).posts].slice(0, 5);
  const [lead, ...topStories] = hero;
  const exclude = notIn(hero);

  // Stage 2 — everything else in parallel, each section excluding what's already on screen.
  const [latest, trending, protocol, weekly, tech, ecosystem, tags, upgradeTags, upgradeLatest] = await Promise.all([
    getPosts({ limit: 6, filter: exclude.slice(1) }),
    getPosts({ limit: 5, filter: `tag:hash-trending${exclude}` }),
    getPosts({ limit: 4, filter: `tag:[acd,acde,acdc,eip,upgrade]${exclude}` }),
    getPosts({ limit: 3, filter: "tag:weekly" }),
    getPosts({ limit: 5, filter: `tag:technology${exclude}` }),
    getPosts({ limit: 5, filter: `tag:projects${exclude}` }),
    getTags(),
    Promise.all(UPGRADES.map((u) => getTag(u.slug))),
    Promise.all(UPGRADES.map((u) => getPosts({ limit: 1, filter: `tag:${u.slug}` }))),
  ]);

  const tagBySlug = new Map<string, Tag>(upgradeTags.flatMap((t) => (t ? [[t.slug, t] as const] : [])));
  const topics = tags.filter((t) => !["latest", "news"].includes(t.slug)).slice(0, 28);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
          potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/search/?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      {/* ─────────────── Hero */}
      <section className="page-container pt-8 md:pt-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">{lead && <LeadStory post={lead} />}</div>
          <aside className="lg:col-span-5 lg:border-l lg:border-line lg:pl-10">
            <p className="mb-5 border-b border-ink pb-3 font-display text-xl font-semibold text-ink">Top stories</p>
            <div className="divide-y divide-line">
              {topStories.map((p) => (
                <StoryRow key={p.id} post={p} />
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* ─────────────── Latest + Trending */}
      <section className="page-container mt-16 md:mt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <SectionHeader eyebrow="Fresh off the wire" title="Latest" href="/tag/news/" />
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
              {latest.posts.map((p) => (
                <StoryCard key={p.id} post={p} />
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <SectionHeader title="Trending" eyebrow="Most read" />
              <ol className="divide-y divide-line">
                {trending.posts.map((p, i) => (
                  <li key={p.id} className="py-4 first:pt-0">
                    <StoryRow post={p} index={i + 1} />
                  </li>
                ))}
              </ol>
              <a
                href="https://eipsinsight.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 block rounded-xl border border-line bg-surface p-5 transition-colors hover:border-accent-text"
              >
                <p className="kicker">EIPsInsight</p>
                <p className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink">Track every EIP, editor and upgrade in one place.</p>
                <p className="mt-3 text-sm font-semibold text-accent-text">Open the dashboard ↗</p>
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* ─────────────── Upgrade tracker */}
      <section className="mt-20 border-y border-line bg-surface py-14 md:mt-28 md:py-16">
        <div className="page-container">
          <SectionHeader eyebrow="Roadmap" title="Ethereum upgrades" href="/tag/upgrade/" linkLabel="All upgrades" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {UPGRADES.map((u, i) => {
              const tag = tagBySlug.get(u.slug);
              const newest = upgradeLatest[i]?.posts[0];
              return (
                <Link
                  key={u.slug}
                  href={`/tag/${u.slug}/`}
                  className="group flex flex-col rounded-xl border border-line bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-accent-text hover:shadow-lg"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-2xl font-semibold text-ink group-hover:text-accent-text">{u.name}</span>
                    {tag?.count && <span className="text-xs font-semibold text-muted">{compactNumber(tag.count.posts)} stories</span>}
                  </div>
                  {newest && (
                    <>
                      <p className="mt-5 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-muted">Latest</p>
                      <p className="clamp-3 mt-1 text-[0.95rem] leading-snug text-ink-2">{newest.title}</p>
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────────── Protocol & governance */}
      <section className="page-container mt-20 md:mt-28">
        <SectionHeader eyebrow="Core development" title="Protocol & governance" href="/tag/acd/" linkLabel="All Core Devs" />
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {protocol.posts.map((p) => (
            <StoryCard key={p.id} post={p} excerpt={false} />
          ))}
        </div>
      </section>

      {/* ─────────────── Weekly band */}
      {weekly.posts.length > 0 && (
        <section className="mt-20 bg-band py-14 md:mt-28 md:py-16">
          <div className="page-container">
            <SectionHeader tone="band" eyebrow="Every week" title="EtherWorld Weekly" href="/tag/weekly/" linkLabel="All editions" />
            <div className="grid gap-5 md:grid-cols-3">
              {weekly.posts.map((p) => (
                <WeeklyCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─────────────── Technology / Ecosystem */}
      <section className="page-container mt-20 md:mt-28">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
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

      {/* ─────────────── Topics */}
      <section className="page-container mt-20 md:mt-28">
        <SectionHeader title="Browse by topic" />
        <ul className="flex flex-wrap gap-2.5">
          {topics.map((t) => (
            <li key={t.id}>
              <Link
                href={`/tag/${t.slug}/`}
                className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink-2 transition-colors hover:border-accent hover:bg-accent hover:text-on-accent"
              >
                {t.name}
                <span className="text-xs font-medium opacity-60">{t.count?.posts}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
