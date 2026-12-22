import "server-only";

export type Video = { id: string; title: string; url: string; thumbnail: string; publishedAt: string };

// EtherWorld's channel (@etherworldco). Ghost's own "video" tag stopped being used in 2023 — the channel
// itself is the live source now, so this reads straight from YouTube's public feed rather than the archive.
const CHANNEL_ID = "UCnceAY-vAQsO8TgGAj5SGFA";

const decodeEntities = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/**
 * Latest uploads from EtherWorld's YouTube channel, via its public Atom feed (no API key required, unlike
 * the YouTube Data API). Cached for an hour — plenty fresh for a homepage shelf. Never throws: an empty
 * array just means the shelf doesn't render (see VideoShelf.tsx).
 */
export async function getLatestVideos(limit = 4): Promise<Video[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const videos: Video[] = [];
    for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
      const entry = m[1];
      const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1];
      const title = /<title>([^<]*)<\/title>/.exec(entry)?.[1];
      const published = /<published>([^<]+)<\/published>/.exec(entry)?.[1];
      const thumbnail = /<media:thumbnail url="([^"]+)"/.exec(entry)?.[1];
      if (!id || !title || !published || !thumbnail) continue;
      videos.push({ id, title: decodeEntities(title), url: `https://www.youtube.com/watch?v=${id}`, thumbnail, publishedAt: published });
      if (videos.length >= limit) break;
    }
    return videos;
  } catch {
    return [];
  }
}
