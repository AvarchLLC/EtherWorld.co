# EtherWorld

Headless EtherWorld front-end: **Ghost stays the newsroom** (writing, editing, publishing), **Next.js is the publication**.

- Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · TypeScript 7
- Content comes from the Ghost **Content API** (read-only key) — the ~2,000-post archive, authors, tags, slugs and `/slug/` URLs are unchanged.
- Crimson theme (`#8B1E2D`) with a serif display face (Source Serif 4) and Source Sans 3 for UI; light + dark.
- Ethereum-native layer: EIP/ERC mentions in articles are linked to [EIPsInsight](https://eipsinsight.com) and summarised in a "Standards in this story" panel (metadata read live from `ethereum/EIPs` and `ethereum/ERCs`).

## Run it

```bash
cp .env.example .env.local   # fill in GHOST_CONTENT_API_KEY, REVALIDATE_SECRET
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

| Variable | Purpose |
| --- | --- |
| `GHOST_URL` | Ghost's public origin (stays `https://etherworld.co` — nginx routes only Ghost's own paths to it). |
| `GHOST_CONTENT_API_KEY` | Ghost → Settings → Integrations → Content API key (read-only). |
| `NEXT_PUBLIC_SITE_URL` | Public origin of this site (canonical URLs, sitemap, RSS). |
| `REVALIDATE_SECRET` | Shared secret for the Ghost webhook. |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional analytics id. |

| `GHOST_ADMIN_API_KEY` | Server-side only. Lets signed-in members read members-only posts (the public API only returns the free preview). Optional. |

## Article page & ads

Articles use a three-column layout on wide screens: a sticky **share rail**, the reading column, and a sticky **sidebar** (live "In this article" list,
a rotating promo card, and Most popular from the `#trending` tag). On narrower screens the sidebar drops below the article and share buttons move under the byline.

**Ads / sponsors live in one file: [`src/lib/sponsors.ts`](src/lib/sponsors.ts).** Add, remove or reorder entries; the first one is always shown first, then the card rotates
every 9 s (pauses on hover, never rotates for reduced-motion users). `kind: "sponsor"` is labelled *Sponsored* and linked `rel="sponsored"`; `kind: "house"` is labelled *EtherWorld*.

## Members, login and comments

Ghost still owns members. Ghost and this site share one origin in production (nginx routes `/ghost/`, `/members/`, `/content/` … to Ghost),
so Ghost's own **Portal** (sign-in / sign-up / account modal) and **comments** widget work unchanged.

- Header **Sign in / Subscribe / Account** use Portal's `#/portal/…` links.
- **Members-only posts** ship only Ghost's free preview in the cached page. Signed-in members' browsers then call `/api/member-content/<slug>/`,
  which verifies the Ghost session cookie and returns the full body using the Admin API. Nothing gated is ever in cached HTML.
- Portal and comments are disabled in local development (they need Ghost's same-origin `/members/` API).

See [deploy/RUNBOOK.md](deploy/RUNBOOK.md) for the nginx split, systemd unit and cutover/rollback steps.

## Publishing flow

Editors keep using Ghost. Pages are ISR-cached for 5 minutes; for instant updates add Ghost webhooks
(Settings → Integrations → custom integration → *Post published / updated / unpublished / deleted*, same for Pages and Tags) pointing at:

```
https://<site>/api/revalidate/?secret=<REVALIDATE_SECRET>
```

## Layout

```
src/app/            routes: /, /[slug] (posts + pages), /tag/…, /author/…, /search, /subscribe, /rss, sitemap, robots, /api/*
src/proxy.ts        lower-cases URLs (Ghost slugs are lower-case; keeps old inbound links working)
src/lib/ghost.ts    Ghost Content API client (cached, tagged for revalidation)
src/lib/content.ts  post-HTML processing: link rewriting, EIP linking, table of contents
src/lib/eip.ts      EIP/ERC metadata + EIPsInsight deep links
src/components/     UI (server components by default; client only for search, theme, mobile nav, forms)
src/styles/ghost-cards.css   Ghost's own card stylesheet (bookmarks, galleries, callouts…) copied from the live theme
```

## Notes

- **Images are resized by Ghost, not Next.** `src/lib/image-loader.ts` points `next/image` at Ghost's pre-generated, cached WebP
  (`/content/images/size/w600/format/webp/…`). Next's own optimiser encodes on demand and hard-aborts after 7 s, which returns HTTP 500 on a
  busy or small machine when a page asks for a dozen fresh AVIFs. The loader's widths (300/600/1000/1200/1600/2000) mirror the Ghost theme's
  `image_sizes`; if you change themes, re-check them (an unknown width just falls back to the full-size original).

- `trailingSlash: true` mirrors Ghost's URLs (`/my-post/`); old date URLs (`/2025/06/26/my-post/`) redirect.
- Tooling: `typescript` is aliased to TypeScript 6 (`@typescript/typescript6`) because typescript-eslint doesn't support TS 7 yet; `npx tsc` runs the native TS 7 (`@typescript/native`). ESLint is pinned to 9 until `eslint-config-next` supports 10.
