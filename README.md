# Baba Cafe & Grill

A production-quality website for **Baba Cafe & Grill**, a premium Persian cuisine
and grill restaurant in Chorlton-cum-Hardy, Manchester.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript** (strict)
- **Tailwind CSS** (extended theme)
- **Framer Motion** (animations)
- **Lucide React** (icons)
- **next/font/google** (Cormorant Garamond, Noto Nastaliq Urdu, Inter)

No database — all content is served from local TypeScript data files in
`src/lib/data`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run start
```

## Project Structure

```
src/
  app/              App Router pages (home, /menu, /about, /contact)
  components/
    layout/         Navbar, Footer, Logo
    ui/             BookingModal, Button, PersianPattern, SectionDivider, animation wrappers
    sections/       Homepage sections
    menu/           Menu page, MenuExplorerPanel, category/item components
    three/          3D charcoal grill (Three.js / React Three Fiber)
    _archive/       Retired components (Path A book rollback)
    about/          About page
    contact/        Contact page
  lib/
    data/           menu, testimonials, hours data
    hooks/          useBooking, useScrolled, useMenuSectionDevice
    menu/           getTeaserItems helper
    context/        BookingContext
```

## Homepage menu section

The "Explore Our Menu" block combines a **3D Persian charcoal grill (manghal)** with a
**2D menu explorer panel** for readable category browsing:

- Coals ignite on scroll (~1.2s); smoke, embers, and category-synced skewers follow.
- Category tabs show a hero image and up to 4 teaser items per category.
- Links to `/menu#category-id` jump to the matching section on the full menu page.
- **Quality tiers:** high / medium / low based on device; adaptive particle reduction if FPS drops.
- **Fallback** (≤2 CPU cores): 2D panel only with a subtle ember glow — no WebGL.
- **`prefers-reduced-motion`:** instant steady fire, no ignition sequence.
- Loading copy: "Lighting the fire…" (`MenuGrillSkeleton`).
- The Three.js bundle is lazy-loaded (`dynamic`, `ssr: false`).

**Rollback to the archived 3D book:** set `NEXT_PUBLIC_MENU_HERO=book` in `.env.local` (see `.env.example`).

See `IMPLEMENTATION_GRILL.md` for the full build plan and `IMPLEMENTATION_3D_MENU.md` for the archived book path.

## Notes

- The "Book a Table" buttons across the site open a global booking modal
  (state managed via `BookingContext` / `useBooking`).
- Forms are front-end only (no backend) and show a success state on submit.
- Images are loaded from Unsplash; `images.unsplash.com` is whitelisted in
  `next.config.js`.
