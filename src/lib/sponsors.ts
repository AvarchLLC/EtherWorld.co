/**
 * Article-sidebar promo slots. This is the one place to edit ads: add, remove or reorder entries.
 *
 *  kind "sponsor" → a paid placement, labelled "Sponsored" and linked rel="sponsored"
 *  kind "house"   → EtherWorld's own promos (partnerships, internships, EIPsInsight), labelled "EtherWorld"
 *
 * Carried over from the Ghost theme's sidebar rotator.
 */
export type Sponsor = {
  id: string;
  kind: "sponsor" | "house";
  /** Wordmark shown when there is no logo. */
  name: string;
  /** White-on-transparent logo (inverted automatically on the light theme). */
  logo?: string;
  text: string;
  href: string;
  cta: string;
};

export const SPONSORS: Sponsor[] = [
  {
    id: "ethshala",
    kind: "sponsor",
    name: "ETHShala",
    logo: "https://www.ethshala.com/brand/ethshala_logo_white.svg",
    text: "Understand Ethereum. Shape the Future — learn EIPs with ETHShala.",
    href: "https://www.ethshala.com/",
    cta: "Start learning",
  },
  {
    id: "eipsinsight",
    kind: "house",
    name: "EIPsInsight",
    text: "Track Ethereum upgrades, EIPs & governance — all in one place.",
    href: "https://eipsinsight.com/",
    cta: "Open dashboard",
  },
  {
    id: "partnerships",
    kind: "house",
    name: "Partner with EtherWorld",
    text: "Inviting Web3 projects to partner with EtherWorld and increase visibility across the Ethereum ecosystem.",
    href: "mailto:contact@etherworld.co?subject=Promotional%20Partnership%20Inquiry",
    cta: "Get in touch",
  },
  {
    id: "internship",
    kind: "house",
    name: "EtherWorld Internships",
    text: "Gain hands-on Web3 experience with our internship program.",
    href: "mailto:contact@etherworld.co?subject=Internship%20Application",
    cta: "Apply now",
  },
];

/** Stable, dependency-free string hash → which ad a given article starts on (same on server and client). */
export function startIndexFor(seed: string, count: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h) % Math.max(count, 1);
}
