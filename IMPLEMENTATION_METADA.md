# Metadata & Social Preview — Implementation Plan

> **Scope:** Replace the stock Unsplash Open Graph image with a hero snapshot of the live site, centralise metadata, and ship complete SEO + social sharing coverage (Open Graph, Twitter/X, structured data, sitemap, robots).  
> **Status:** Planned  
> **Last updated:** 2026-06-23  
> **Companion docs:** `IMPLEMENTATION_DESIGN.md` (visual identity), `CLAUDE.md` (architecture)

---

## 1. Vision Statement

**"When Baba is shared on WhatsApp, Google, or Instagram, the preview should look exactly like walking up to the restaurant's front door — not a generic stock photo."**

Today, link previews pull a random Unsplash restaurant image. The attached hero screenshot captures the real brand moment: Persepolis-inspired backdrop, the **Baba** wordmark, and the tagline *"Authentic Persian flavours crafted with love in the heart of Manchester."* That image becomes the canonical social preview for the site.

**North star:** Every crawler and social platform receives consistent, accurate metadata — title, description, image, locale, and business facts — from one maintainable source.

---

## 2. Goals & Non-Goals

### Goals

| # | Goal | Detail |
|---|------|--------|
| **G1** | **Hero snapshot as OG image** | Process the user-supplied screenshot into optimised `1200×630` (and supporting sizes) assets served from `/public` |
| **G2** | **Centralised metadata module** | Single `src/lib/metadata/` config consumed by root layout and all pages — no duplicated strings |
| **G3** | **Full Open Graph + Twitter/X** | `og:*` and `twitter:*` tags via Next.js `Metadata` API; `summary_large_image` card |
| **G4** | **Structured data (JSON-LD)** | `Restaurant` / `LocalBusiness` schema with address, hours, cuisine, and contact from `hours.ts` |
| **G5** | **Discoverability files** | `robots.ts`, `sitemap.ts`, optional `manifest.ts` |
| **G6** | **Per-page metadata** | Home, Menu, About, Contact each get tailored title, description, and canonical URL |
| **G7** | **Production URL resolution** | `metadataBase` driven by `NEXT_PUBLIC_SITE_URL` so absolute OG URLs work in dev and prod |

### Non-Goals

- Dynamic OG image generation at request time (`@vercel/og`, Playwright screenshots) — static asset is sufficient for v1
- hreflang / multi-locale metadata (site is English-only; Farsi appears decoratively in UI)
- Google Search Console verification wiring (document placeholder only; keys added at deploy time)
- Analytics, pixel tags, or third-party marketing scripts
- Changing page copy, hero animation, or visual design (metadata-only pass)

---

## 3. Current State Audit

### 3.1 Root layout (`src/app/layout.tsx`)

| Field | Current value | Issue |
|-------|---------------|-------|
| `title` | `Baba Cafe & Grill \| Persian Cuisine Manchester` | ✓ Reasonable; not templated for child pages |
| `description` | Chorlton-focused body copy | ✓ Good base; should be shared constant |
| `keywords` | 4 terms | Deprecated by Google but harmless; keep in config |
| `openGraph.images` | Unsplash URL (`photo-1555396273…`) | **Wrong image** — stock photo, not Baba |
| `openGraph.url` | *(missing)* | No canonical OG URL |
| `twitter` | *(missing)* | No Twitter/X card metadata |
| `metadataBase` | *(missing)* | Relative OG paths won't resolve correctly in prod |
| `robots` / `alternates` | *(missing)* | No index/canonical hints |

### 3.2 Child pages

| Route | Metadata today | Gap |
|-------|----------------|-----|
| `/` | Inherits root only | No dedicated home title pattern |
| `/menu` | `title` + `description` | No OG image override, no canonical |
| `/about` | `title` + `description` | Same |
| `/contact` | `title` + `description` | Same |

### 3.3 Assets & infra

| Item | Status |
|------|--------|
| Favicon (`src/app/icon.png`, `apple-icon.png`) | ✅ Generated via `scripts/generate-favicon.mjs` |
| OG / social preview image | ❌ None local; Unsplash remote |
| `robots.txt` | ❌ Missing |
| `sitemap.xml` | ❌ Missing |
| `manifest.webmanifest` | ❌ Missing |
| `.env.example` | Empty — no `NEXT_PUBLIC_SITE_URL` documented |

### 3.4 Source screenshot (user attachment)

**File:** `assets/…Screenshot_2026-06-23_210539….png` (hero with Persepolis backdrop, **Baba** wordmark, tagline, navbar, Book a Table CTA)

**Usable content for metadata copy:**

- **Brand:** Baba *(hero wordmark)* / Baba Cafe & Grill *(legal/footer name)*
- **Tagline:** Authentic Persian flavours crafted with love in the heart of Manchester
- **Location:** Manchester (Chorlton — from `hours.ts`)
- **Cuisine:** Persian / Iranian

---

## 4. Proposed Metadata Copy

> Stakeholder sign-off recommended before implementation. British spelling (*flavours*) matches existing site copy.

### 4.1 Site-wide defaults

| Key | Proposed value |
|-----|----------------|
| **Site name** | `Baba Cafe & Grill` |
| **Default title** | `Baba \| Authentic Persian Flavours in Manchester` |
| **Title template** | `%s \| Baba Cafe & Grill` *(child pages)* |
| **Default description** | `Experience authentic Persian flavours crafted with love in the heart of Manchester. Slow-cooked khoresh, saffron kebabs, and traditional hospitality at Baba in Chorlton. Book your table today.` |
| **OG title** | `Baba — Authentic Persian Flavours` |
| **OG description** | `Crafted with love in the heart of Manchester. Explore our story, menu, and book your table.` |
| **Locale** | `en_GB` |
| **Keywords** | `Persian restaurant Manchester`, `Iranian food Chorlton`, `authentic Persian food`, `Baba Manchester`, `Persian cuisine`, `kebab Manchester`, `book a table Manchester` |

### 4.2 Per-page overrides

| Route | Title | Description (≤160 chars target) |
|-------|-------|----------------------------------|
| `/` | *(default title — no suffix)* | *(default description)* |
| `/menu` | `Menu` | `Explore Baba's menu — Persian starters, charcoal grills, slow-cooked stews, saffron rice, traditional drinks and desserts.` |
| `/about` | `Our Story` | `The story behind Baba — a Persian kitchen rooted in Chorlton, Manchester. Family, tradition, and authentic Iranian cooking.` |
| `/contact` | `Contact & Location` | `Visit Baba at 579 Barlow Moor Rd, Chorlton. Opening hours, directions, phone, and email — get in touch or book a table.` |

### 4.3 Social card text (may differ from `<title>`)

| Platform | Title | Description |
|----------|-------|-------------|
| **Open Graph** (Facebook, WhatsApp, LinkedIn, iMessage) | `Baba — Authentic Persian Flavours` | `Crafted with love in the heart of Manchester. Explore our story and book your table.` |
| **Twitter/X** (`summary_large_image`) | Same as OG | Same as OG |

All pages share the **same OG image** (hero snapshot) in v1. Page-specific OG images are a future enhancement.

---

## 5. OG Image Pipeline

### 5.1 Target specifications

| Asset | Dimensions | Format | Path | Purpose |
|-------|------------|--------|------|---------|
| Primary OG | **1200 × 630** | WebP + PNG fallback | `/public/og/og-default.webp`, `og-default.png` | Facebook, LinkedIn, WhatsApp, Google |
| Twitter large | 1200 × 630 *(same file)* | — | — | `summary_large_image` |
| Square (optional) | 1200 × 1200 | WebP | `/public/og/og-square.webp` | Instagram link previews, some messengers |

**Safe zone:** Keep **Baba** wordmark and tagline centred; crop 16:9 from the screenshot centre. Platforms may crop edges on mobile — avoid placing critical text in the outer 10%.

### 5.2 Processing steps

1. Copy source screenshot from `assets/` to `scripts/source/og-hero-source.png` (or reference directly).
2. Add `scripts/generate-og-image.mjs` (uses existing `sharp` devDependency):
   - Resize/cover-crop to 1200×630
   - Export WebP (quality ~85) and PNG (lossless fallback for picky crawlers)
   - Optionally sharpen slightly; no heavy filters
3. Add npm script: `"generate:og": "node scripts/generate-og-image.mjs"`
4. Document in this file and `README.md`: re-run after hero visual changes.

### 5.3 Alt text

`Baba Cafe & Grill — Authentic Persian flavours crafted with love in the heart of Manchester`

---

## 6. Architecture

### 6.1 New files

```
src/lib/metadata/
  site.ts          # constants: name, description, keywords, default OG, contact
  defaults.ts      # buildDefaultMetadata(): full Metadata object for root
  pages.ts         # per-route metadata builders
  jsonLd.ts        # Restaurant structured data helper

src/app/
  robots.ts        # allow all, point to sitemap
  sitemap.ts       # static routes: /, /menu, /about, /contact
  manifest.ts      # PWA-lite: name, theme_color, icons (optional v1)

public/og/
  og-default.webp
  og-default.png
  og-square.webp   # optional

scripts/
  generate-og-image.mjs

.env.example       # add NEXT_PUBLIC_SITE_URL
```

### 6.2 `site.ts` — single source of truth

Export typed constants consumed everywhere:

```ts
export const SITE_NAME = 'Baba Cafe & Grill';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export const DEFAULT_TITLE = 'Baba | Authentic Persian Flavours in Manchester';
export const TITLE_TEMPLATE = '%s | Baba Cafe & Grill';
export const DEFAULT_DESCRIPTION = '…';
export const OG_IMAGE = { url: '/og/og-default.webp', width: 1200, height: 630, alt: '…' };
export const TWITTER_HANDLE = '@babamcr'; // confirm or omit if no account
```

Import `contactInfo` and `hours` from `@/lib/data/hours` for JSON-LD — do not duplicate address/phone.

### 6.3 `defaults.ts` — root `Metadata` builder

```ts
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, … } from './site';

export function buildDefaultMetadata(): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: DEFAULT_TITLE, template: TITLE_TEMPLATE },
    description: DEFAULT_DESCRIPTION,
    keywords: […],
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    openGraph: {
      type: 'website',
      locale: 'en_GB',
      siteName: SITE_NAME,
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      url: SITE_URL,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: OG_TITLE,
      description: OG_DESCRIPTION,
      images: [OG_IMAGE.url],
      // site: TWITTER_HANDLE,  // if confirmed
    },
    robots: { index: true, follow: true },
    alternates: { canonical: SITE_URL },
  };
}
```

### 6.4 Layout integration

**`src/app/layout.tsx`**

```ts
export const metadata = buildDefaultMetadata();
```

Remove inline metadata object.

### 6.5 Per-page metadata

Each `page.tsx` exports metadata via a helper:

```ts
// src/app/menu/page.tsx
export const metadata = buildPageMetadata({
  title: 'Menu',
  description: '…',
  path: '/menu',
});
```

`buildPageMetadata` merges page fields with shared OG image, sets `alternates.canonical`, and `openGraph.url`.

### 6.6 JSON-LD structured data

Inject in root layout `<head>` via Next.js pattern:

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(buildRestaurantJsonLd()) }}
/>
```

**Schema type:** [`Restaurant`](https://schema.org/Restaurant) (subtype of `LocalBusiness` + `FoodEstablishment`)

| Property | Source |
|----------|--------|
| `name` | `SITE_NAME` |
| `url` | `SITE_URL` |
| `image` | `${SITE_URL}/og/og-default.webp` |
| `telephone` | `contactInfo.phone` |
| `email` | `contactInfo.email` |
| `address` | Parsed from `contactInfo.address` → `PostalAddress` |
| `geo` | Lat/long from Google Maps *(optional — fetch once, hardcode)* |
| `servesCuisine` | `Persian`, `Iranian` |
| `priceRange` | `££` *(confirm with stakeholder)* |
| `openingHoursSpecification` | Derived from `hours` array |
| `sameAs` | Social profile URLs *(Instagram, Facebook — add when available)* |

---

## 7. Platform Coverage Checklist

After implementation, verify tags resolve correctly (View Source or [opengraph.xyz](https://www.opengraph.xyz/)):

| Platform | Required tags | Notes |
|----------|---------------|-------|
| **Google Search** | `<title>`, `meta description`, canonical, JSON-LD | Submit sitemap in Search Console post-deploy |
| **Facebook / WhatsApp** | `og:title`, `og:description`, `og:image` (≥200×200, rec. 1200×630), `og:url`, `og:type`, `og:site_name` | WhatsApp caches aggressively — use [Sharing Debugger](https://developers.facebook.com/tools/debug/) to refresh |
| **Twitter/X** | `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image` | Image min 300×157, max 4096×4096 |
| **LinkedIn** | Uses OG tags | Same as Facebook |
| **iMessage / Slack** | OG tags | Same image |
| **Apple / Safari** | `apple-icon.png` ✅, `theme-color` ✅ | Already in layout viewport |

---

## 8. Environment & Deployment

### 8.1 Environment variable

```bash
# .env.local / Vercel project settings
NEXT_PUBLIC_SITE_URL=https://www.babamcr.co.uk   # confirm production domain
```

Used for: `metadataBase`, canonical URLs, JSON-LD `url`/`image`, sitemap entries.

### 8.2 Domain confirmation (pre-implementation)

- [ ] Confirm production URL (`babamcr.co.uk` vs subdomain vs Vercel default)
- [ ] Confirm Twitter/X handle (or omit `twitter:site`)
- [ ] Confirm Instagram / Facebook URLs for `sameAs`
- [ ] Confirm `priceRange` and whether phone placeholder `+44 161 000 0000` should ship in schema

---

## 9. Implementation Phases

### Phase 1 — Assets (≈30 min)

- [ ] Add `scripts/generate-og-image.mjs`
- [ ] Process hero screenshot → `public/og/og-default.webp` + `.png`
- [ ] Visual QA: text readable at thumbnail size (~400px wide)

### Phase 2 — Metadata module (≈45 min)

- [ ] Create `src/lib/metadata/site.ts`, `defaults.ts`, `pages.ts`
- [ ] Refactor `layout.tsx` to use `buildDefaultMetadata()`
- [ ] Update `/menu`, `/about`, `/contact` pages with `buildPageMetadata()`
- [ ] Add `NEXT_PUBLIC_SITE_URL` to `.env.example`

### Phase 3 — Discoverability (≈30 min)

- [ ] Add `src/app/robots.ts`
- [ ] Add `src/app/sitemap.ts` (static routes, `lastModified: new Date()` or build time)
- [ ] *(Optional)* Add `src/app/manifest.ts` referencing existing favicons

### Phase 4 — Structured data (≈30 min)

- [ ] Add `jsonLd.ts` + inject in layout
- [ ] Validate with [Google Rich Results Test](https://search.google.com/test/rich-results)

### Phase 5 — Verification (≈30 min)

- [ ] `npm run build` — no metadata warnings
- [ ] Inspect `<head>` on all four routes
- [ ] Test OG preview tools (Facebook Debugger, Twitter Card Validator, opengraph.xyz)
- [ ] Share link in WhatsApp/iMessage and confirm hero image appears
- [ ] Lighthouse SEO audit ≥ 90

---

## 10. Acceptance Criteria

1. **No Unsplash URL** remains in any metadata or structured data field
2. Social share preview shows the **hero snapshot** with Baba wordmark and tagline
3. All pages have unique, descriptive `<title>` and `meta description`
4. `metadataBase` resolves absolute URLs for `og:image` in production
5. `robots.txt` and `sitemap.xml` are served at site root
6. JSON-LD `Restaurant` validates without errors
7. Metadata strings live in **one module** — changing the tagline requires editing a single file
8. `npm run generate:og` reproduces OG assets from source screenshot

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| WhatsApp/Facebook cache old Unsplash image | Use Sharing Debugger "Scrape Again" after deploy |
| Screenshot aspect ratio ≠ 1.91:1 | Centre-crop in `generate-og-image.mjs`; preview crop before committing |
| Hero redesign makes OG stale | Document `generate:og` workflow; tie to design changelog |
| `NEXT_PUBLIC_SITE_URL` unset in prod | Default to localhost only in dev; fail loudly in build CI if missing *(optional strict check)* |
| Brand name inconsistency ("Baba" vs "Baba Cafe & Grill") | Use **Baba** in OG title (matches hero); full legal name in `siteName` and footer |

---

## 12. Future Enhancements (out of scope)

- Per-page OG images (menu hero dish collage, about team photo)
- Dynamic OG via `@vercel/og` Edge route
- `hreflang` if a Farsi locale is added
- Google Business Profile API sync for hours
- `FAQ` / `Menu` structured data on respective pages
- Automated Playwright screenshot on CI for always-fresh previews

---

## 13. Reference — Current vs Target (root layout)

| Field | Current | Target |
|-------|---------|--------|
| OG image | `images.unsplash.com/photo-1555396273…` | `/og/og-default.webp` (hero snapshot) |
| Twitter card | — | `summary_large_image` |
| `metadataBase` | — | `NEXT_PUBLIC_SITE_URL` |
| Canonical | — | `/` (per-page on children) |
| JSON-LD | — | `Restaurant` schema |
| Sitemap | — | `/sitemap.xml` |
| Robots | — | `/robots.txt` |

---

*End of plan — ready for implementation on approval.*
