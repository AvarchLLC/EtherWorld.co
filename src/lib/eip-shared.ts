/**
 * EIP/ERC types and pure helpers — safe to import from Client Components (no network calls, no `server-only`).
 * The fetch-based lookups (`getEipMeta`, `scanEipMentions`, …) live in `./eip.ts` and stay server-only.
 */

export type EipKind = "eip" | "erc";

export type EipRef = { kind: EipKind; number: number };

export type EipMeta = EipRef & {
  title: string;
  description: string | null;
  status: string;
  type: string | null;
  category: string | null;
  created: string | null;
  requires: number[];
};

export const eipKey = (ref: EipRef) => `${ref.kind}-${ref.number}`;

export function eipInsightUrl({ kind, number }: EipRef): string {
  return `https://eipsinsight.com/${kind === "erc" ? "ercs" : "eips"}/${number}`;
}

export const eipLabel = ({ kind, number }: EipRef) => `${kind.toUpperCase()}-${number}`;

// Status → hue. Chips mix the hue with the ink colour so they stay legible in both themes.
const STATUS_HUE: Record<string, string> = {
  final: "#1f8a4c",
  living: "#7c4dbd",
  "last call": "#b7791f",
  review: "#b7791f",
  draft: "#3d6fd6",
  stagnant: "#7a6d70",
  withdrawn: "#7a6d70",
};

export const statusHue = (status: string): string => STATUS_HUE[status.toLowerCase()] ?? "#7a6d70";

/**
 * Parse a search-style query as an EIP/ERC reference: "7702", "eip 7702", "eip-7702", "EIP7702", "erc-4337".
 * Defaults to "eip" when no prefix is given — that's what people mean by a bare number.
 */
export function parseEipQuery(query: string): EipRef | null {
  const m = /^(eip|erc)?[\s-]*?(\d{1,5})$/i.exec(query.trim());
  if (!m) return null;
  const number = Number.parseInt(m[2], 10);
  if (number === 0) return null;
  return { kind: m[1]?.toLowerCase() === "erc" ? "erc" : "eip", number };
}
