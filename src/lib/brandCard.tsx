import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { loadOgFonts } from "./ogFonts";
import { SITE_NAME, SITE_TAGLINE } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = `${SITE_NAME} | ${SITE_TAGLINE}`;

// The logo doesn't depend on request data, so read it once at module scope (see Next's own og-image docs).
const logoSrc = `data:image/png;base64,${await readFile(join(process.cwd(), "public/brand/mark.png"), "base64")}`;

/**
 * Site-wide fallback share card, shared by `opengraph-image.tsx` and `twitter-image.tsx`. Next uses this
 * automatically for any page that doesn't set its own `openGraph.images` (the homepage, tag/author/search/
 * upgrade pages, and any Ghost page without a feature image). Posts and pages that *do* have a real image
 * keep using it; this never overrides those.
 */
export async function renderBrandCard(): Promise<ImageResponse> {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #1c0a10 0%, #0c0a09 60%)",
          fontFamily: "Source Sans 3",
        }}
      >
        {/* soft bronze glow, matching the site's own .glow-top treatment */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background: "radial-gradient(760px 420px at 88% 8%, rgba(201,154,91,0.28), rgba(201,154,91,0) 70%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* next/image can't run inside ImageResponse's Satori renderer — a plain <img> is the documented approach. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} alt="" width={72} height={72} style={{ borderRadius: 999 }} />
          <div style={{ display: "flex", fontSize: 46, fontFamily: "Fraunces", fontWeight: 700, color: "#f6f2ea" }}>
            EtherWorld<span style={{ color: "#dcb27a" }}>.Co</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 880 }}>
          <div style={{ display: "flex", fontSize: 60, lineHeight: 1.15, fontFamily: "Fraunces", fontWeight: 700, color: "#f6f2ea" }}>
            {SITE_TAGLINE}
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 26, color: "#cfc6ba" }}>Independent Ethereum media since 2017</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Fraunces", data: fonts.display, weight: 700, style: "normal" },
        { name: "Source Sans 3", data: fonts.uiSemibold, weight: 600, style: "normal" },
        { name: "Source Sans 3", data: fonts.uiRegular, weight: 400, style: "normal" },
      ],
    },
  );
}
