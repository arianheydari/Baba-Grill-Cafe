# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server at http://localhost:3000
npm run build    # production build
npm run lint     # ESLint via next lint
```

No test suite is configured.

## Architecture

**Next.js 14 App Router** site for a Persian restaurant. Site content (menu, testimonials, hours) is static TypeScript data — no database for content. Bookings POST to `/api/bookings`, which validates and forwards to an n8n webhook. Booking availability rules are runtime data (see below).

### Data layer

`src/lib/data/` holds all content as TypeScript files:
- `menu.ts` — `MenuCategory[]` with `MenuItem[]` items; each category has `id`, `name`, `persianName`, optional `heroImage` and `featuredItemIds`
- `testimonials.ts`, `hours.ts`, `ourStory.ts` — static arrays / story chapter data

Menu tags: `'v'` (vegetarian), `'gf'`, `'spicy'`, `'new'`, `'popular'`.

### Booking modal

Global booking state is managed by `BookingContext` (`src/lib/context/BookingContext.tsx`). `BookingProvider` wraps the root layout. Components open the modal via `useBooking()` → `openModal()`. The modal is rendered once in the root layout (`BookingModal`).

### Booking availability & admin dashboard

Availability rules (`closed` = fully booked day, `limited` = last-bookable-time cutoff) are managed at runtime via the `/admin` dashboard — do **not** hardcode date rules in code.

- `src/lib/booking/availability.ts` — pure helpers; every function takes `rules` as its first argument. `parseAvailabilityRules` validates untrusted rule data.
- `src/lib/booking/availabilityStore.ts` — server-only persistence: Upstash Redis REST (`UPSTASH_REDIS_REST_URL`/`TOKEN` or `KV_REST_API_*`) with a `.data/` JSON file fallback for local dev.
- `GET /api/availability` — public; the modal loads rules via `useAvailabilityRules(isOpen)`. Fails open (empty rules) so bookings never hard-block on storage.
- `/api/bookings` re-checks rules server-side, so closed days are enforced even if the UI is bypassed.
- Admin: `/admin` (dashboard) + `/admin/login`. Auth = `ADMIN_USERNAME`/`ADMIN_PASSWORD` env vars, HMAC-signed cookie (`src/lib/admin/session.ts`, edge-safe Web Crypto), enforced by `src/middleware.ts` for `/admin` and `/api/admin/*`. Rules CRUD via `GET`/`PUT /api/admin/availability`.
- Admin pages render without the public-site chrome — `SiteChrome` (`src/components/layout/SiteChrome.tsx`) hides navbar/footer/CTAs on `/admin` paths.

### Homepage sections (in order)

`Hero` → `OurStoryJourney` → `MenuGrillSection` → `SaffronInterlude` → `FeaturedDishes` → `GalleryStrip` → `Testimonials` → `HoursLocation`

`MenuGrillSection` contains `MenuExplorerPanel` — a 2D interactive category browser with keyboard-navigable tabs (roving `tabindex`). It renders teaser items via `getTeaserItems` (`src/lib/menu/getTeaserItems.ts`), which respects `featuredItemIds` or falls back to the first 4 items. Category links deep-link to `/menu#category-id`.

### Design tokens (Tailwind theme)

Brand colours in `tailwind.config.ts`:
- `baba-black` `#09080A` · `baba-charcoal` `#1A1518` · `baba-burgundy` `#3D1020`
- `baba-gold` `#C4973A` · `baba-gold-light` `#E8C87A` · `baba-cream` `#F0E3C8`

Fonts loaded via `next/font/google`, exposed as CSS variables:
- `font-cormorant` (`--font-cormorant`) — headings / serif display
- `font-nastaliq` (`--font-nastaliq`) — Persian/Farsi text (always `dir="rtl"`)
- `font-inter` (`--font-inter`) — body / UI

### Bilingual section headers

Each homepage section uses a `SectionHeader` component with a Farsi eyebrow (`dir="rtl"`, `font-nastaliq`, `text-baba-gold`) above the English `h2`. The eyebrow text for each section is tracked in `IMPLEMENTATION_DESIGN.md §7`. `طعم اصیل` ("authentic taste") must not be repeated across sections — each gets a unique Farsi line.

### Animation

Framer Motion is used throughout. Common wrappers in `src/components/ui/`: `FadeInUp`, `StaggerContainer`, `PageTransition`. Hero video respects `prefers-reduced-motion` (pauses when reduced motion is set).

### Images

`next/image` with `images.unsplash.com` whitelisted. Local images in `public/images/` use relative paths (e.g. `/images/cold-meze.jpg`).

### Active design work

`IMPLEMENTATION_DESIGN.md` tracks a visual polish pass (homepage rhythm, ember warmth, button unification, hero typography, Manchester Bee mark in hero). Reference it before touching section headers, `Button.tsx`, or homepage layout.
