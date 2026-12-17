import Link from "next/link";
import { getEthPrice } from "@/lib/ethPrice";
import { formatUsd, relativeTime } from "@/lib/format";
import { getPosts } from "@/lib/ghost";
import { UPGRADES } from "@/lib/upgrades";

type Stat = { label: string; value: React.ReactNode; href?: string };

/**
 * "Today on Ethereum" — a slim, factual strip under the hero. Every figure here is either fetched live
 * (ETH price, from CoinGecko) or computed from EtherWorld's own published archive (which upgrade has the
 * most recent coverage, how long ago ACD was last covered). Nothing here is a guess at a live network
 * status or a meeting schedule we don't actually have a source for.
 */
export async function TodayStrip() {
  const [price, acdRes, ...upgradeLatest] = await Promise.all([
    getEthPrice(),
    getPosts({ limit: 1, filter: "tag:acd" }),
    ...UPGRADES.map((u) => getPosts({ limit: 1, filter: `tag:${u.slug}` })),
  ]);

  const acdPost = acdRes.posts[0];

  // "In focus" = whichever tracked upgrade EtherWorld covered most recently.
  const focus = UPGRADES.map((u, i) => ({ upgrade: u, post: upgradeLatest[i]?.posts[0] }))
    .filter((x) => x.post)
    .sort((a, b) => +new Date(b.post!.published_at) - +new Date(a.post!.published_at))[0];

  const stats: Stat[] = [];
  if (price) {
    stats.push({
      label: "ETH",
      value: (
        <span className="inline-flex items-baseline gap-1.5">
          {formatUsd(price.usd)}
          <span className={price.changePct24h >= 0 ? "text-[#1f8a4c]" : "text-accent-text"}>
            {price.changePct24h >= 0 ? "▲" : "▼"} {Math.abs(price.changePct24h).toFixed(1)}%
          </span>
        </span>
      ),
    });
  }
  if (focus) {
    stats.push({ label: "In focus", value: focus.upgrade.name, href: `/upgrade/${focus.upgrade.slug}/` });
  }
  if (acdPost) {
    stats.push({ label: "Last ACD coverage", value: relativeTime(acdPost.published_at), href: `/${acdPost.slug}/` });
  }

  if (stats.length === 0) return null;

  return (
    <div className="border-y border-line bg-surface/60">
      <div className="page-container flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 py-3 text-[0.85rem] md:justify-between">
        <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-accent-text">
          Today on Ethereum
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {stats.map((s) => {
            const inner = (
              <span className="inline-flex items-baseline gap-1.5">
                <span className="font-medium text-muted">{s.label}</span>
                <span className="font-semibold text-ink">{s.value}</span>
              </span>
            );
            return s.href ? (
              <Link key={s.label} href={s.href} className="transition-colors hover:text-accent-text">
                {inner}
              </Link>
            ) : (
              <span key={s.label}>{inner}</span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
