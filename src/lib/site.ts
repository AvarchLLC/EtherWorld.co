/** Public origin of this Next.js site (no trailing slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Origin of the Ghost install that acts as the CMS (no trailing slash). */
export const GHOST_URL = (process.env.GHOST_URL ?? "https://etherworld.co").replace(/\/$/, "");

export const SITE_NAME = "EtherWorld";
export const SITE_TAGLINE = "Ethereum news, protocol development & research";
export const SITE_DESCRIPTION =
  "Independent Ethereum media since 2017 — news, All Core Devs coverage, EIP explainers, upgrade tracking and ecosystem stories.";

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

/**
 * Ghost Portal (sign-in / account) and comments only work same-origin with Ghost's /members/ API, which is
 * how production is deployed (nginx routes those paths to Ghost). Locally that API isn't reachable, so skip them.
 */
export const MEMBERS_UI = process.env.NODE_ENV === "production";

// Versions of Ghost's own front-end bundles (served from jsDelivr). Keep in step with the Ghost install.
export const PORTAL_SRC = "https://cdn.jsdelivr.net/ghost/portal@~2.68/umd/portal.min.js";
export const COMMENTS_SRC = "https://cdn.jsdelivr.net/ghost/comments-ui@~1.6/umd/comments-ui.min.js";
