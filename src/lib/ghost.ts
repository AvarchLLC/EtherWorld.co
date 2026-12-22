import "server-only";
import { GHOST_INTERNAL_URL, GHOST_URL, ghostInternalHeaders, POSTS_PER_PAGE } from "./site";
import type { Author, NavGroup, NavItem, Pagination, Post, Settings, Tag } from "./types";

const API_KEY = process.env.GHOST_CONTENT_API_KEY;

/** Cache tags — the Ghost webhook (/api/revalidate) invalidates these on publish/update. */
export const CACHE_TAGS = {
  posts: "ghost:posts",
  pages: "ghost:pages",
  tags: "ghost:tags",
  authors: "ghost:authors",
  settings: "ghost:settings",
} as const;

type Query = Record<string, string | number | undefined>;

/** A build makes dozens of Ghost calls; one dropped connection or 5xx shouldn't sink it. Retry briefly with backoff. */
async function fetchWithRetry(url: URL, init: RequestInit & { next?: NextFetchRequestConfig }, attempts = 3): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, init);
      if (res.status < 500 && res.status !== 429) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    if (i < attempts - 1) await new Promise((r) => setTimeout(r, 400 * 3 ** i));
  }
  throw lastError instanceof Error ? lastError : new Error("Ghost request failed");
}

type CacheOpts = { revalidate?: number; tag: string };

async function ghostFetch<T>(resource: string, query: Query, { revalidate = 300, tag }: CacheOpts): Promise<T | null> {
  if (!API_KEY) throw new Error("GHOST_CONTENT_API_KEY is not set");

  const url = new URL(`${GHOST_INTERNAL_URL}/ghost/api/content/${resource}/`);
  url.searchParams.set("key", API_KEY);
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  }

  const res = await fetchWithRetry(url, {
    headers: ghostInternalHeaders(),
    next: { revalidate, tags: [tag] },
  });
  // Slug lookups: Ghost answers 404 for unknown slugs and 422 for malformed ones (e.g. upper-case) — both mean "not found".
  if (res.status === 404 || (res.status === 422 && resource.includes("/slug/"))) return null;
  if (!res.ok) throw new Error(`Ghost ${resource} request failed: ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

/** Ghost silently caps `limit=all` at 100 rows, so bulk reads must walk the pages themselves. */
async function ghostFetchAll<T>(resource: string, key: string, query: Query, opts: CacheOpts): Promise<T[]> {
  type Page = Record<string, T[]> & { meta: { pagination: Pagination } };
  const first = await ghostFetch<Page>(resource, { ...query, limit: 100, page: 1 }, opts);
  if (!first) return [];

  const out = [...(first[key] ?? [])];
  const remaining = Array.from({ length: Math.max(0, first.meta.pagination.pages - 1) }, (_, i) => i + 2);
  for (let i = 0; i < remaining.length; i += 5) {
    const batch = await Promise.all(remaining.slice(i, i + 5).map((page) => ghostFetch<Page>(resource, { ...query, limit: 100, page }, opts)));
    for (const res of batch) out.push(...(res?.[key] ?? []));
  }
  return out;
}

/* ------------------------------------------------------------------ posts */

// Lists don't need the (large) HTML body.
const LIST_FIELDS =
  "id,uuid,slug,title,excerpt,custom_excerpt,feature_image,feature_image_alt,featured,published_at,updated_at,reading_time,url,visibility";

export type PostsQuery = {
  limit?: number;
  page?: number;
  filter?: string;
  order?: string;
  /** Include the full HTML body (only for single-post views). */
  withHtml?: boolean;
  revalidate?: number;
};

export async function getPosts({
  limit = 12,
  page = 1,
  filter,
  order = "published_at desc",
  withHtml = false,
  revalidate,
}: PostsQuery = {}): Promise<{ posts: Post[]; pagination: Pagination }> {
  const data = await ghostFetch<{ posts: Post[]; meta: { pagination: Pagination } }>(
    "posts",
    { limit, page, filter, order, include: "tags,authors", fields: withHtml ? undefined : LIST_FIELDS },
    { tag: CACHE_TAGS.posts, revalidate },
  );
  return { posts: data?.posts ?? [], pagination: data?.meta.pagination ?? emptyPagination() };
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const data = await ghostFetch<{ posts: Post[] }>(
    `posts/slug/${encodeURIComponent(slug)}`,
    { include: "tags,authors" },
    { tag: CACHE_TAGS.posts },
  );
  return data?.posts[0] ?? null;
}

export async function getPageBySlug(slug: string): Promise<Post | null> {
  const data = await ghostFetch<{ pages: Post[] }>(
    `pages/slug/${encodeURIComponent(slug)}`,
    { include: "tags,authors" },
    { tag: CACHE_TAGS.pages },
  );
  return data?.pages[0] ?? null;
}

/** Slugs (+ last-modified) for every published post/page — used by the sitemap. */
export async function getAllSlugs(resource: "posts" | "pages"): Promise<{ slug: string; updated_at: string }[]> {
  return ghostFetchAll(resource, resource, { fields: "slug,updated_at" }, {
    tag: resource === "posts" ? CACHE_TAGS.posts : CACHE_TAGS.pages,
    revalidate: 3600,
  });
}

/** Strip characters that would break out of an NQL string literal. */
function nqlString(input: string): string {
  return input.replace(/['\\]/g, " ").replace(/\s+/g, " ").trim();
}

export async function searchPosts(query: string, limit = 12): Promise<Post[]> {
  const q = nqlString(query);
  if (q.length < 2) return [];
  const fetchLimit = Math.min(Math.max(limit * 3, 24), 50);
  const { posts } = await getPosts({
    limit: fetchLimit,
    filter: `title:~'${q}',custom_excerpt:~'${q}'`,
    revalidate: 120,
  });
  const qLower = q.toLowerCase();
  return [...posts]
    .sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(qLower) ? 1 : 0;
      const bTitle = b.title.toLowerCase().includes(qLower) ? 1 : 0;
      return bTitle - aTitle;
    })
    .slice(0, limit);
}

/** Posts sharing the most specific topic tag with `post` (falls back to the latest posts). */
export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const slug = kickerTag(post)?.slug;
  const exclude = `id:-${post.id}`;
  if (slug) {
    const { posts } = await getPosts({ limit, filter: `tag:${slug}+${exclude}` });
    if (posts.length >= limit) return posts;
    const { posts: more } = await getPosts({ limit, filter: exclude });
    return [...posts, ...more.filter((m) => !posts.some((p) => p.id === m.id))].slice(0, limit);
  }
  return (await getPosts({ limit, filter: exclude })).posts;
}

/* ------------------------------------------------------------- tags/authors */

const TAG_DISPLAY_OVERRIDES: Record<string, string> = {
  hegota: "Hegotá",
  bulletin: "Bulletin",
  coinbase: "Coinbase",
  "ethereum-2": "Ethereum 2.0",
  ethereum20: "Ethereum 2.0",
};

function normalizeTag(tag: Tag): Tag {
  const override = TAG_DISPLAY_OVERRIDES[tag.slug];
  if (override) return { ...tag, name: override };
  if (tag.name === "Ethereum2.0") return { ...tag, name: "Ethereum 2.0" };
  return tag;
}

/** The 100 most-used public tags (Ghost's page-size cap) — plenty for navigation and topic chips. */
export async function getTags(): Promise<Tag[]> {
  const data = await ghostFetch<{ tags: Tag[] }>(
    "tags",
    { limit: 100, include: "count.posts", order: "count.posts desc" },
    { tag: CACHE_TAGS.tags, revalidate: 1800 },
  );
  return (data?.tags ?? []).filter((t) => t.visibility === "public" && (t.count?.posts ?? 0) > 0).map(normalizeTag);
}

/** Every public tag that has at least one post — used by the sitemap. */
export async function getAllTags(): Promise<Pick<Tag, "slug" | "visibility" | "count">[]> {
  const tags = await ghostFetchAll<Pick<Tag, "slug" | "visibility" | "count">>(
    "tags",
    "tags",
    { fields: "slug,visibility", include: "count.posts" },
    { tag: CACHE_TAGS.tags, revalidate: 3600 },
  );
  return tags.filter((t) => t.visibility === "public" && (t.count?.posts ?? 0) > 0);
}

export async function getTag(slug: string): Promise<Tag | null> {
  const data = await ghostFetch<{ tags: Tag[] }>(
    `tags/slug/${encodeURIComponent(slug)}`,
    { include: "count.posts" },
    { tag: CACHE_TAGS.tags, revalidate: 1800 },
  );
  const tag = data?.tags[0];
  return tag && tag.visibility === "public" ? normalizeTag(tag) : null;
}

export async function getAuthor(slug: string): Promise<Author | null> {
  const data = await ghostFetch<{ authors: Author[] }>(
    `authors/slug/${encodeURIComponent(slug)}`,
    { include: "count.posts" },
    { tag: CACHE_TAGS.authors, revalidate: 1800 },
  );
  return data?.authors[0] ?? null;
}

export async function getAllAuthors(): Promise<{ slug: string }[]> {
  return ghostFetchAll("authors", "authors", { fields: "slug" }, { tag: CACHE_TAGS.authors, revalidate: 3600 });
}

/* ---------------------------------------------------------------- settings */

export async function getSettings(): Promise<Settings> {
  const data = await ghostFetch<{ settings: Settings }>("settings", {}, { tag: CACHE_TAGS.settings, revalidate: 1800 });
  if (!data) throw new Error("Ghost settings unavailable");
  return data.settings;
}

/**
 * Ghost stores dropdown menus flat: a parent with url "#" followed by children whose label starts with "- ".
 * Footer columns use the same convention with a "[f] " marker on the children.
 */
export function groupNavigation(items: NavItem[]): NavGroup[] {
  const groups: NavGroup[] = [];
  const clean = (label: string) => label.replace(/^\s*(\[f\]|-)\s*/i, "").trim();

  for (const item of items) {
    const isChild = /^\s*(\[f\]|-)\s/i.test(item.label);
    if (isChild && groups.length > 0 && groups[groups.length - 1].url === null) {
      groups[groups.length - 1].children.push({ label: clean(item.label), url: localizeUrl(item.url) });
    } else if (item.url.trim() === "#") {
      groups.push({ label: clean(item.label), url: null, children: [] });
    } else {
      groups.push({ label: clean(item.label), url: localizeUrl(item.url), children: [] });
    }
  }
  return groups;
}

/** Make Ghost navigation URLs relative to this site and lower-case tag/author slugs (Ghost 301s them anyway). */
export function localizeUrl(url: string): string {
  const u = url.trim();
  if (/^(mailto:|tel:|#)/i.test(u)) return u;
  try {
    const parsed = new URL(u, GHOST_URL);
    const isOwn = parsed.hostname.replace(/^www\./, "") === new URL(GHOST_URL).hostname.replace(/^www\./, "");
    if (!isOwn) return u;
    const path = parsed.pathname.replace(/^\/(tag|author)\/([^/]+)/i, (_, kind, slug) => `/${kind.toLowerCase()}/${slug.toLowerCase()}`);
    return `${path}${parsed.search}${parsed.hash}` || "/";
  } catch {
    return u;
  }
}

/**
 * The fixed "Start here" reading path (see starterReads.ts), in that exact order. Ghost's `slug:[...]`
 * filter returns them in its own order, so they're re-sorted to match; a slug that's been unpublished or
 * renamed is silently dropped rather than swapped for something else.
 */
export async function getStarterReads(slugs: readonly string[]): Promise<Post[]> {
  const { posts } = await getPosts({ limit: slugs.length, filter: `slug:[${slugs.join(",")}]` });
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is Post => !!p);
}

/* --------------------------------------------------------------- tag helpers */

/** Tags too broad to make a useful kicker label. */
const GENERIC_TAGS = new Set([
  "news",
  "ethereum",
  "technology",
  "blockchain",
  "cryptocurrency",
  "cryptonews",
  "latest",
  "projects",
  "bulletin",
  "acd",
]);

export function publicTags(post: Pick<Post, "tags">): Tag[] {
  return (post.tags ?? []).filter((t) => t.visibility === "public");
}

/** The most specific public tag — used as the small red kicker above headlines. */
export function kickerTag(post: Pick<Post, "tags">): Tag | undefined {
  const tags = publicTags(post);
  return tags.find((t) => !GENERIC_TAGS.has(t.slug)) ?? tags.find((t) => t.slug === "acd") ?? tags[0];
}

function emptyPagination(): Pagination {
  return { page: 1, limit: 0, pages: 1, total: 0, next: null, prev: null };
}
