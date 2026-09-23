import "server-only";

/**
 * Raw TTF bytes for a Google Font, for use in `ImageResponse` (`next/og` renders via Satori, which needs
 * real font *data*, not a CSS `<link>` — browsers never see this). Google's CSS API serves modern browsers
 * WOFF2, but old user agents still get plain TTF, which is the trick used here.
 */
async function fetchGoogleFontTTF(spec: string): Promise<ArrayBuffer> {
  const cssRes = await fetch(`https://fonts.googleapis.com/css2?family=${spec}`, {
    headers: { "User-Agent": "Mozilla/4.0" },
    next: { revalidate: false }, // font files are immutable for a given spec — cache indefinitely
  });
  const css = await cssRes.text();
  const url = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/.exec(css)?.[1];
  if (!url) throw new Error(`ogFonts: could not resolve a font URL for "${spec}"`);
  const fontRes = await fetch(url, { next: { revalidate: false } });
  return fontRes.arrayBuffer();
}

export type OgFonts = { display: ArrayBuffer; uiSemibold: ArrayBuffer; uiRegular: ArrayBuffer };

export async function loadOgFonts(): Promise<OgFonts> {
  const [display, uiSemibold, uiRegular] = await Promise.all([
    fetchGoogleFontTTF("Fraunces:wght@700"),
    fetchGoogleFontTTF("Source+Sans+3:wght@600"),
    fetchGoogleFontTTF("Source+Sans+3:wght@400"),
  ]);
  return { display, uiSemibold, uiRegular };
}
