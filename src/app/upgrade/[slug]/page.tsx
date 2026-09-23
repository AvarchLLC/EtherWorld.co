import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoverageTimeline } from "@/components/CoverageTimeline";
import { EipPanel } from "@/components/EipCards";
import { getEipMetas, scanEipMentions } from "@/lib/eip";
import { compactNumber, formatDate } from "@/lib/format";
import { getPosts, getTag } from "@/lib/ghost";
import { absoluteUrl } from "@/lib/site";
import { eipsInsightUpgradeUrl, isUpgradeSlug, UPGRADES } from "@/lib/upgrades";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

// Only these upgrades get a dedicated landing page; any other slug 404s rather than rendering statically.
export const dynamicParams = false;
export function generateStaticParams() {
  return UPGRADES.map((u) => ({ slug: u.slug }));
}

// How many of the newest stories to pull full HTML for, to scan for EIP/ERC mentions. Keeps the page fast
// on upgrades with 50+ stories (e.g. Fusaka) while still surfacing the standards actually being discussed.
const SCAN_LIMIT = 16;
const MAX_EIPS = 12;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isUpgradeSlug(slug)) return { title: "Not found" };
  const tag = await getTag(slug);
  if (!tag) return { title: "Not found" };
  // Ghost's tag.name is missing diacritics for at least one upgrade ("Hegota"); the canonical, correctly-spelled
  // name lives in the UPGRADES config (also what the homepage's upgrade cards use).
  const name = UPGRADES.find((u) => u.slug === slug)!.name;

  const description = tag.meta_description ?? tag.description ?? `Ethereum's ${name} upgrade — EtherWorld's coverage and the EIPs in scope, tracked live.`;
  return {
    title: `${name} — Ethereum Upgrade Tracker`,
    description,
    alternates: { canonical: `/upgrade/${slug}/` },
    // Explicit fallback: an `openGraph` block with no `images` key at all still suppresses inheriting the
    // site-wide opengraph-image.tsx default, since this segment now owns its own `openGraph` object.
    openGraph: {
      title: `${name} — Ethereum Upgrade Tracker`,
      description,
      url: absoluteUrl(`/upgrade/${slug}/`),
      images: [absoluteUrl("/opengraph-image")],
    },
  };
}

export default async function UpgradePage({ params }: Props) {
  const { slug } = await params;
  if (!isUpgradeSlug(slug)) notFound();

  const tag = await getTag(slug);
  if (!tag) notFound();
  const name = UPGRADES.find((u) => u.slug === slug)!.name;

  const { posts } = await getPosts({ limit: SCAN_LIMIT, filter: `tag:${slug}`, order: "published_at desc", withHtml: true });
  if (posts.length === 0) notFound();

  const eipRefs = posts.flatMap((p) => scanEipMentions(p.html ?? "")).slice(0, MAX_EIPS);
  // De-dupe by kind+number (a ref can repeat across multiple posts).
  const uniqueRefs = [...new Map(eipRefs.map((r) => [`${r.kind}-${r.number}`, r])).values()];
  const eipMetas = await getEipMetas(uniqueRefs);

  const finalCount = eipMetas.filter((e) => e.status.toLowerCase() === "final").length;
  const totalStories = tag.count?.posts ?? posts.length;
  const lastCovered = posts[0]?.published_at;

  const stats = [
    { label: "Stories", value: compactNumber(totalStories) },
    { label: "EIPs tracked", value: String(eipMetas.length) },
    { label: "Final", value: String(finalCount) },
    { label: "Last covered", value: lastCovered ? formatDate(lastCovered) : "—" },
  ];

  return (
    <div className="glow-top page-container py-14 md:py-20">
      <header className="max-w-3xl">
        <p className="kicker-pill">
          <span aria-hidden className="size-1.5 rounded-full bg-hi" />
          Ethereum Upgrade
        </p>
        <h1 className="mt-5 font-display text-5xl font-semibold leading-none tracking-[-0.035em] text-ink md:text-7xl">{name}</h1>
        {tag.description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-2">{tag.description}</p>}

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-paper px-5 py-4">
              <dt className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-muted">{s.label}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a href={eipsInsightUpgradeUrl(slug)} target="_blank" rel="noopener noreferrer" className="btn btn-gold px-6 py-3">
            View on EIPsInsight
            <span aria-hidden>↗</span>
          </a>
          <Link href={`/tag/${slug}/`} className="btn btn-ghost px-6 py-3">
            All {compactNumber(totalStories)} stories
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted">Coverage stats are EtherWorld’s own archive. For devnet schedule and live network status, see EIPsInsight.</p>
      </header>

      <EipPanel
        eips={eipMetas}
        id="upgrade-eips"
        heading={`EIPs in ${name}`}
        caption={`Live from ethereum/EIPs · scanned from EtherWorld's ${posts.length} most recent ${name} stories`}
        className="mt-16 max-w-none md:mt-20"
      />

      <section aria-labelledby="upgrade-timeline" className="mt-16 max-w-3xl md:mt-20">
        <div className="mb-8">
          <p className="flex items-center gap-2.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-accent-text">
            <span aria-hidden className="h-px w-6 bg-hi" />
            As it happened
          </p>
          <h2 id="upgrade-timeline" className="mt-2 font-display text-[2rem] font-semibold leading-none tracking-[-0.025em] text-ink md:text-[2.4rem]">
            Coverage timeline
          </h2>
          <div className="rule-gold mt-5" />
        </div>
        <CoverageTimeline posts={posts} />
        {totalStories > posts.length && (
          <Link href={`/tag/${slug}/`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline">
            View all {compactNumber(totalStories)} {name} stories →
          </Link>
        )}
      </section>
    </div>
  );
}
