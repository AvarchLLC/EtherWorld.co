/**
 * Custom next/image loader — nothing is resized or re-encoded by our Node server.
 *
 * Ghost already stores pre-resized, disk-cached copies of every image at the widths in its theme's `image_sizes`
 * and can serve them as WebP. Pointing the browser straight at those is faster than Next's on-demand optimiser
 * and, more importantly, takes CPU-heavy AVIF encoding off the server: Next aborts any image job after a fixed 7 s,
 * which a busy small server hits as soon as a page asks for a dozen fresh images at once (HTTP 500 on /_next/image).
 *
 * This file runs in the browser too, so it must not touch server-only APIs or env vars.
 */

// Widths Ghost pre-generates for this site (theme `image_sizes`). Any other width 302s to the full-size original.
const GHOST_WIDTHS = [300, 600, 1000, 1200, 1600, 2000];

type LoaderProps = { src: string; width: number; quality?: number };

export default function imageLoader({ src, width }: LoaderProps): string {
  // Local files in /public (logo mark) are served as-is.
  if (src.startsWith("/")) return src;

  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }

  // Ghost-hosted image: /content/images/<path>  →  /content/images/size/w<N>/format/webp/<path>
  const GHOST_PREFIX = "/content/images/";
  if (url.pathname.startsWith(GHOST_PREFIX) && !url.pathname.startsWith(`${GHOST_PREFIX}size/`) && !/\.(gif|svg)$/i.test(url.pathname)) {
    const w = GHOST_WIDTHS.find((x) => x >= width) ?? GHOST_WIDTHS[GHOST_WIDTHS.length - 1];
    return `${url.origin}${GHOST_PREFIX}size/w${w}/format/webp/${url.pathname.slice(GHOST_PREFIX.length)}`;
  }

  // Third-party hosts that resize via query string
  if (url.hostname === "images.unsplash.com") {
    url.searchParams.set("w", String(width));
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  if (url.hostname.endsWith("gravatar.com")) {
    url.searchParams.set("s", String(width));
    return url.toString();
  }

  return src;
}
