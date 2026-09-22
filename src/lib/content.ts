import { GHOST_URL } from "./site";
import type { EipRef } from "./eip";

export type Heading = { id: string; text: string; level: 2 | 3 };

export type ProcessedContent = {
  html: string;
  headings: Heading[];
  eips: EipRef[];
};

const OWN_HOSTS = new Set(
  ["etherworld.co", "www.etherworld.co", new URL(GHOST_URL).hostname].map((h) => h.replace(/^www\./, "")),
);

const isOwnHost = (host: string) => OWN_HOSTS.has(host.replace(/^www\./, ""));

// Text inside these elements is never auto-linked.
const NO_LINK_TAGS = new Set(["a", "code", "pre", "script", "style", "button", "h1", "h2", "h3", "h4", "h5", "h6", "figcaption"]);
// Text inside these elements is never scanned for EIP references.
const NO_SCAN_TAGS = new Set(["code", "pre", "script", "style"]);

const EIP_RE = /\b(EIP|ERC)[-‑–\s]?(\d{1,5})\b/g;

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();

/** Rewrite one opening <a ...> tag: own-site links become relative, external links open in a new tab. */
function rewriteAnchor(tag: string): string {
  const m = /\shref="([^"]*)"/i.exec(tag);
  if (!m) return tag;
  const href = m[1];

  if (/^https?:\/\//i.test(href)) {
    let url: URL;
    try {
      url = new URL(href);
    } catch {
      return tag;
    }
    if (isOwnHost(url.hostname)) {
      // Assets (images, files) stay on the CMS host; everything else is a page on this site.
      if (url.pathname.startsWith("/content/")) return tag;
      return tag.replace(m[0], ` href="${url.pathname}${url.search}${url.hash}"`);
    }
    if (!/\starget=/i.test(tag)) return tag.replace(/^<a/i, '<a target="_blank" rel="noopener noreferrer"');
  }
  return tag;
}

/**
 * Post-process Ghost's rendered HTML:
 *  - own-site links → relative, external links → new tab
 *  - first mention of each EIP/ERC in running text → link to EIPsInsight
 *  - collect h2/h3 headings for a table of contents
 *  - collect EIP references for the "referenced EIPs" panel
 */
export type ProcessOptions = {
  /**
   * Weekly editions open with a manually-written "Direct Links" jump-list (an h2/h3 + the <ul> right after it).
   * It duplicates the sidebar section nav we render for Weekly posts, so it can be stripped there.
   */
  stripHeadingId?: string;
};

export function processArticleHtml(rawHtml: string, options: ProcessOptions = {}): ProcessedContent {
  // Editors sometimes force-justify the whole body; in a narrow reading column that creates ugly rivers.
  let html = rawHtml.replace(/\sstyle="\s*text-align:\s*justify;?\s*"/gi, "");

  if (options.stripHeadingId) {
    const re = new RegExp(
      `<h[23][^>]*\\sid="${options.stripHeadingId}"[^>]*>[\\s\\S]*?</h[23]>\\s*(?:<(ul|ol)[^>]*>[\\s\\S]*?</\\1>)?`,
      "i",
    );
    html = html.replace(re, "");
  }
  const headings: Heading[] = [];
  const eips: EipRef[] = [];
  const collected = new Set<string>();
  const linked = new Set<string>();

  const stack: string[] = [];
  const blocked = (set: Set<string>) => stack.some((t) => set.has(t));

  const out = html.replace(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, (token) => {
    if (token.startsWith("<!--")) return token;

    if (token.startsWith("<")) {
      const closing = /^<\//.test(token);
      const name = /^<\/?([a-zA-Z][a-zA-Z0-9-]*)/.exec(token)?.[1]?.toLowerCase();
      if (!name) return token;

      if (closing) {
        const i = stack.lastIndexOf(name);
        if (i >= 0) stack.length = i;
        return token;
      }
      if (!VOID_TAGS.has(name) && !token.endsWith("/>")) stack.push(name);
      return name === "a" ? rewriteAnchor(token) : token;
    }

    // Text node
    if (blocked(NO_SCAN_TAGS) || !/E(IP|RC)/.test(token)) return token;
    const canLink = !blocked(NO_LINK_TAGS);

    return token.replace(EIP_RE, (match, kindRaw: string, numRaw: string) => {
      const ref: EipRef = { kind: kindRaw === "ERC" ? "erc" : "eip", number: Number.parseInt(numRaw, 10) };
      if (ref.number === 0) return match;
      const key = `${ref.kind}-${ref.number}`;
      if (!collected.has(key)) {
        collected.add(key);
        eips.push(ref);
      }
      // Only the first mention that sits in plain running text gets a link.
      if (canLink && !linked.has(key)) {
        linked.add(key);
        const path = ref.kind === "erc" ? "ercs" : "eips";
        return `<a class="eip-ref" href="https://eipsinsight.com/${path}/${ref.number}" target="_blank" rel="noopener noreferrer">${match}</a>`;
      }
      return match;
    });
  });

  const headingRe = /<h([23])\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi;
  for (const h of out.matchAll(headingRe)) {
    const text = stripTags(h[3]);
    if (text) headings.push({ id: h[2], text, level: h[1] === "2" ? 2 : 3 });
  }

  return { html: out, headings, eips };
}
