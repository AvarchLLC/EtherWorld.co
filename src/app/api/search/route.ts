import { NextResponse, type NextRequest } from "next/server";
import { kickerTag, searchPosts } from "@/lib/ghost";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 100) ?? "";
  if (q.length < 2) return NextResponse.json({ hits: [] });

  try {
    const posts = await searchPosts(q, 8);
    return NextResponse.json(
      {
        hits: posts.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          published_at: p.published_at,
          tag: kickerTag(p)?.name,
        })),
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch {
    return NextResponse.json({ hits: [], error: "Search unavailable" }, { status: 502 });
  }
}
