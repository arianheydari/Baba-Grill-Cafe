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
    three/          3D menu book (Three.js / React Three Fiber)
    about/          About page
    contact/        Contact page
  lib/
    data/           menu, testimonials, hours data
    hooks/          useBooking, useScrolled, useMenuBookDevice
    menu/           getTeaserItems helper
    context/        BookingContext
```

## Homepage menu section

The "Explore Our Menu" block combines a **3D leather-bound book** (WebGL) with a
**2D menu explorer panel** for readable category browsing:

- Book auto-opens on scroll (~1.8s); the panel fades in when open.
- Category tabs show a hero image and up to 4 teaser items per category.
- Links to `/menu#category-id` jump to the matching section on the full menu page.
- **Low-power devices** (≤2 CPU cores) skip WebGL and show the 2D panel only.
- **`prefers-reduced-motion`** skips the book animation and shows the open state
  immediately.
- The Three.js bundle is lazy-loaded (`dynamic`, `ssr: false`) with a layout
  skeleton to limit CLS.

See `IMPLEMENTATION_3D_MENU.md` for the full refinement plan and checklist.

## Notes

- The "Book a Table" buttons across the site open a global booking modal
  (state managed via `BookingContext` / `useBooking`).
- Forms are front-end only (no backend) and show a success state on submit.
- Images are loaded from Unsplash; `images.unsplash.com` is whitelisted in
  `next.config.js`.
