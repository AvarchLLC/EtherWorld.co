import Link from "next/link";
import { getPosts } from "@/lib/ghost";

/** Scrolling "Trending" strip fed by the #trending tag in Ghost. Pauses on hover/focus; static + scrollable for reduced motion. */
export async function Ticker() {
  const posts = await getPosts({ limit: 8, filter: "tag:hash-trending" })
    .then((r) => r.posts)
    .catch(() => []);
  if (posts.length < 3) return null;

  const list = (hidden: boolean) => (
    <ul className="ticker-track" aria-hidden={hidden || undefined}>
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/${p.slug}/`} prefetch={false} tabIndex={hidden ? -1 : undefined}>
            {p.title}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker" role="region" aria-label="Trending stories">
      <div className="ticker-label">
        <span className="ticker-dot" aria-hidden />
        Trending
      </div>
      <div className="ticker-viewport">
        <div className="ticker-move">
          {list(false)}
          {list(true)}
        </div>
      </div>
    </div>
  );
}
