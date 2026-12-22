/** Public origin of this Next.js site (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Origin of the Ghost install that acts as the CMS (no trailing slash). */
export const GHOST_URL = (process.env.GHOST_URL ?? "https://etherworld.co").replace(/\/$/, "");

/**
 * Optional loopback origin for server-to-server Ghost API calls (e.g. `http://127.0.0.1:2369`),
 * avoiding public DNS/TLS hairpinning when Next.js and Ghost share a host.
 */
export const GHOST_INTERNAL_URL = (process.env.GHOST_INTERNAL_URL ?? GHOST_URL).replace(/\/$/, "");

/** Headers so Ghost on loopback still sees the public Host/proto when building URLs. */
export function ghostInternalHeaders(extra?: Record<string, string>): Record<string, string> | undefined {
  if (GHOST_INTERNAL_URL === GHOST_URL) return extra;
  return {
    Host: new URL(GHOST_URL).host,
    "X-Forwarded-Proto": "https",
    ...extra,
  };
}

export const SITE_NAME = "EtherWorld";
export const SITE_TAGLINE = "Ethereum news, protocol development & research";
export const SITE_DESCRIPTION =
  "Independent Ethereum media since 2017: news, All Core Devs coverage, EIP explainers, upgrade tracking and ecosystem stories.";

export const SOCIAL = {
  twitter: "https://twitter.com/ether_world",
  youtube: "https://www.youtube.com/@etherworldco",
  linkedin: "https://www.linkedin.com/company/etherworld",
  facebook: "https://www.facebook.com/etherworld2017",
} as const;

export const POSTS_PER_PAGE = 12;

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
