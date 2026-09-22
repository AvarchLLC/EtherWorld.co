/** Ethereum upgrades with a dedicated landing page (current & upcoming — not the full historical list of tags). */
export type Upgrade = { slug: string; name: string };

export const UPGRADES: Upgrade[] = [
  { slug: "hegota", name: "Hegotá" },
  { slug: "glamsterdam", name: "Glamsterdam" },
  { slug: "fusaka", name: "Fusaka" },
  { slug: "pectra", name: "Pectra" },
];

export const isUpgradeSlug = (slug: string): boolean => UPGRADES.some((u) => u.slug === slug);

export const eipsInsightUpgradeUrl = (slug: string): string => `https://eipsinsight.com/upgrade/${slug}`;
