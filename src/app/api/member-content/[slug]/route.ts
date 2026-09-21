import { NextResponse, type NextRequest } from "next/server";
import { processArticleHtml } from "@/lib/content";
import { canRead, getFullPost, getMember } from "@/lib/members";

// Never cache: the response depends on who is asking.
const PRIVATE = { "Cache-Control": "private, no-store", Vary: "Cookie" };

/**
 * Returns the full body of a members-only post — but only to a signed-in member with access.
 * The article page ships just the free preview, so nothing gated is ever in the cached HTML.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[\w-]+$/.test(slug)) return NextResponse.json({ error: "Bad request" }, { status: 400, headers: PRIVATE });

  try {
    const member = await getMember(request.headers.get("cookie"));
    if (!member) return NextResponse.json({ error: "Sign in to read this story" }, { status: 401, headers: PRIVATE });

    const post = await getFullPost(slug);
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404, headers: PRIVATE });
    if (!canRead(post.visibility, member)) return NextResponse.json({ error: "Upgrade required" }, { status: 403, headers: PRIVATE });

    return NextResponse.json({ html: processArticleHtml(post.html ?? "").html }, { headers: PRIVATE });
  } catch (err) {
    console.error("member-content failed:", (err as Error).message);
    return NextResponse.json({ error: "Unavailable" }, { status: 502, headers: PRIVATE });
  }
}
