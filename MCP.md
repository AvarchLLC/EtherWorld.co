# EtherWorld API & MCP Integration Guide

Reference for developers and MCP/agent integrations connecting to **EtherWorld** (`https://etherworld.co`) to fetch articles, topics, authors, search results, RSS, audio (TTS), translations, and user data.

> **Trailing slash note:** Next.js is configured with `trailingSlash: true`. Always include a trailing slash before query strings on `/api/.../` routes (e.g. `/api/search/?q=pectra`, not `/api/search?q=pectra`) to avoid a `308` redirect.

---

## 1. Architecture & Base URLs

| Layer | Base URL | Purpose |
|---|---|---|
| **Public Site & Next.js APIs** | `https://etherworld.co` | Search, For You feed, TTS audio, translation, newsletter, user auth/bookmarks/comments, RSS, sitemap |
| **Ghost Content API (CMS)** | `https://etherworld.co/ghost/api/content/` | Full article bodies (`html`), lists, pagination, tags, authors, site settings |
| **Self-Hosted Auth / User Backend** | `https://etherworld.co/auth/` (proxied via `/api/auth/*`, `/api/bookmarks/*`, `/api/comments/*`) | Email OTP login, bookmarks, comments, user topic preferences |

---

## 2. Ghost Content API (Articles, Tags, Authors)

All published articles, pages, tags, and authors live in Ghost and are readable via the **read-only Ghost Content API**.

### Authentication
Pass your Content API key as the `key` query parameter (`GHOST_CONTENT_API_KEY` in `.env.local` / Ghost Admin → Settings → Integrations).

### Core Endpoints

| Resource | Endpoint | Notes |
|---|---|---|
| **List articles** | `GET /ghost/api/content/posts/?key=<KEY>&limit=12&page=1&include=tags,authors` | Supports `order=published_at desc`, `filter=...`, `fields=...` |
| **Single article by slug** | `GET /ghost/api/content/posts/slug/<slug>/?key=<KEY>&include=tags,authors` | Returns full `html` body, `reading_time`, `tags`, `authors` |
| **List pages** | `GET /ghost/api/content/pages/?key=<KEY>&limit=100` | Static pages (`/about-us/`, `/privacy-policy/`, etc.) |
| **Single page by slug** | `GET /ghost/api/content/pages/slug/<slug>/?key=<KEY>&include=tags,authors` | Full page `html` |
| **List tags / topics** | `GET /ghost/api/content/tags/?key=<KEY>&include=count.posts&limit=100` | Includes post counts per tag |
| **Single tag** | `GET /ghost/api/content/tags/slug/<slug>/?key=<KEY>` | Tag metadata |
| **List authors** | `GET /ghost/api/content/authors/?key=<KEY>&include=count.posts&limit=100` | Author profiles & post counts |
| **Single author** | `GET /ghost/api/content/authors/slug/<slug>/?key=<KEY>` | Author metadata |
| **Site settings & nav** | `GET /ghost/api/content/settings/?key=<KEY>` | Title, description, navigation, secondary navigation |

> Ghost caps `limit=all` at `100` rows per request — paginate with `page=1, 2, ...` using `meta.pagination.pages` for full exports.

### Useful `filter` (NQL) Examples
- By topic tag: `filter=tag:ethereum`
- Multiple tags (OR): `filter=tag:[pectra,fusaka,glamsterdam]`
- By author: `filter=author:pooja-ranjan`
- Featured / Editor's picks: `filter=featured:true`
- Search title or excerpt: `filter=title:~'eip-7702',custom_excerpt:~'eip-7702'`
- Exclude internal `#hash-*` tags or specific IDs: `filter=id:-[id1,id2]`

### Recommended `fields` for Lightweight List Queries
```text
id,uuid,slug,title,excerpt,custom_excerpt,feature_image,feature_image_alt,featured,published_at,updated_at,reading_time,url,visibility
```

### Example (`curl`)
```bash
# Latest 5 articles
curl -s "https://etherworld.co/ghost/api/content/posts/?key=${GHOST_CONTENT_API_KEY}&limit=5&include=tags,authors&order=published_at%20desc"

# Full article by slug
curl -s "https://etherworld.co/ghost/api/content/posts/slug/leansphincs-vs-leanxmss-why-ethereum-needs-both/?key=${GHOST_CONTENT_API_KEY}&include=tags,authors"
```

---

## 3. Next.js Public APIs & Feeds

These endpoints require **no API key** and are served directly by `https://etherworld.co`.

### Search (`GET /api/search/`)
Searches articles, upgrade trackers, and resolves EIP/ERC numbers (e.g. `7702` or `EIP-7702`) via `ethereum/EIPs` & `ethereum/ERCs`.
- Query `< 2` chars: returns trending suggestions (`suggestions: true`).
- Query `>= 2` chars: returns up to `8` `hits` plus optional `eip` metadata.

```bash
curl -s "https://etherworld.co/api/search/?q=7702"
```
Response shape:
```json
{
  "hits": [
    {
      "id": "...",
      "slug": "...",
      "title": "...",
      "published_at": "2026-...",
      "tag": "Technology"
    }
  ],
  "eip": {
    "kind": "eip",
    "number": 7702,
    "title": "...",
    "status": "...",
    "type": "...",
    "category": "..."
  }
}
```

### Topic-Filtered "For You" Feed (`GET /api/for-you/`)
Returns available topics (`count >= 5`) and up to `12` matching posts for comma-separated topic slugs (max `20` slugs).

```bash
curl -s "https://etherworld.co/api/for-you/?topics=ethereum,pectra,research"
```
Response shape:
```json
{
  "topics": [{ "slug": "ethereum", "name": "Ethereum", "count": 420 }],
  "posts": [
    {
      "id": "...",
      "slug": "...",
      "title": "...",
      "excerpt": "...",
      "date": "Dec 22, 2026",
      "reading": "4 min read",
      "author": "Rajdeep C.",
      "kicker": { "name": "News", "slug": "news" }
    }
  ]
}
```

### Article Text-to-Speech Audio (`GET /api/tts/[slug]/`)
Streams cached/generated Piper TTS `.mp3` audio for an article slug (supports HTTP `Range` requests).

```bash
curl -I "https://etherworld.co/api/tts/leansphincs-vs-leanxmss-why-ethereum-needs-both/"
```

### Article Translation (`POST /api/translate/`)
Translates an article (`slug` + `lang`) into one of: `es`, `hi`, `zh`, `fr`, `de`, `ja`, `ko`.

```bash
curl -s -X POST "https://etherworld.co/api/translate/" \
  -H "Content-Type: application/json" \
  -d '{"slug":"leansphincs-vs-leanxmss-why-ethereum-needs-both","lang":"es"}'
```

### Newsletter Signup (`POST /api/subscribe/`)
Triggers Ghost's double-opt-in magic link email.

```bash
curl -s -X POST "https://etherworld.co/api/subscribe/" \
  -H "Content-Type: application/json" \
  -d '{"email":"reader@example.com"}'
```

### Syndication & Discovery
- **RSS Feed:** `GET https://etherworld.co/rss/`
- **Sitemap Index:** `GET https://etherworld.co/sitemap.xml` (plus Ghost sitemaps `/sitemap-posts.xml`, `/sitemap-pages.xml`, `/sitemap-tags.xml`, `/sitemap-authors.xml`)
- **Upgrade Trackers (HTML pages):** `/upgrade/hegota/`, `/upgrade/glamsterdam/`, `/upgrade/fusaka/`, `/upgrade/pectra/`

---

## 4. User Auth, Bookmarks & Comments (Session Cookie)

User accounts use passwordless email OTP. `verify-otp` sets an HTTP-only session cookie that is forwarded on subsequent requests.

| Action | Method & Path | Body / Notes |
|---|---|---|
| Send login OTP | `POST /api/auth/send-otp/` | `{"email":"user@example.com"}` |
| Verify OTP & set session cookie | `POST /api/auth/verify-otp/` | `{"email":"user@example.com","otp":"123456"}` |
| Current user | `GET /api/auth/me/` | Requires session cookie |
| Account & preferences | `GET` / `PATCH` / `DELETE /api/auth/account/` | `PATCH` updates profile / `preferred_topics` |
| Logout | `POST /api/auth/logout/` | Clears session cookie |
| List / add bookmarks | `GET` / `POST /api/bookmarks/` | Requires session cookie |
| Remove bookmark | `DELETE /api/bookmarks/[slug]/` | Requires session cookie |
| List / post comments | `GET` / `POST /api/comments/[slug]/` | `POST` requires session cookie |
| Delete comment | `DELETE /api/comments/[slug]/[id]/` | Requires session cookie |
| Members-only article body | `GET /api/member-content/[slug]/` | Requires Ghost member cookie (`ghost-members-ssr`) |

### Example Authenticated Flow (`curl`)
```bash
# 1. Request OTP
curl -s -X POST "https://etherworld.co/api/auth/send-otp/" \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com"}'

# 2. Verify OTP and save cookie jar
curl -s -c cookies.txt -X POST "https://etherworld.co/api/auth/verify-otp/" \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","otp":"123456"}'

# 3. Fetch bookmarks with saved cookie
curl -s -b cookies.txt "https://etherworld.co/api/bookmarks/"
```

---

## 5. Cache Revalidation Webhook (Admin Only)

`POST /api/revalidate/?secret=<REVALIDATE_SECRET>` (or header `x-revalidate-secret: <REVALIDATE_SECRET>`):
- Invalidates Next.js cache tags (`ghost:posts`, `ghost:pages`, `ghost:tags`, `ghost:authors`, `ghost:settings`).
- Deletes cached TTS `.mp3` files for updated slugs.
- Forwards newly published posts (`status: "published"` transitioning from `draft`/`scheduled`) to the internal Discord notification bot.

---

## 6. Recommended MCP Tool Mapping

If you are building an **MCP Server** on top of EtherWorld, map these tools directly to the endpoints above:

| MCP Tool Name | Upstream Call | Use Case |
|---|---|---|
| `list_articles` | `GET /ghost/api/content/posts/?key=...&limit=12&page=1&include=tags,authors` | Browse latest, featured, tag, or author stories |
| `get_article` | `GET /ghost/api/content/posts/slug/<slug>/?key=...&include=tags,authors` | Read full article HTML + metadata |
| `search_articles` | `GET /api/search/?q=<query>` | Keyword search + EIP/ERC lookup + upgrade matches |
| `list_topics` | `GET /ghost/api/content/tags/?key=...&include=count.posts&limit=100` | Discover topic slugs and post counts |
| `get_for_you_feed` | `GET /api/for-you/?topics=<comma_slugs>` | Topic-filtered article feed |
| `list_authors` | `GET /ghost/api/content/authors/?key=...&include=count.posts&limit=100` | Author directory |
| `translate_article` | `POST /api/translate/` (`{"slug","lang"}`) | Translate article into `es`, `hi`, `zh`, `fr`, `de`, `ja`, `ko` |

---

## 7. Server-Side Environment Variables (Reference)

For self-hosting or local development in `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=https://etherworld.co
GHOST_URL=https://etherworld.co
GHOST_INTERNAL_URL=http://127.0.0.1:2369   # Optional loopback URL on same host
GHOST_CONTENT_API_KEY=<ghost_content_api_key>
GHOST_ADMIN_API_KEY=<id:secret>             # Only for members-only content
OTP_BACKEND_URL=http://127.0.0.1:3011       # Auth / bookmarks / comments service
REVALIDATE_SECRET=<secret>
```
