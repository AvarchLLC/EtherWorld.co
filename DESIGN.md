# EtherWorld — Design System

The visual and interaction design of the EtherWorld front-end (`Next.js` + Ghost). It documents what is **actually built**;
every value below is taken from the code, and file paths point to where to change it.

> **Who this is for:** engineers and designers working on the EtherWorld site.
> **Source of truth:** tokens live in [`src/app/globals.css`](src/app/globals.css); components in [`src/components/`](src/components/).

---

## 1. Design intent

> **Let the art glow.** EtherWorld's article thumbnails are grayscale illustrations with a cream label plate and bronze lettering.
> The interface is built to be the quiet, warm frame around them.

| Principle | What it means in practice |
| --- | --- |
| **Frame the art, never fight it** | Thumbnails are 16:9 and carry their own headline plate, so they're always shown *whole* — never cropped, never overlaid with text. The page background is a warm near-black (or warm cream) so grayscale art gains depth. |
| **Two accents, two jobs** | **Crimson** = things you *click* (buttons, ticker label, bands). **Bronze** = things that *guide the eye* (kickers, links, numerals, rules, hover rings). They never swap roles. |
| **Editorial, not "SaaS"** | A high-contrast display serif, generous whitespace, hairline rules, numerals as ornament. Sections have an eyebrow → title → gold rule rhythm. |
| **Ethereum-native** | EIP/ERC mentions become live cards linked to EIPsInsight; upgrades are first-class navigation (roadmap cards). |
| **Readable first** | A 44rem measure, ~1.75 line-height, no justified text, AA contrast on every text/background pair (see §3.3). |
| **Calm motion** | Motion explains state (fade/rise on slide change, hover ring). Nothing autoplays without a visible pause control, and `prefers-reduced-motion` is honoured everywhere. |

Origin of the palette: the thumbnails were sampled programmatically; their coloured pixels cluster at **≈ `#9A7448`** (bronze), and mean luminance is mid-grey.
The crimson `#8B1E2D` is EtherWorld's existing brand accent from the Ghost "Crimson" theme.

---

## 2. Theming model

- **Light and dark are both first-class.** Default follows the OS (`prefers-color-scheme`), as the previous site did. A header toggle overrides it and persists to `localStorage` (`ew-theme`).
- Mechanism: tokens are CSS variables on `:root`; dark values are applied by `:root[data-theme="dark"]` **and** by a `prefers-color-scheme: dark` media query guarded with `:not([data-theme="light"])`. An inline script in `<head>` ([`layout.tsx`](src/app/layout.tsx)) sets `data-theme` before first paint, so there is no flash.
- **Never hard-code a colour in a component.** Use a token (`bg-surface`, `text-ink-2`, `var(--hi)`). The few literal colours that exist are intentional and listed in §3.4.
- Tailwind v4: tokens are mapped in `@theme inline` so utilities like `bg-paper`, `text-accent-text`, `border-line` resolve to the live variable (theme switches without regenerating CSS).

---

## 3. Colour

### 3.1 Tokens

| Token | Tailwind | Light | Dark | Role |
| --- | --- | --- | --- | --- |
| `--paper` | `bg-paper` | `#F6F2EA` | `#0C0A09` | Page background |
| `--surface` | `bg-surface` | `#EDE7DB` | `#151210` | Cards, panels, code chips |
| `--surface-2` | `bg-surface-2` | `#E4DCCD` | `#1E1A17` | Raised/hover surface, image placeholders |
| `--ink` | `text-ink` | `#1A1512` | `#F3EEE6` | Headlines, primary text |
| `--ink-2` | `text-ink-2` | `#4B423B` | `#CFC6BA` | Body copy, secondary text |
| `--muted` | `text-muted` | `#685D55` | `#A0958A` | Meta lines (dates, bylines), labels |
| `--line` | `border-line` | `#DCD2C2` | `#2C2622` | Hairlines, card borders |
| `--accent` | `bg-accent` | `#8B1E2D` | `#A32637` | **Crimson** — button fills, ticker label, badges |
| `--accent-strong` | `bg-accent-strong` | `#6F1523` | `#BD3246` | Crimson hover |
| `--on-accent` | `text-on-accent` | `#FFFFFF` | `#FFFFFF` | Text on crimson |
| `--accent-text` | `text-accent-text` | `#7C5628` | `#DCB27A` | **Bronze text** — kickers, links, eyebrow, focus ring |
| `--accent-soft` | `bg-accent-soft` | `#EFE3D0` | `#241B12` | Soft bronze tint (inline EIP chips) |
| `--hi` | `bg-hi`, `border-hi` | `#A4763A` | `#C99A5B` | Bronze for **non-text**: rules, rings, dots, gradients |
| `--glow` | — | `rgb(164 118 58 / .22)` | `rgb(201 154 91 / .18)` | Ambient glows & card shadows |
| `--band` / `--band-2` | `bg-band`, `bg-band-2` | `#8B1E2D` / `#5F101D` | `#3A121C` / `#1C0A10` | Weekly band & newsletter card gradient |

Why two bronzes: `--hi` is for shapes (lower contrast is fine); `--accent-text` is darker in light mode / lighter in dark mode so **text** stays readable.

### 3.2 Usage rules

| Use | Do | Don't |
| --- | --- | --- |
| Crimson (`accent`) | Fill buttons, the ticker label, the Weekly/newsletter band | Use as body/link text colour |
| Bronze (`accent-text`, `hi`) | Kickers, links, eyebrows, numerals, focus outlines, hover rings | Fill large areas |
| Gold button (`.btn-gold`) | **One primary hero-level CTA per view** ("Read the story", "Subscribe", "Share…") | Stack several gold buttons together |
| Ink on surface | Headlines `text-ink`, paragraphs `text-ink-2` | Use `muted` for anything users must read to act |

### 3.3 Contrast (WCAG 2.x, measured)

| Pair | Light | Dark | AA (4.5 normal / 3 large) |
| --- | --- | --- | --- |
| `ink` on `paper` | 16.2 | 17.1 | ✅ |
| `ink-2` on `paper` | 8.8 | 11.7 | ✅ |
| `muted` on `paper` | 5.7 | 6.7 | ✅ |
| `muted` on `surface` | 5.2 | 6.4 | ✅ |
| `muted` on `surface-2` | 4.7 | — | ✅ |
| `accent-text` on `paper` | 5.8 | 10.1 | ✅ |
| `accent-text` on `surface` | 5.3 | 9.5 | ✅ |
| white on `accent` | 9.0 | 7.3 | ✅ |
| Gold-button text `#1C1409` on `#E6C08A` → `#B98A4C` | 10.6 → 5.9 | same | ✅ |
| Ticker label: white on crimson gradient | 9.0 – 11.6 | same | ✅ |
| Weekly band: `#E6C08A` on `#3A121C` | 9.6 | same | ✅ |

`--muted` (light) was tightened from `#766B61` to `#685D55` because it measured 4.2:1 on `surface` (below AA). Re-run the numbers if you change any token.

### 3.4 Intentional literal colours

`#E6C08A` / `#B98A4C` (gold button + band accents, identical in both themes, sits on dark or gold), `#1C1409` (text on gold), `#FFD9A0` (ticker pulse dot),
`#0E0B0A` (code blocks — always dark), and the EIP status hues in [`EipCards.tsx`](src/components/EipCards.tsx):

| EIP status | Hue |
| --- | --- |
| Final | `#1F8A4C` |
| Living | `#7C4DBD` |
| Last Call / Review | `#B7791F` |
| Draft | `#3D6FD6` |
| Stagnant / Withdrawn | `#7A6D70` |

Status chips mix the hue with `--ink` (`color-mix`) so they stay legible in both themes.

---

## 4. Typography

| Role | Family | Loaded via | Where |
| --- | --- | --- | --- |
| **Display** | **Fraunces** (variable: `opsz`, `SOFT`) | `next/font/google` → `--nf-display` | All headings (`h1–h4`), wordmark, numerals |
| **Reading** | **Source Serif 4** (variable, `opsz`, italic) | `--nf-serif` | Article body (`.prose-ew`) |
| **UI** | **Source Sans 3** (variable) | `--nf-ui` | Nav, meta, buttons, labels, cards' small text |
| Mono | system stack | — | Code, EIP numbers |

All fonts are self-hosted by `next/font` (no Google request at runtime). Headings use `font-optical-sizing: auto` and `font-variation-settings: "SOFT" 30` (slightly softened terminals).
Use `font-display` (Tailwind) for anything headline-like; `font-serif` for long-form reading; default is UI sans.

### 4.1 Scale (as used)

| Element | Size | Weight / tracking | Notes |
| --- | --- | --- | --- |
| Hero title | `2.15rem` → `sm:3rem` → `xl:3.5rem` | 600, `-0.03em`, lh 1.04 | `text-wrap: balance` |
| Article H1 | `2.4rem` → `sm:3rem` → `md:4rem` | 600, `-0.03em`, lh 1.04 | Centred |
| Article standfirst | `1.3rem` → `md:1.5rem` | Fraunces, lh ~1.6 | `custom_excerpt` |
| Section title | `1.9rem` → `md:2.4rem` | 600, `-0.025em`, lh 1 | Under an eyebrow |
| Feature card title | `1.75rem` → `md:2rem` | 600, `-0.025em`, lh 1.1 | |
| Card title | `1.28rem` | 600, `-0.015em`, lh 1.2 | |
| Row / sidebar title | `~1.06rem` | 600, lh ~1.3 | |
| **Kicker** (`.kicker`) | `0.7rem` | 700, `0.12em`, UPPERCASE, bronze | Above titles |
| **Eyebrow** (section) | `0.7rem` | 700, `0.16em`, UPPERCASE, bronze + 24px rule | |
| Meta | `0.78rem` | muted; author name `ink-2` 600 | `Name · Sep 20, 2026 · 5 min read` |
| Prose body | `1.1875rem` → `md:1.25rem` | lh 1.75 | Source Serif, measure `44rem` (~70ch) |
| Prose H2 / H3 | `1.75em` / `1.35em` | 650, lh 1.2 | Extra space above, tight below |

**Numerals as ornament** (`.numeral`): Fraunces 700, transparent fill, `-webkit-text-stroke: 1.5px` bronze at 75% — used for Trending ranks, upgrade counts, Weekly edition number, EIP watermark. Never filled.

### 4.2 Prose rules (`.prose-ew`)

Paragraph spacing `1.45em` (also applied inside editors' bare `<div>` wrappers); links bronze with underline; blockquote = bronze left rule, italic; tables scroll horizontally;
code chips on `surface`; `pre` always dark. **No justified text** — `text-align: justify` inserted by editors is stripped in [`content.ts`](src/lib/content.ts).
Ghost's own card stylesheet (`src/styles/ghost-cards.css`) styles bookmarks, galleries, callouts, toggles; dark-mode overrides sit at the end of `globals.css`.
Wide/full-bleed Ghost cards break out of the column below `xl`; at `xl+` (sidebar present) they're clamped to the column.

---

## 5. Layout, spacing & shape

### 5.1 Containers & breakpoints

- `.page-container`: `max-width: 82rem`, horizontal padding **1rem → 1.5rem (sm) → 2.25rem (lg)**.
- Reading column: `44rem`. Article grid at `xl` (≥1280px): `3rem | 44rem | 20rem`, `column-gap 3.5rem`, centred.
- Tailwind breakpoints: `sm 640` · `md 768` · `lg 1024` · `xl 1280`. Desktop nav appears at `lg`; the hero goes two-column at `lg`; the article sidebar at `xl`.

### 5.2 Vertical rhythm

| Between | Spacing |
| --- | --- |
| Header block → next section | hero `pt-8/14`, first section `mt-8/14` |
| Major homepage sections | `mt-20 md:mt-28` (bento) · `mt-24 md:mt-32` (all others) |
| Tinted bands (upgrades, Weekly) | `py-16 md:py-20` |
| Section header → content | `mb-8` (eyebrow → title → rule inside) |
| Card grids | `gap-x-7 gap-y-12` |
| Article body → footer stuff | `mt-14`, `space-y-8` |

### 5.3 Shape, borders, elevation

| Token / class | Value |
| --- | --- |
| Card image `.frame` | radius `0.9rem`, 1px `--line` ring; on hover ring → `--hi` + soft glow |
| Hero art `.hero-frame` | radius `1.25rem`, 16:9, bronze-tinted ring, deep shadow + glow |
| Panels `.surface-card` | radius `1rem`, 1px `--line`, faint bronze-tinted vertical gradient; hover: ring `--hi`, lift `-3px`, glow |
| Buttons / chips / pills | fully round (`999px`) |
| Hairlines | 1px `--line`; **`.rule-gold`** = 1px bronze → transparent gradient under section titles |
| Ambient light | `.glow-top`: radial bronze glow at the top of hero, article header, listing headers |
| Weekly band `.weekly-band` | 135° `--band → --band-2` + a soft bronze radial in the top-right |

### 5.4 Stacking (z-index)

Sticky header `40` · dropdown menus `50` · mobile drawer `50` · reading-progress bar `50` · skip link `60` · ticker label `1` · card badges `10`.
Sticky offsets: header is `4.25rem`; sticky rails/sidebars use `top-28` (7rem); anchor scrolling uses `scroll-padding-top: 6rem` (set once on `html`; **don't** also add `scroll-margin-top` on headings — the two add up).

---

## 6. Imagery

- **Ratio:** thumbnails are 16:9 (`aspect-video`). Card art uses `.frame` + `<Cover>`; never `object-fit` crop them into other ratios.
- **Delivery:** `next/image` uses a **custom loader** ([`image-loader.ts`](src/lib/image-loader.ts)) → Ghost's pre-generated, cached WebP (`/content/images/size/w{300|600|1000|1200|1600|2000}/format/webp/…`). Next never encodes images itself (its optimizer aborts after 7 s on busy servers). Widths mirror the Ghost theme's `image_sizes`.
- **Priority:** only the first hero slide and the first feature card are `priority`; everything else lazy-loads.
- **Fallback:** posts without art get a crimson→black radial with the EtherWorld mark ([`Cover.tsx`](src/components/Cover.tsx)). SVG/GIF bypass the loader (plain `<img>`).
- **Avatars:** round, `ring-1 ring-line`; initials on `accent-soft` when there's no photo.
- **Editors' guidance:** keep the branded thumbnail template (label plate centred). Full-colour art works but the bronze accent may compete — prefer grayscale/duotone for consistency.

---

## 7. Motion

| Motion | Spec |
| --- | --- |
| Hero slide change | copy: fade + 14px rise, `0.7s ease` / `0.9s cubic-bezier(.2,.7,.2,1)`; art: fade + settle from 1.04 scale |
| Hero autoplay | **7 s** per slide, driven by a CSS progress bar (`animationend` → next). Pauses on hover/focus and via a visible **Pause/Play** button (WCAG 2.2.2) |
| Card hover | image scale `1.04` over `0.6s`; frame ring → bronze; title → bronze |
| Ticker | continuous marquee, **90 s** linear loop, pauses on hover/focus; pulse dot on the label |
| Sponsor rotator | **9 s**, pauses on hover/focus |
| Buttons | `0.15s` colour/transform; `:active` nudges 1px |

**Reduced motion:** ticker stops (becomes a scrollable strip, duplicate hidden); hero autoplay never starts (no `animationend`); slide/scale/lift transforms are removed and only a short opacity fade remains; sponsor rotator does not auto-advance; smooth scrolling is disabled.

---

## 8. Components

Server components by default; client components only where interaction needs them (marked ⚡).

### 8.1 Global chrome

| Component | Behaviour & design notes |
| --- | --- |
| **Header** `Header.tsx` | Sticky, `4.25rem`, translucent + `backdrop-blur-xl`, hairline bottom. Wordmark (`Logo`) · dropdown nav built from Ghost's navigation (parents with `- ` children; ≥8 children → 2-col panel; leaf items collapse into **More**) · search ⚡ · theme toggle ⚡ · `MemberButton` ⚡ (Sign in / Subscribe, or Account when signed in). Dropdowns open on hover *and* keyboard focus. |
| **Ticker** `Ticker.tsx` | Under the header on every page. Crimson skewed label "Trending" + marquee of `#trending` headlines separated by bronze ◆. Renders nothing if < 3 posts. |
| **MobileNav** ⚡ | Full-screen drawer, portalled to `<body>` (the header's `backdrop-filter` would otherwise trap a `fixed` child). Accordions per group; closes on any link tap or Esc. |
| **SearchDialog** ⚡ | Native `<dialog>`; `/` or ⌘/Ctrl-K opens; debounced live results (Ghost title/excerpt match); Esc always closes; Enter → `/search/`. |
| **ThemeToggle** ⚡ | Toggles `data-theme`, persists; icons switch via CSS (no hydration flicker). |
| **Footer** | Floating crimson→black newsletter card overlapping the seam, then wordmark, socials and Ghost's secondary navigation columns (bronze uppercase headings). |
| **ReadingProgress** ⚡ | 3px crimson bar (`--accent`) at the very top of articles showing how far through the body you are. |

### 8.2 Story components (`Stories.tsx`)

Cards use the **stretched-link pattern**: the title `<a>` covers the whole card (`after:absolute after:inset-0`); the kicker link sits above it (`z-10`). Never nest anchors.

| Component | Use |
| --- | --- |
| `StoryCard` | Vertical: 16:9 art, kicker, title, optional 2-line excerpt, meta. Editor's picks get a ★ badge (top-left of art). |
| `FeatureCard` | Wide: art (1.25fr) + copy (1fr); stacks on mobile. Lead item in **Latest**. |
| `StoryRow` | Compact: kicker/title/meta with a small 16:9 thumb (technology, ecosystem lists). |
| `RankRow` | Text-only with big outlined numeral (Trending). |
| `WeeklyCard` | Translucent card on the crimson band with the edition number as an outlined numeral. |
| Members lock | Small lock icon after meta for non-public posts (`aria-label="Members only"`). |

### 8.3 Homepage components

| Component | Notes |
| --- | --- |
| **HeroCarousel** ⚡ | 5 slides from `#ew-promoted-top`. `lg`: copy (5 cols) + art (7 cols). All slides overlap in one grid cell (no height jump); inactive slides are `inert` + `aria-hidden`. **Story rail** below (tabs with mini-thumb + title + progress bar; horizontal scroll-snap on mobile). Pattern: WAI-ARIA tabbed carousel (`tablist/tab/tabpanel`, arrow keys, roving tabindex). |
| **SectionHeader** | Eyebrow (24px rule + uppercase bronze) → title → gold rule; optional pill link "View all →". `tone="band"` for use on the crimson band. |
| **Upgrade cards** | `.surface-card`, "Upgrade" kicker, name (Fraunces 2rem), latest headline, story count; the count is a huge outlined numeral watermark top-right. |
| **Weekly band** | Latest edition: giant outlined edition number, title, excerpt, gold CTA; two previous editions as `WeeklyCard`s. |
| **Topic cloud** | Pill chips (`border-line`), count in muted; hover → bronze border/text. |

### 8.4 Article components

| Component | Notes |
| --- | --- |
| **Article header** | Centred: up to 3 tag pills → H1 → standfirst → byline row between hairlines (overlapped avatars, linked authors, date, reading time) → (below `xl`) inline share icons. |
| **Hero frame** | `.hero-frame` 16:9, max `64rem`, optional caption. |
| **`ShareBar` ⚡** | Three variants — `rail` (vertical icons, sticky, `xl+`), `inline` (row under byline, `<xl`), `footer` (labelled panel with native **Share…** button where `navigator.share` exists). Networks: X, LinkedIn, Facebook, Reddit, WhatsApp, Telegram, Bluesky, Email, Copy link (with "Link copied" live-region feedback). Icons are inlined single-path SVGs (`icons.ts`); no icon library ships. |
| **`TocSidebar` ⚡** | Sticky "In this article"; current section = last heading above `140px` from viewport top (deterministic; matches anchor scrolling). Bronze left marker on the active item. Below `xl` the collapsible inline `Toc` is used instead. |
| **`SponsorCard` ⚡** | Compact rotating promo. Label **"Sponsored"** (paid, `rel="sponsored noopener noreferrer"`) vs **"EtherWorld"** (house promos). Dots to switch. White logos auto-darken on light theme. Edit slots in [`src/lib/sponsors.ts`](src/lib/sponsors.ts); the first entry always leads. |
| **Most popular** | Numbered sidebar list from `#trending` (current post excluded). |
| **EIP layer** | First plain-text mention of each EIP/ERC becomes a bronze chip linking to EIPsInsight; **"Standards in this story"** shows up to 6 `EipCard`s (label, status chip, title, description, category · year) with live data from `ethereum/EIPs` / `ethereum/ERCs`. |
| **`GatedContent` ⚡** | Members-only posts: free preview → fade → paywall card (lock icon, "This story is for members", *Sign up free* / *Sign in* via Ghost Portal). Signed-in members get the full body swapped in. |
| **`Comments` ⚡** | Ghost's comments widget, mounted under the article. |
| **`AuthorCard`** | Avatar, "Written by", name, 3-line bio. |
| **Related** | "Keep reading" — 3 `StoryCard`s sharing the most specific tag. |

### 8.5 Buttons & controls

| Class | Look | Use |
| --- | --- | --- |
| `.btn-primary` | Crimson fill, white text, faint inner highlight | Subscribe, Sign up, Search |
| `.btn-gold` | Bronze→gold gradient, dark text, warm shadow | The single hero-level CTA |
| `.btn-ghost` | 1px `--line`, transparent-ish; hover → bronze | Secondary |
| Icon buttons | 36–40px circles, `border-line`, hover → bronze | Search, theme, share |
| `.kicker-pill` | Bronze-tinted pill (border + 12% fill), uppercase | Tag pills in hero/article/listing headers |

---

## 9. Page templates

| Page | Structure |
| --- | --- |
| **Home** `/` | Hero carousel → **Editor's picks** (4, from `featured`) → **Latest** (feature + 4) with sticky **Trending** rail + EIPsInsight promo → **Ethereum upgrades** (tinted band) → **Protocol & governance** (ACD/EIP tags) → **Weekly** (crimson band) → **Technology / Ecosystem** two-column lists → **Browse by topic** → footer. Each section skips stories already shown above it. |
| **Article** `/[slug]/` | Header → hero art → 3-col body (rail · reading column · sticky sidebar) → tags → share panel → author card(s) → comments → Keep reading. |
| **Static page** `/[slug]/` | Centred title + prose. |
| **Tag** `/tag/[slug]/` | Glow header: "Topic" pill, huge name, description, story count, gold rule → 3-col card grid → numbered pagination (`/page/N/`, same URLs as Ghost). |
| **Author** `/author/[slug]/` | Same, with avatar, bio, location/links. |
| **Search** `/search/` | Large rounded search field; results as `StoryCard`s. `noindex`. |
| **Subscribe** `/subscribe/` | Centred headline + newsletter form. |
| **404 / error** | Big bronze "404" (Fraunces), copy, Home/Search buttons + latest stories. |

---

## 10. Accessibility

- **Contrast:** all text pairs pass AA (§3.3). Focus ring: 2px bronze outline (`--accent-text`) with 3px offset on every interactive element.
- **Keyboard:** skip-to-content link; dropdowns open on focus; carousel arrow keys + roving tabindex; search opens with `/` or ⌘/Ctrl-K, closes with Esc; TOC and share are real links/buttons.
- **Motion:** see §7. Auto-updating content (carousel, ticker, sponsor rotator) all pause on hover/focus; carousel has an explicit Pause button.
- **Semantics:** one `<h1>` per page (home uses a visually-hidden h1, slides are h2); landmarks (`header`, `nav[aria-label]`, `main`, `aside[aria-label]`, `footer`); decorative SVG/numerals are `aria-hidden`; live regions announce "Link copied" and search status.
- **Touch targets:** icon buttons are 36px (header) / 40px (share); hero-level CTAs (`py-3.5`) are ~48px; the default `.btn` is ~38px — pad it (`py-3`) where it is the main tap target on mobile.
- **Ads:** paid placements are labelled "Sponsored" and marked `rel="sponsored"`.

---

## 11. Do / Don't

**Do**
- Reach for a token; add a new one to *both* themes if you need it.
- Keep one bronze **kicker** above every headline that has a topic.
- Show thumbnails whole, on `.frame`.
- Use `font-display` for headlines, and outlined numerals for rank/count ornaments.
- Keep hover states: ring → bronze, title → bronze, lift ≤ 3px.

**Don't**
- Put text over thumbnails (the art already contains the headline plate).
- Use crimson for text, or bronze for large fills.
- Add a second gold button next to the first.
- Justify prose, or hard-code hex values in components.
- Add motion without a `prefers-reduced-motion` fallback.

---

## 12. Extending the system

| Task | How |
| --- | --- |
| Change the palette | Edit the two token blocks at the top of `globals.css` (light `:root`, dark `[data-theme="dark"]` **and** the media-query copy). Re-run the contrast script in §3.3. |
| Swap the display font | Change `Fraunces(...)` in `layout.tsx` (keep `variable: "--nf-display"`). For the previous site's Baskerville feel try `Libre_Baskerville`. |
| Add / reorder ads | Edit `src/lib/sponsors.ts`. |
| Add a homepage section | Compose `SectionHeader` + `StoryCard/StoryRow/RankRow` in `src/app/page.tsx`; follow §5.2 spacing. |
| Change hero curation | In Ghost: tag posts `#ew-promoted-top` (hero), `#trending` (ticker, Trending, Most popular), mark `featured` (Editor's picks). |
| Change nav / footer links | Ghost Admin → Settings → Navigation (parents `#`, children prefixed `- ` / `[f] `). |
| Adjust Ghost image widths | `GHOST_WIDTHS` in `src/lib/image-loader.ts` — must match the Ghost theme's `image_sizes`. |

---

## 13. Known gaps & next steps

Honest list of what has **not** been done or verified:

- **Browsers:** visually verified in Chrome (desktop 1440, tablet 900, phone 390; light + dark). Not yet checked in Safari/Firefox — watch `backdrop-filter`, `mask-image` (ticker fade), `-webkit-text-stroke`, and `inert`.
- **Light mode** received less visual review than dark; the home hero, article, and sidebar were checked, tag/author headers and Weekly were not compared side-by-side.
- **Ghost Portal / comments UI** are Ghost's own iframes and only partly themed (comments receive the colour scheme and accent; Portal is unstyled by us).
- **Weekly editions** use the generic article layout; a dedicated digest layout (sectioned, with a sticky section nav) is a natural next step.
- **Ad slots** are static config; there's no impression/click tracking or scheduling.
- **Fraunces vs. the old serif:** the headline face is deliberately more expressive than the previous site's Baskerville — a taste call worth confirming with the team.

---

## 14. File map

```
src/app/globals.css            tokens (light/dark), base, component classes, prose, animations
src/app/layout.tsx             fonts, theme-init script, header/ticker/footer, Portal & analytics scripts
src/app/page.tsx               homepage composition
src/app/[slug]/page.tsx        article + static page template (3-column grid)
src/components/                UI (see §8)      icons.ts = inlined brand glyphs
src/lib/ghost.ts               Ghost Content API client (cached, retried, tagged)
src/lib/content.ts             post-HTML processing: link rewriting, EIP linking, headings/TOC
src/lib/eip.ts                 EIP/ERC metadata + EIPsInsight links
src/lib/image-loader.ts        Ghost-backed image loader
src/lib/sponsors.ts            ad / promo slots
src/styles/ghost-cards.css     Ghost's own card stylesheet (bookmarks, galleries, callouts…)
DESIGN.md                      this document
deploy/                        nginx split, systemd unit, runbook
```
