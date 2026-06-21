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
    menu/           Menu page + category/item components
    about/          About page
    contact/        Contact page
  lib/
    data/           menu, testimonials, hours data
    hooks/          useBooking, useScrolled
    context/        BookingContext
```

## Notes

- The "Book a Table" buttons across the site open a global booking modal
  (state managed via `BookingContext` / `useBooking`).
- Forms are front-end only (no backend) and show a success state on submit.
- Images are loaded from Unsplash; `images.unsplash.com` is whitelisted in
  `next.config.js`.
