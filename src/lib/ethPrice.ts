import "server-only";

export type EthPrice = { usd: number; changePct24h: number };

/**
 * Live ETH/USD price from CoinGecko's public API (no key required). Cached for 60s server-side — that's
 * plenty fresh for a homepage ticker and keeps this well inside CoinGecko's free-tier rate limit.
 * Returns null on any failure so a slow/rate-limited/unreachable API can never break the homepage.
 */
export async function getEthPrice(): Promise<EthPrice | null> {
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true", {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ethereum?: { usd?: number; usd_24h_change?: number } };
    const usd = data.ethereum?.usd;
    const changePct24h = data.ethereum?.usd_24h_change;
    if (typeof usd !== "number" || typeof changePct24h !== "number") return null;
    return { usd, changePct24h };
  } catch {
    return null;
  }
}
