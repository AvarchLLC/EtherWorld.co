import { NextResponse, type NextRequest } from "next/server";
import { getEipMeta } from "@/lib/eip";
import { parseEipQuery } from "@/lib/eip-shared";
import { getPosts, kickerTag, searchPosts } from "@/lib/ghost";

export type SearchHit = { id: string; slug: string; title: string; published_at: string; tag?: string };
export type SearchResponse = { hits: SearchHit[]; eip?: Awaited<ReturnType<typeof getEipMeta>>; suggestions?: boolean };

const toHit = (p: Awaited<ReturnType<typeof getPosts>>["posts"][number]): SearchHit => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  published_at: p.published_at,
  tag: kickerTag(p)?.name,
});

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 100) ?? "";

  // No query yet (dialog just opened): surface what's trending instead of an empty box.
  if (q.length < 2) {
    try {
      const { posts } = await getPosts({ limit: 6, filter: "tag:hash-trending" });
      return NextResponse.json<SearchResponse>(
        { hits: posts.map(toHit), suggestions: true },
        { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } },
      );
    } catch {
      return NextResponse.json<SearchResponse>({ hits: [], suggestions: true });
    }
  }

  try {
    const eipRef = parseEipQuery(q);
    const [posts, eip] = await Promise.all([
      searchPosts(q, 8),
      // A bare number ("7702") is almost always meant as an EIP lookup, not a title search.
      eipRef ? getEipMeta(eipRef) : Promise.resolve(null),
    ]);

    return NextResponse.json<SearchResponse>(
      { hits: posts.map(toHit), eip },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch {
    return NextResponse.json<SearchResponse>({ hits: [], error: "Search unavailable" } as SearchResponse, { status: 502 });
  }
}
