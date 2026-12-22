import { timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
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

  // Clear cached Piper TTS MP3 if Ghost sent an updated post slug so edited articles regenerate fresh audio,
  // and forward newly published posts to the local Discord notification bot (127.0.0.1:3456).
  try {
    const body = (await request.json()) as {
      post?: {
        current?: { slug?: string; status?: string };
        previous?: { slug?: string; status?: string; published_at?: string | null };
      };
    };
    const cacheDir = process.env.TTS_CACHE_DIR || "/var/cache/etherworld-tts";
    const slugs = [body?.post?.current?.slug, body?.post?.previous?.slug].filter(
      (s): s is string => typeof s === "string" && /^[a-z0-9-]+$/i.test(s),
    );
    await Promise.all(slugs.map((s) => fs.unlink(path.join(cacheDir, `${s}.mp3`)).catch(() => {})));

    const cur = body?.post?.current;
    const prev = body?.post?.previous;
    const isNewPublish =
      cur?.status === "published" &&
      Boolean(cur.slug) &&
      (prev?.status === "draft" || prev?.status === "scheduled" || prev?.published_at === null);

    if (isNewPublish) {
      const botUrl = process.env.DISCORD_PUBLISH_BOT_URL || "http://127.0.0.1:3456/webhook/ghost-translate";
      await fetch(botUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(2500),
      }).catch(() => {});
    }
  } catch {
    // Ignore empty or non-JSON webhook payloads
  }

  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
