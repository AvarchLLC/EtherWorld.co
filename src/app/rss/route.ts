import { getPosts, getSettings, publicTags } from "@/lib/ghost";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = (s: string) => `<![CDATA[${s.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;

export async function GET() {
  const [{ posts }, settings] = await Promise.all([getPosts({ limit: 30, withHtml: true }), getSettings()]);

  const items = posts
    .map((p) => {
      const link = absoluteUrl(`/${p.slug}/`);
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="false">${p.id}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      <dc:creator>${esc(p.authors?.map((a) => a.name).join(", ") ?? SITE_NAME)}</dc:creator>
${publicTags(p).map((t) => `      <category>${esc(t.name)}</category>`).join("\n")}
      <description>${cdata(p.custom_excerpt ?? p.excerpt)}</description>
      <content:encoded>${cdata(p.html ?? "")}</content:encoded>${p.feature_image ? `\n      <media:content url="${esc(p.feature_image)}" medium="image"/>` : ""}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(settings.title || SITE_NAME)}</title>
    <link>${absoluteUrl("/")}</link>
    <description>${esc(settings.description || SITE_DESCRIPTION)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${absoluteUrl("/rss/")}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
  });
}
