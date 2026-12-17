import { NextResponse, type NextRequest } from "next/server";
import { getPosts, getTags, kickerTag } from "@/lib/ghost";
import { formatDate, readingLabel, shortAuthorName } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rawTopics = request.nextUrl.searchParams.get("topics") ?? "";
  const slugs = rawTopics
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[a-z0-9-]+$/.test(s))
    .slice(0, 20);

  try {
    const [allTags, postsRes] = await Promise.all([
      getTags(),
      slugs.length > 0
        ? getPosts({ limit: 12, filter: `tag:[${slugs.join(",")}]` })
        : Promise.resolve({ posts: [] }),
    ]);

    const topics = allTags
      .filter((t) => !["latest", "news", "crypto-news"].includes(t.slug) && (t.count?.posts ?? 0) >= 5)
      .slice(0, 24)
      .map((t) => ({ slug: t.slug, name: t.name, count: t.count?.posts ?? 0 }));

    const posts = postsRes.posts.map((p) => {
      const k = kickerTag(p);
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.custom_excerpt ?? p.excerpt,
        date: formatDate(p.published_at),
        reading: Number.isFinite(p.reading_time) ? readingLabel(p.reading_time) : undefined,
        author: p.authors?.[0]?.name ? shortAuthorName(p.authors[0].name) : undefined,
        kicker: k ? { name: k.name, slug: k.slug } : undefined,
      };
    });

    return NextResponse.json(
      { topics, posts },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch {
    return NextResponse.json({ topics: [], posts: [] }, { status: 502 });
  }
}
