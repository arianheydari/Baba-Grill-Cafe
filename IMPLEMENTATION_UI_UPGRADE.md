# UI Upgrade — Implementation Plan

> **Scope:** Floating CTA · Mobile Bottom Nav · Menu Category Nav (upgrade) · Dietary Tag Filter · Booking Step Wizard · Trust Signal · Bee Cursor · Page Transition Curtain · Micro-Interactions · Reduced Motion Extensions  
> **Status:** ✅ Complete — all 10 phases shipped  
> **Last updated:** 2026-06-26  
> **No new dependencies required** — all work uses Framer Motion, Tailwind, lucide-react, and GSAP already in the project.

---

## Master Checklist

Use this as the live progress tracker. Check items off as they ship.

### Phase 1 — Hero Trust Signal (30 min)
- [x] Add `⭐ 4.9 · Rated on Google Reviews` line below the CTA in `Hero.tsx`

### Phase 2 — Floating Book CTA (1–2 hrs)
- [x] Create `src/components/ui/FloatingBookCTA.tsx`
- [x] Implement scroll threshold logic (fades in after 20% of viewport height scrolled)
- [x] Desktop style: pill, `bg-baba-gold/90`, semi-transparent, fixed bottom-right
- [x] Mobile: hide the floating pill entirely (mobile bottom nav handles this)
- [x] Add `aria-label`, focus ring, min-h-[44px] touch target
- [x] Register in `src/app/layout.tsx` as a dynamic import (`ssr: false`)
- [x] Smoke test: does not appear on hero; appears on scroll; opens booking modal

### Phase 3 — Mobile Bottom Navigation Bar (2–3 hrs)
- [x] Create `src/components/layout/MobileBottomNav.tsx`
- [x] Four tabs with lucide-react icons: `UtensilsCrossed` (Menu) · `CalendarCheck` (Book) · `Phone` (Call) · `MapPin` (Find Us)
- [x] Tab labels: inter text-[10px] uppercase tracking-widest
- [x] Active tab: gold icon + gold label; inactive: cream/50
- [x] Fixed bottom, full width, `bg-baba-charcoal/95 backdrop-blur-md`
- [x] Gold top-border rule: `border-t border-baba-gold/20`
- [x] Safe-area padding: `pb-[env(safe-area-inset-bottom)]`
- [x] Only visible on mobile: `md:hidden`
- [x] "Book" tab: calls `openModal()` via `useBooking()`
- [x] "Call" tab: `tel:` href using phone number from `src/lib/data/hours.ts`
- [x] "Find Us" tab: scrolls to `#location` or links to `/#location`
- [x] Add to `layout.tsx` inside `<BookingProvider>`, below `<Footer />`
- [x] Add `pb-20 md:pb-0` to `<main>` in `layout.tsx` so content isn't hidden behind the bar
- [x] Hide mobile hamburger icon in `Navbar.tsx` when bottom nav exists (they serve same purpose) — keep Navbar hamburger, or decide: bottom nav replaces drawer on mobile → **decision: keep hamburger for quick links; bottom nav adds direct action shortcuts**
- [x] Smoke test: tabs visible on iOS/Android viewport; Book opens modal; Call dials; Find Us scrolls

### Phase 4 — Sticky Category Navigation Upgrade (1 hr)
> Note: A basic version already exists in `MenuPage.tsx` (lines 68–85) as underline tabs. This phase upgrades it to a pill-style strip with gold rule.

- [x] In `MenuPage.tsx`, restyle the sticky category strip:
  - Container: add `shadow-[0_4px_24px_rgba(0,0,0,0.6)]` for depth
  - Scrollable pill strip: `scrollbar-none` (already `overflow-x-auto`)
  - Each button: change from underline style → pill style: `rounded-full border px-4 py-1.5 font-inter text-xs uppercase tracking-widest transition-all`
  - Active pill: `bg-baba-gold text-baba-black border-baba-gold`
  - Inactive pill: `border-baba-gold/20 text-baba-cream/50 hover:border-baba-gold/50 hover:text-baba-cream`
- [x] Add a thin `border-b border-baba-gold/30` gold rule at the bottom of the sticky container for visual grounding
- [x] Auto-scroll the active pill into view when active category changes (so the strip follows scroll position)
- [x] Smoke test: pill scrolls horizontally; active pill updates as user scrolls down; clicking a pill smooth-scrolls to section

### Phase 5 — Dietary Tag Filtering (2–3 hrs)
- [x] Add `activeFilters: MenuTag[]` state to `MenuPage.tsx`
- [x] Create filter toggle pill bar above the menu sections (below the sticky nav, above the first category):
  - Pills: `All` · `Vegetarian` · `Gluten-Free` · `Spicy` · `Popular` · `New`
  - Multiple selection allowed — clicking `All` clears all filters
  - Active filter pill: filled gold (`bg-baba-gold text-baba-black`)
  - Inactive: outlined (`border-baba-gold/30 text-baba-cream/60`)
  - Each pill shows the tag's colored dot/indicator (matching `MenuItem.tsx` tag styles)
- [x] Pass `activeFilters` down to `MenuCategory.tsx`
- [x] In `MenuCategory.tsx`: filter `category.items` by active tags (item must have at least one matching tag when filter is active)
- [x] When a category has 0 visible items after filtering: show a subtle empty state message ("No items match this filter in this category") or collapse the category — **decision: collapse category entirely to keep the page clean**
- [x] Wrap filtered item lists in `AnimatePresence` so items slide out smoothly when filtered
- [ ] Add item count badge on each filter pill (e.g. "Vegetarian · 14") — optional, adds clarity
- [x] Smoke test: toggling `v` shows only vegetarian items; toggling multiple shows items with any matching tag; `All` resets

### Phase 6 — Micro-Interactions (2–3 hrs)

#### 6a — Dish Card Flip on Hover (FeaturedDishes)
- [x] In `FeaturedDishes.tsx`, convert each `motion.article` to a CSS 3D card with front/back faces
- [x] Front face: current image + tag label (existing design)
- [x] Back face: `bg-baba-charcoal`, gold border top, dish name (large italic), description (full), tag pills (reuse tag pill styles from `MenuItem.tsx`)
- [x] Flip mechanism: CSS `transform-style: preserve-3d`, `backface-visibility: hidden`, `rotateY(180deg)` on hover via Framer `whileHover`
- [x] Flip axis: Y-axis; duration 0.5s with `easeInOut`
- [x] `prefers-reduced-motion`: skip flip, show back content on hover with simple opacity fade instead
- [x] Smoke test: hover flips card; back shows full description; no flicker on fast hover in/out

#### 6b — Menu Category Slight Tilt on Hover (MenuPage / MenuCategory)
- [x] In `MenuCategory.tsx`, wrap the category hero image (if present) in a `motion.div` with `whileHover={{ rotate: 1.5, scale: 1.02 }}`
- [x] Add `transition={{ type: 'spring', stiffness: 300, damping: 20 }}`
- [x] Container: `overflow-hidden` to clip any overflow from tilt
- [x] `prefers-reduced-motion`: skip hover transform entirely
- [x] Smoke test: subtle tilt on hover; no overflow bleed

#### 6c — Star Ratings Count-Up Animation (Testimonials)
- [x] In `Testimonials.tsx`, replace static `Star` icon row with an animated version
- [x] Create a small `AnimatedStars` component: uses `useInView` + `useEffect` to animate from 0 visible stars → `t.rating` stars when the card enters viewport
- [x] Animation: stars fill in left to right, each with a staggered 0.08s delay
- [x] Each star: `initial={{ opacity: 0, scale: 0.5 }}` → `animate={{ opacity: 1, scale: 1 }}`
- [x] Trigger `once: true` — fires once per page load
- [x] `prefers-reduced-motion`: show all stars immediately, no animation
- [x] Smoke test: scrolling into Testimonials section, stars fill in one by one per card

#### 6d — Open/Closed Badge Glow Pulse (HoursLocation)
- [x] Locate the open/closed status badge in `src/components/sections/HoursLocation.tsx`
- [x] Add a soft radial glow behind the badge that pulses (CSS keyframe animation)
- [x] Open state: green glow (`shadow-[0_0_12px_rgba(74,222,128,0.4)]`) pulsing `animate-pulse`
- [x] Closed state: red glow (`shadow-[0_0_12px_rgba(248,113,113,0.3)]`) — softer, no pulse (restaurant is closed; no urgency)
- [x] `prefers-reduced-motion`: static shadow only, no pulse
- [x] Smoke test: inspect at open and closed hours; pulse only fires when open

#### 6e — Price Slide-In on Hover (MenuItem)
- [x] In `MenuItem.tsx`, wrap the `{item.price}` span in a `motion.span`
- [x] `initial={{ x: 8, opacity: 0.6 }}` / `whileHover={{ x: 0, opacity: 1 }}`  
  Add to parent `motion.div`: `whileHover` triggers child via `variants` or direct style
- [x] Price: increase gold intensity on hover: `text-baba-gold` → `text-baba-gold-light` transition
- [x] `prefers-reduced-motion`: skip x translation, just transition color
- [x] Smoke test: hovering a menu item card slides price to the right slightly and brightens it

#### 6f — Section Divider Ornament Rotation on Scroll-Enter
- [x] In `SectionDivider.tsx`, wrap the `<svg>` in a `motion.svg` (or a `motion.div` wrapper)
- [x] Add `whileInView={{ rotate: 360 }}` / `initial={{ rotate: 0 }}` to the central diamond/star path only (not the full SVG — just the `<g>` group containing the diamond)
- [x] `transition={{ duration: 1.2, ease: 'easeOut', once: true }}`
- [x] `viewport={{ once: true, margin: '-20px' }}`
- [x] `prefers-reduced-motion`: skip rotation
- [x] Smoke test: scrolling into any divider shows a graceful spin; fires once

### Phase 7 — Bee Cursor (1–2 hrs)
- [x] Create `src/components/ui/BeeCursor.tsx`
- [x] `'use client'` — uses `useEffect`, `useState`, `useRef`
- [x] Track `mousemove` event, store `{ x, y }` in state
- [x] Apply a **spring lag**: maintain `displayPos` that interpolates toward `mousePos` using `requestAnimationFrame` loop (so bee trails slightly behind cursor — ~8–12px lag factor)
- [x] Render the existing `BeeMark` SVG (imported from `Logo.tsx`) at `size={18}`, positioned with `style={{ left: displayPos.x, top: displayPos.y }}`
- [x] Positioning: `position: fixed`, `pointer-events: none`, `z-index: 9999`, `transform: translate(-50%, -50%)`
- [x] **Hide on touch devices**: check `window.matchMedia('(pointer: coarse)')` on mount; render nothing if true
- [x] **Hide system cursor**: add `cursor: none` to `<html>` element when bee cursor is active; restore on unmount
- [x] **Reduce motion**: if `prefers-reduced-motion: reduce`, do not apply spring lag — bee follows cursor exactly (or disable entirely)
- [x] Add to `layout.tsx` as a dynamic import: `const BeeCursor = dynamic(() => import('@/components/ui/BeeCursor'), { ssr: false })`
- [x] Smoke test: bee follows mouse with slight trail; disappears on mobile; system cursor hidden; no z-index conflicts with modal

### Phase 8 — Page Transition Curtain (2–3 hrs)
- [x] Create `src/components/ui/NavigationCurtain.tsx`
  - `'use client'`
  - Uses `usePathname()` from `next/navigation`
  - On every pathname change: briefly shows a full-screen curtain overlay, then fades out
  - Curtain content: `PersianPattern` (opacity 0.12) + centred `<Image src="/logo.webp" />` (small, ~h-16)
  - Background: `bg-baba-black`
  - `AnimatePresence` controls mount/unmount
  - Entry: `opacity: 0 → 1` over 0.2s; hold 0.3s; exit: `opacity: 1 → 0` over 0.2s (total ~0.7s)
  - Technique: set `showCurtain = true` on pathname change → `useEffect` timer sets it to `false` after 700ms
  - `position: fixed`, `inset: 0`, `z-index: 200` (above everything)
- [x] Update existing `PageTransition.tsx`:
  - Keep the existing `motion.div` page content fade-up (still runs under the curtain)
  - The curtain handles the cinematic "enter" moment; PageTransition handles the content settle
- [x] Add `NavigationCurtain` to `layout.tsx` inside `<BookingProvider>` (needs booking context access for modal state — only show curtain when modal is not open)
- [x] **Do not show curtain** for the very first page load (only show on subsequent navigations)
- [x] `prefers-reduced-motion`: skip the curtain entirely; rely on PageTransition fade only
- [x] Smoke test: navigating from `/` → `/menu` shows curtain briefly; navigating `/menu` → `/about` same; no curtain on first load; no curtain when modal opens

### Phase 9 — Booking Step Wizard (4–6 hrs)
> This is the most complex change. It fully replaces the current single-form `BookingModal.tsx` with a 3-step experience. All existing behaviour (Escape to close, scroll lock, focus trap, corner ornaments, success state) is preserved.

#### 9a — State architecture
- [x] Replace single form state with: `step: 1 | 2 | 3`, `selectedDate: string`, `selectedTime: string`, `partySize: number` (default 2), `occasion: string[]`, `name: string`, `email: string`, `phone: string`, `notes: string`
- [x] Step validation: cannot advance to step 2 unless date + time selected; cannot submit step 3 without name + email + phone

#### 9b — Progress Indicator
- [x] Three numbered dots at the top of the panel (inside the gold border, below the Farsi/English header)
- [x] Dot style: small circles `w-7 h-7`, active = `bg-baba-gold text-baba-black`, completed = gold checkmark, future = `border border-baba-gold/30 text-baba-cream/40`
- [x] Step labels below each dot: "When" · "Who" · "You" — `font-inter text-[9px] uppercase tracking-widest`
- [x] Connecting line between dots: thin `bg-baba-gold/20` line, fills gold on completed segments

#### 9c — Step 1: When
- [x] **Date: Custom calendar grid**
  - Month/year header with `<` `>` navigation arrows (prev/next month)
  - 7-column weekday header row: S M T W T F S — `font-inter text-[10px] text-baba-cream/40`
  - Day grid: each day is a `button` (32×32 gold-tinted on hover, gold fill on select)
  - Past dates: `opacity-30 pointer-events-none`
  - Today: `ring-1 ring-baba-gold/50`
  - Selected date: `bg-baba-gold text-baba-black`
  - No external date-picker library — pure React state (month, year, selectedDay)
- [x] **Time: Slot grid**
  - Display all slots (12:00–22:00, 30-min) as a 4-column grid of small pill buttons
  - Each slot: `border border-baba-gold/20 rounded px-3 py-2 font-inter text-xs`
  - Selected: `bg-baba-gold text-baba-black border-baba-gold`
  - Hover: `border-baba-gold/60`
- [x] "Next →" button: disabled and desaturated until both date + time selected

#### 9d — Step 2: Who
- [x] **Party size stepper**
  - Minus button `–` · large number display · Plus button `+`
  - Range: 1–12; at 12 → show "12+" label
  - Buttons: `w-10 h-10 border border-baba-gold/40 font-cormorant text-xl`; active press: `bg-baba-gold/20`
  - Number: `font-cormorant text-5xl italic text-baba-gold`
- [x] **Occasion checkboxes** (multi-select, all optional)
  - Options: Birthday 🎂 · Anniversary 🥂 · Business Lunch · Other
  - Custom checkbox: square with gold checkmark when active, not native `<input type="checkbox">`
  - Arranged 2×2 grid, or vertical stack on narrow widths
- [x] Back + Next buttons (Next always enabled on step 2 — party size defaults to 2)

#### 9e — Step 3: You
- [x] Three fields: Full Name, Email Address, Phone Number — same `fieldClass` as current modal
- [x] Optional notes textarea (same as current `Special Requests`)
- [x] Submit button: "Reserve Table" — same current gold full-width style
- [x] Back button: returns to step 2 without clearing step 3 data

#### 9f — Step Transitions
- [x] Wrap step content in `AnimatePresence` with slide-left / slide-right motion:
  - Advancing: new step slides in from right (`x: 40 → 0`), old slides out left (`x: 0 → -40`)
  - Going back: new step slides in from left (`x: -40 → 0`), old slides out right
  - Use a `direction: 1 | -1` state to control which way to animate
  - Duration: 0.3s easeInOut

#### 9g — Success State
- [x] Keep existing success state (CheckCircle + thank you message) — shown after step 3 submit
- [x] Auto-close after 3s (unchanged)
- [x] Show booking summary in success state: "Table for [partySize] · [date] at [time]"

#### 9h — Accessibility
- [x] Focus management: on step change, focus the first interactive element of the new step
- [x] Preserve existing focus trap (works at panel level — steps are inside the same panel)
- [ ] All interactive elements keyboard accessible (calendar days navigable with arrow keys — stretch goal, not required for v1)
- [x] ARIA: `aria-current="step"` on active progress dot; `role="group" aria-label="Step 1 of 3: When"` on step content

### Phase 10 — Reduced Motion Extensions (1–2 hrs)
- [x] **OurStoryJourney.tsx** — detect `prefers-reduced-motion: reduce` at component mount:
  - If reduced motion: skip all `ScrollTrigger.create()` calls; render all story beats as a simple vertically stacked layout without pin
  - SVG path draw animation: skip entirely, show the full gold path static
  - Photo reveals: show all photos visible immediately, no clip-path animation
- [x] **SaffronInterlude.tsx / SaffronThreads.tsx** — detect reduced motion:
  - If reduced motion: cancel the WebGL animation loop inside `SaffronParticleEngine`; render a static `bg-baba-burgundy` with the `PersianPattern` only (no particle canvas)
  - The component should expose a `reducedMotion` prop or check the media query internally
- [x] Verify existing reduced motion already works for: Hero video (pause) · Framer Motion `PageTransition` (no change needed — Framer respects `prefers-reduced-motion` globally when configured)
- [x] Add `import { useReducedMotion } from 'framer-motion'` approach where possible — Framer's built-in hook is the cleanest way
- [x] Smoke test: enable OS-level reduced motion → Our Story is a static scroll; Saffron shows static burgundy pattern; Hero video pauses; Bee cursor has no trail; dividers don't spin; stars don't animate; card flip skipped

---

## File Change Summary

| File | Action | Phase |
|------|--------|-------|
| `src/components/sections/Hero.tsx` | Add trust signal below CTA | 1 |
| `src/components/ui/FloatingBookCTA.tsx` | **New** | 2 |
| `src/app/layout.tsx` | Register FloatingBookCTA, MobileBottomNav, NavigationCurtain, BeeCursor; add `pb-20 md:pb-0` to main | 2, 3, 7, 8 |
| `src/components/layout/MobileBottomNav.tsx` | **New** | 3 |
| `src/components/menu/MenuPage.tsx` | Upgrade sticky nav pills; add dietary filter state + pills; pass filters down | 4, 5 |
| `src/components/menu/MenuCategory.tsx` | Accept + apply `activeFilters` prop; `AnimatePresence` on item list | 5 |
| `src/components/sections/FeaturedDishes.tsx` | Card flip on hover | 6a |
| `src/components/menu/MenuCategory.tsx` | Category hero image tilt on hover | 6b |
| `src/components/sections/Testimonials.tsx` | Animated star fill-in | 6c |
| `src/components/sections/HoursLocation.tsx` | Badge glow pulse | 6d |
| `src/components/menu/MenuItem.tsx` | Price slide + brighten on hover | 6e |
| `src/components/ui/SectionDivider.tsx` | Central ornament rotation on scroll-enter | 6f |
| `src/components/ui/BeeCursor.tsx` | **New** | 7 |
| `src/components/ui/NavigationCurtain.tsx` | **New** | 8 |
| `src/components/ui/PageTransition.tsx` | Keep as-is; works alongside curtain | 8 |
| `src/components/ui/BookingModal.tsx` | Full redesign → 3-step wizard | 9 |
| `src/components/sections/OurStoryJourney.tsx` | Reduced motion static fallback | 10 |
| `src/components/sections/SaffronInterlude.tsx` | Reduced motion static fallback | 10 |
| `src/components/SaffronThreads.tsx` | Expose reduced motion kill-switch | 10 |

**New files:** `FloatingBookCTA.tsx` · `MobileBottomNav.tsx` · `NavigationCurtain.tsx` · `BeeCursor.tsx`  
**No new npm packages required.**

---

## Design Decisions (Locked)

| Decision | Choice |
|----------|--------|
| Floating CTA on mobile | Hidden — bottom nav handles booking on mobile |
| Mobile bottom nav vs hamburger drawer | Both kept — hamburger for navigation links; bottom nav for direct actions |
| Dietary filter logic | OR logic — item shown if it matches **any** active filter tag |
| Dietary filter on 0-item categories | Collapse the entire category section |
| Calendar date picker | Custom built — no library; pure React state |
| Booking wizard calendar: unavailability | All slots appear available (front-end only, no backend) |
| Page curtain: first load | No curtain on first page load — only on subsequent navigations |
| Bee cursor: touch devices | Completely hidden; cursor: none not applied on touch |
| Star animation: trigger | Once per page load via `useInView` |
| Card flip back face content | Name (large italic) + description (full) + tag pills |
| Reduced motion: Our Story | Static stacked layout — no pin, no scroll trigger |
| Reduced motion: Saffron | Static burgundy + PersianPattern, canvas hidden |

---

## Acceptance Criteria

This upgrade ships when **all** of the following are true:

1. **Floating CTA:** Invisible on hero; fades in after scrolling; opens modal; hidden on mobile
2. **Mobile bottom nav:** All 4 tabs functional on iOS/Android; Book opens modal; safe-area padding correct; content not hidden behind bar
3. **Menu sticky nav:** Pill style; active pill auto-scrolls into view; clicking pill scrolls to section
4. **Dietary filter:** Toggling tags filters items in real time; animated; multi-select works; All resets
5. **Booking wizard:** 3-step flow works end to end; back/forward navigation preserves filled data; success state shows summary; Escape closes from any step
6. **Trust signal:** `⭐ 4.9` visible in hero below CTA; existing Google reviews section untouched
7. **Bee cursor:** Trails mouse on desktop; hidden on touch; system cursor hidden; no z-index conflicts; works in modal
8. **Page curtain:** Shows on route change (not first load); logo + Persian pattern visible; 0.6–0.7s total; `prefers-reduced-motion` skips it
9. **Micro-interactions:** All 6 effects work; all have `prefers-reduced-motion` fallbacks
10. **Reduced motion:** Our Story and Saffron sections are usable and content-complete without animation

---

## Estimated Timeline

| Phase | Feature | Est. Time |
|-------|---------|-----------|
| 1 | Trust Signal | 30 min |
| 2 | Floating Book CTA | 1–2 hrs |
| 3 | Mobile Bottom Nav | 2–3 hrs |
| 4 | Sticky Category Nav Upgrade | 1 hr |
| 5 | Dietary Tag Filter | 2–3 hrs |
| 6 | Micro-Interactions (all 6) | 2–3 hrs |
| 7 | Bee Cursor | 1–2 hrs |
| 8 | Page Transition Curtain | 2–3 hrs |
| 9 | Booking Step Wizard | 4–6 hrs |
| 10 | Reduced Motion Extensions | 1–2 hrs |
| — | **Total** | **~17–26 hrs** |

---

## Notes & Risks

| Risk | Mitigation |
|------|------------|
| Booking wizard regression — existing focus trap breaks across steps | Keep focus trap at panel level; test Tab cycling at each step boundary |
| Bee cursor causes repaints on scroll | Use `requestAnimationFrame` + `transform` only (not `top`/`left`) for GPU compositing |
| Page curtain flashes on fast connections (content loads before curtain exits) | Set `z-index: 200` on curtain; ensure curtain always covers content for full 700ms |
| Dietary filter hides all items → confusing blank page | Always show the filter pills + a "No items match" empty state fallback |
| Mobile bottom nav conflicts with sticky category nav on `/menu` | Both are separate layers; bottom nav is `fixed bottom-0`; sticky nav is `sticky top-[68px]` — no conflict |
| 3D card flip causes layout jump on Safari | Use `will-change: transform` + `transform-style: preserve-3d` explicitly; test on Safari |
| Our Story GSAP cleanup when reduced motion — may leave pinned styles | Call `ScrollTrigger.killAll()` in the reduced motion path before returning early |
