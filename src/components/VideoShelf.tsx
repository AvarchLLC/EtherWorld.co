import { Cover } from "@/components/Cover";
import { SectionHeader } from "@/components/SectionHeader";
import { relativeTime } from "@/lib/format";
import { getLatestVideos } from "@/lib/youtube";
import { SOCIAL } from "@/lib/site";

function PlayBadge() {
  return (
    <span
      aria-hidden
      className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-[#1c1409] shadow-lg transition-transform group-hover:scale-110">
        <svg className="ml-0.5 size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </span>
  );
}

/**
 * Latest uploads from EtherWorld's YouTube channel — the channel is still active, but Ghost's own "video"
 * tag hasn't been used since 2023, so this reads live from YouTube rather than the (stale) archive.
 * Renders nothing if the feed is unreachable, so a YouTube hiccup never breaks the homepage.
 */
export async function VideoShelf() {
  const videos = await getLatestVideos(4);
  if (videos.length === 0) return null;

  return (
    <section className="page-container mt-14 md:mt-20" aria-labelledby="watch">
      <SectionHeader eyebrow="EtherWorld on YouTube" title="Watch & listen" href={SOCIAL.youtube} linkLabel="View channel" />
      <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {videos.map((v) => (
          <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="story group block">
            <div className="frame story-media relative aspect-video">
              <Cover src={v.thumbnail} alt={v.title} sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 92vw" />
              <PlayBadge />
            </div>
            <h3 className="story-title mt-3 font-display text-[1.02rem] font-semibold leading-snug text-ink transition-colors">{v.title}</h3>
            <p className="mt-1 text-[0.78rem] text-muted">{relativeTime(v.publishedAt)}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
