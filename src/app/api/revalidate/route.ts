import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { CACHE_TAGS } from "@/lib/ghost";

function authorised(request: NextRequest): boolean {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) return false;
  const given = request.nextUrl.searchParams.get("secret") ?? request.headers.get("x-revalidate-secret") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Ghost webhook target. In Ghost Admin → Settings → Integrations → add a custom integration and create
 * webhooks (Post published / updated / unpublished / deleted, Page *, Tag *) pointing at:
 *   https://<your-site>/api/revalidate/?secret=<REVALIDATE_SECRET>
 * Editors then see changes live within seconds instead of waiting for the 5-minute ISR window.
 */
export async function POST(request: NextRequest) {
  if (!authorised(request)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  // expire: 0 → the next visitor gets fresh content (no stale-while-revalidate), which is what an editor expects.
  for (const tag of Object.values(CACHE_TAGS)) revalidateTag(tag, { expire: 0 });

  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
