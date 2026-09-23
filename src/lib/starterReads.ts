/**
 * "Start here" shelf: a short, deliberately-picked reading path for someone new to Ethereum, not an
 * algorithmic "latest" or "trending" list. Verified against the live site — real, published posts, in a
 * newcomer → current-upgrade order. Missing/unpublished slugs are skipped, not replaced with something
 * else, so this stays exactly this reading path or nothing (see getStarterReads in ghost.ts).
 */
export const STARTER_READ_SLUGS = [
  "what-is-ethereum-the-ultimate-beginners-guide",
  "what-is-an-ethereum-account",
  "what-is-an-ethereum-transaction",
  "all-you-need-to-know-about-ethereum-hegota-upgrade",
] as const;
