# Baba Cafe & Grill

A production-quality website for **Baba Cafe & Grill**, a premium Persian cuisine
and grill restaurant in Chorlton-cum-Hardy, Manchester.

## Tech Stack

- **Next.js 16** (App Router and Turbopack) with **React 19**
- **TypeScript 7** (strict) and **ESLint 10**
- **Tailwind CSS 4** (theme in `src/app/globals.css`)
- **Framer Motion 15**, **GSAP 3**, and **PixiJS 8** (animations)
- **Lucide React 1** (icons)
- **next/font/google** (Cormorant Garamond, Noto Nastaliq Urdu, Inter, Cinzel)

Menu, hours and article content live in `src/lib/data`. Admin availability
rules use Redis or a local file. See `.env.example` for configuration.

## Getting Started

Use Node.js 26 LTS and npm. The first build needs access to Google Fonts.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks and production build

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

`typecheck` generates Next.js route types before running TypeScript 7.
The [Next.js ESLint setup](https://nextjs.org/docs/app/api-reference/config/eslint)
uses the `@typescript/native` alias for `tsc` and keeps the TypeScript 6 API
available to the linter. The three ESLint overrides in `package.json` can
be removed when the bundled plugins declare ESLint 10 support.

## Project Structure

```
src/
  proxy.ts          Protects /admin and /api/admin
  app/              App Router pages (home, /menu, /about, /contact)
  components/
    layout/         Navbar, Footer, Logo
    ui/             BookingModal, Button, PersianPattern, SectionDivider, animation wrappers
    sections/       Homepage sections
    menu/           Menu page, MenuExplorerPanel, category/item components
    about/          About page
    contact/        Contact page
  lib/
    data/           menu, testimonials, hours data
    hooks/          useBooking, useScrolled
    menu/           getTeaserItems helper
    context/        BookingContext
```

## Homepage menu section

The "Explore Our Menu" block uses a scroll-driven showcase and switches to
a grid when visitors prefer reduced motion. Links to `/menu#category-id`
jump to the matching section on the full menu page.

## Notes

- The "Book a Table" buttons across the site open a global booking modal
  (state managed via `BookingContext` / `useBooking`).
- Bookings are currently phone-only. See [Restore online booking](RESTORE_ONLINE_BOOKING.md)
  for the switch and n8n configuration.
- The contact form is still front-end only (success state on submit).
- Images are loaded from Unsplash; `images.unsplash.com` is whitelisted in
  `next.config.js`.
