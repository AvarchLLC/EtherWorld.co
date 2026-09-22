import "server-only";

/**
 * Ethereum-native layer: resolve EIP/ERC metadata from the canonical GitHub repositories
 * (ethereum/EIPs, ethereum/ERCs) and deep-link into EIPsInsight.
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

const REPOS: Record<EipKind, { repo: string; dir: string; file: string }> = {
  eip: { repo: "ethereum/EIPs", dir: "EIPS", file: "eip" },
  erc: { repo: "ethereum/ERCs", dir: "ERCS", file: "erc" },
};

export const eipKey = (ref: EipRef) => `${ref.kind}-${ref.number}`;

export function eipInsightUrl({ kind, number }: EipRef): string {
  return `https://eipsinsight.com/${kind === "erc" ? "ercs" : "eips"}/${number}`;
}

export const eipLabel = ({ kind, number }: EipRef) => `${kind.toUpperCase()}-${number}`;

async function fetchFrontMatter(kind: EipKind, number: number): Promise<Record<string, string> | null> {
  const { repo, dir, file } = REPOS[kind];
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/master/${dir}/${file}-${number}.md`, {
    next: { revalidate: 6 * 60 * 60, tags: ["eip-meta"] },
  });
  if (!res.ok) return null;

  const text = await res.text();
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;

  const fields: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) fields[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
  }
  return fields;
}

export async function getEipMeta(ref: EipRef): Promise<EipMeta | null> {
  try {
    // Articles say "EIP-4337" for what is now ERC-4337 (and vice versa), so try the other repo too.
    const other: EipKind = ref.kind === "eip" ? "erc" : "eip";
    let kind = ref.kind;
    let fm = await fetchFrontMatter(kind, ref.number);
    if (!fm) {
      kind = other;
      fm = await fetchFrontMatter(kind, ref.number);
    }
    if (!fm?.title) return null;

    return {
      kind,
      number: ref.number,
      title: fm.title,
      description: fm.description ?? null,
      status: fm.status ?? "Unknown",
      type: fm.type ?? null,
      category: fm.category ?? null,
      created: fm.created ?? null,
      requires: (fm.requires ?? "")
        .split(",")
        .map((n) => Number.parseInt(n.trim(), 10))
        .filter((n) => Number.isFinite(n)),
    };
  } catch {
    return null; // GitHub hiccups must never break an article
  }
}

export async function getEipMetas(refs: EipRef[]): Promise<EipMeta[]> {
  const metas = await Promise.all(refs.map(getEipMeta));
  return metas.filter((m): m is EipMeta => m !== null);
}

const EIP_MENTION_RE = /\b(EIP|ERC)[-‑–\s]?(\d{1,5})\b/g;

/** Every distinct EIP/ERC number mentioned anywhere in `html` (order of first mention). Used to build an
 * upgrade's "EIPs in EtherWorld's coverage" list from the articles tagged with that upgrade. */
export function scanEipMentions(html: string): EipRef[] {
  const out: EipRef[] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(EIP_MENTION_RE)) {
    const ref: EipRef = { kind: m[1] === "ERC" ? "erc" : "eip", number: Number.parseInt(m[2], 10) };
    if (ref.number === 0) continue;
    const key = eipKey(ref);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(ref);
    }
  }
  return out;
}
