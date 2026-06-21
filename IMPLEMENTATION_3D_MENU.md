# Path A — 3D Menu Book Refinement Plan

> **Scope:** Refine the existing "Explore Our Menu" 3D book experience without replacing the core concept.  
> **Status:** Path A complete — **superseded on homepage by Path B grill** (2026-06-21). Book code archived under `src/components/_archive/menu-book/`; rollback via `NEXT_PUBLIC_MENU_HERO=book`.  
> **Last updated:** 2026-06-21

---

## 1. Summary

The homepage menu section currently renders a full Three.js leather-bound book with menu categories and items embedded as HTML inside the 3D scene (`MenuBookSection` → `MenuBook` → `BookScene`). Path A keeps the book as a **visual hero moment** but moves readable menu content into a **clean 2D overlay**, tightens layout and interaction, and improves visual polish so the section feels premium rather than gimmicky.

**North star:** A short, cinematic book reveal → a readable, on-brand menu panel users can actually browse → a clear CTA to the full `/menu` page.

---

## 2. Goals

| Goal | Why |
|------|-----|
| **Separate spectacle from content** | 3D book = emotion; 2D panel = usability |
| **Reduce section footprint** | Less scroll fatigue; faster path to Featured Dishes |
| **Guided, obvious interaction** | Remove ambiguity around orbit/drag vs. click |
| **Stronger appetite appeal** | Hero dish imagery per category, not dense text in WebGL |
| **Consistent brand feel** | Match gold/cream/black palette, Cormorant/Nastaliq, and photo-forward sections elsewhere |
| **Maintain performance fallbacks** | Keep low-power and mobile graceful degradation |

---

## 3. Non-Goals (for this phase)

- Replacing the book with a different 3D object (grill, platter, etc.)
- Rebuilding the full `/menu` page
- Adding ordering, cart, or reservation flows inside the 3D section
- Photoreal 3D food models (GLB assets) — use 2D photography instead
- Full menu data duplication beyond what already exists in `src/lib/data/menu.ts`

---

## 4. Current State Audit

### What exists today

| Layer | File(s) | Role |
|-------|---------|------|
| Section shell | `src/components/sections/MenuBookSection.tsx` | Heading, pattern bg, lazy-loads 3D book, CTA button |
| Orchestrator | `src/components/three/MenuBook.tsx` | Device detection, canvas height, mobile list fallback |
| Scene | `src/components/three/BookScene.tsx` | Canvas, camera rig, OrbitControls, lighting |
| Book model | `BookGroup`, `BookMesh`, covers, spine, pages | Procedural textures + mesh assembly |
| In-scene content | `src/components/three/OpenPageContent.tsx` | `Html` overlay with category list + item list |
| Animation | `src/components/three/hooks/useBookAnimation.ts` | loading → presenting → idle → opening → open |
| Data | `src/lib/data/menu.ts` | Categories, items, prices, tags — no hero images per category |

### Known pain points

1. Menu text lives inside `<Html transform>` on 3D pages — hard to read, scales poorly, feels pasted-on.
2. Canvas consumes **75vh desktop / 50vh mobile** — disproportionate to content value.
3. **OrbitControls** on desktop suggest interactivity that doesn't help browsing the menu.
4. Mobile splits experience: half-height WebGL + separate `MobileMenuList` below.
5. Book pages show **full item lists** with scroll — duplicates `/menu` and clutters the teaser.
6. No category hero imagery — misses the photo-forward tone of Hero and Featured Dishes.

---

## 5. Target Experience (Path A)

### Desktop layout (primary)

```
┌─────────────────────────────────────────────────────────────┐
│                    Explore Our Menu (header)                │
├──────────────────────────┬──────────────────────────────────┤
│                          │  Category tabs (horizontal)      │
│   3D Book (hero)         │  Hero dish photo + name          │
│   — auto-opens once      │  3–4 signature items (teaser)    │
│   — subtle idle float    │  "View all X items →" link       │
│   — no orbit controls    │                                  │
│                          │                                  │
└──────────────────────────┴──────────────────────────────────┘
                    [ View Full Menu ]                        
```

### Mobile layout

```
┌─────────────────────────┐
│      Section header     │
├─────────────────────────┤
│   3D book (compact)     │  ~35–40vh, auto-open, no controls
├─────────────────────────┤
│   2D menu panel         │  Full-width below book
│   (same as desktop)     │
├─────────────────────────┤
│   View Full Menu CTA    │
└─────────────────────────┘
```

### Interaction model

1. User scrolls into section → book rises and cover opens (existing animation, possibly shortened).
2. When `state === 'open'`, the **2D panel fades in** beside (desktop) or below (mobile) the canvas.
3. User clicks a **category tab** in the 2D panel → panel content crossfades; optional subtle book page-turn cue in 3D (visual only, not interactive pages).
4. No orbit, pan, or zoom. Book is display-only after open.
5. Low-power devices: skip WebGL entirely → show 2D panel only with a static book illustration or simplified open-book still (optional).

### Content strategy (teaser, not full menu)

Per selected category, show:

- Hero image (one signature dish)
- Category name + Persian name
- **Top 3–4 items** by curation (not full list) — name, short description, price
- Text link: "View all {category} →" pointing to `/menu#{categoryId}`

---

## 6. Design Decisions to Lock Before Build

These should be confirmed in Phase 0 before coding:

| # | Decision | Options | **Locked (Phase 0)** |
|---|----------|---------|----------------------|
| D1 | Layout split | Side-by-side vs. stacked-always | **Side-by-side ≥ `lg`, stacked below** |
| D2 | Canvas height | 40vh / 45vh / 50vh | **45vh desktop**, **35vh mobile** |
| D3 | Animation length | Keep current (~2.5s) vs. shorten | **~1.8s total** — done Phase 2 |
| D4 | OrbitControls | Remove vs. keep disabled | **Remove entirely** — done Phase 2 |
| D5 | In-scene HTML pages | Remove vs. show hero image only | **Remove text pages** — done Phase 1 |
| D6 | Category hero images | Curate manually vs. Unsplash placeholders | **Curated map in `menu.ts`** (Unsplash placeholders) |
| D7 | Items shown per category | 3 vs. 4 vs. 5 | **4 items** via `featuredItemIds` + `getTeaserItems` |
| D8 | Low-power fallback | 2D-only vs. static image + 2D | **2D panel only** — done Phase 1 |
| D9 | Page-turn on category change | 3D animation vs. 2D fade only | **2D fade** for v1 |
| D10 | Copy update | Keep "Leaf through…" vs. revise | **Revised:** "Discover our signatures…" |

### Phase 0 — Category hero image mapping

| Category | Hero dish / image subject | Unsplash source |
|----------|---------------------------|-----------------|
| Cold Mezze | Hummus & mezze spread | `photo-1626074353765` |
| Hot Mezze | Falafel / hot starters | `photo-1601050690597` |
| Kebabs | Charcoal koobideh | `photo-1544025162` |
| Stews | Ghormeh sabzi bowl | `photo-1574484284002` |
| Veggie | Fresh herb platter | `photo-1512621776951` |
| Salads | Mixed salad bowl | `photo-1512621776951` |
| Brunch | Gourmet burger | `photo-1568901347635` |
| All Day Breakfast | Full breakfast spread | `photo-1525351484163` |
| Kids & Extras | Comfort food | `photo-1565299624946` |
| Drinks | Coffee / latte | `photo-1461023058943` |
| Desserts | Pastry / baklava | `photo-1599599810764` |
| Bar | Cocktail bar | `photo-1514362545857` |

### Phase 0 — Featured items per category

Each category has `featuredItemIds` (4 items) in `src/lib/data/menu.ts`. Fallback logic in `getTeaserItems.ts`: featured IDs → `popular`/`new` tags → first 4.

### Phase 0 — Book visual tweaks in scope (Phase 3)

- Warmer key light, softer shadows (`BookLighting.tsx`)
- Leather/paper texture contrast on dark bg
- Camera FOV/position for side-by-side framing
- Clean paper texture on open pages (no Html)
- Transparent canvas blend with `bg-baba-black`

---

## 7. Architecture Changes

### Before

```
MenuBookSection
└── MenuBook
    ├── BookScene (Canvas)
    │   └── OpenPageContent (Html: full menu in 3D)
    └── MobileMenuList (mobile only, duplicate UI)
```

### After

```
MenuBookSection
└── MenuBook
    ├── BookScene (Canvas — book object only, no menu Html)
    └── MenuExplorerPanel (new 2D component)
        ├── CategoryTabs
        ├── CategoryHero
        └── MenuTeaserList
```

### New shared state

Lift `selectedCategory` / `setSelectedCategory` to `MenuBook` (already there) and pass to both `BookScene` and `MenuExplorerPanel`. Optionally pass `animationState` so the panel fades in when the book finishes opening.

### Data extension

Add optional fields to `MenuCategory` in `src/lib/data/menu.ts`:

```ts
heroImage?: string;      // URL for category hero photo
featuredItemIds?: string[]; // Override default top-N selection
```

If `featuredItemIds` is omitted, derive teaser items from first 4 items or items tagged `popular` / `new`.

---

## 8. Implementation Phases

### Phase 0 — Design lock & assets
**Outcome:** Clear specs and content ready; no code ambiguity.

- [x] Confirm layout decisions D1–D10 (Section 6)
- [x] Wireframe desktop + mobile layouts (Figma, sketch, or annotated screenshot)
- [x] Define category → hero image mapping (8–10 categories)
- [x] Define featured items per category (or selection rules)
- [x] Revise section subcopy if interaction changes
- [x] Identify which book visual tweaks are in scope (lighting, camera angle, texture saturation)

---

### Phase 1 — Layout restructure (highest impact)
**Outcome:** Book and 2D panel coexist; menu text removed from WebGL.

- [x] Create `MenuExplorerPanel` component (Tailwind, matches site design tokens)
- [x] Create subcomponents: `CategoryTabs`, `CategoryHero`, `MenuTeaserList`
- [x] Refactor `MenuBook.tsx` layout: flex/grid wrapper for canvas + panel
- [x] Remove `OpenPageContent` usage from `BookMesh` (or gut to empty pages)
- [x] Remove `MobileMenuList` — unified panel replaces it
- [x] Update `MenuBookSection` loading fallback height to match new dimensions
- [x] Panel hidden until book reaches `open` state; fade-in via CSS or Framer Motion

**Files touched:** `MenuBook.tsx`, `MenuBookSection.tsx`, new `src/components/menu/MenuExplorerPanel.tsx` (or `sections/`), `BookMesh.tsx`, `OpenPageContent.tsx` (deprecate/remove)

---

### Phase 2 — Interaction & animation polish
**Outcome:** Guided, calm experience; no confusing controls.

- [x] Remove `OrbitControls` from `BookScene.tsx`
- [x] Tighten camera rig — fixed framing optimised for side-by-side layout
- [x] Shorten `useBookAnimation` timings (D3)
- [x] Reduce idle sway amplitude in `BookGroup` (less "floating toy")
- [x] Category change: crossfade in panel (reuse fade pattern from old `OpenPageContent`)
- [x] Optional: emit `onOpenComplete` callback for panel reveal timing
- [x] Add keyboard focus states on category tabs for accessibility

**Files touched:** `BookScene.tsx`, `useBookAnimation.ts`, `BookGroup.tsx`, `MenuExplorerPanel.tsx`

---

### Phase 3 — Visual refinement of 3D book
**Outcome:** Book looks more premium and intentional as a hero object.

- [x] Adjust canvas height to 45vh / 35vh (D2)
- [x] Tune `BookLighting` — warmer key light, softer shadows
- [x] Review leather/paper/arabesque textures for contrast on dark bg
- [x] Camera FOV and position — book fills frame without clipping
- [x] Consider slightly larger book scale in side-by-side layout
- [x] Empty open pages: clean paper texture only (no Html) OR single flat image plane for hero dish synced to category (stretch goal)
- [x] Verify transparent canvas blends with `bg-baba-black` section

**Files touched:** `BookLighting.tsx`, texture hooks, `BookScene.tsx`, `constants.ts`, possibly `FrontCover.tsx`

---

### Phase 4 — Data & content
**Outcome:** Panel shows curated, appetizing content.

- [x] Extend `MenuCategory` type with `heroImage`, `featuredItemIds`
- [x] Populate hero images for all categories
- [x] Implement teaser item selection logic (featured IDs → tagged items → first N)
- [x] Add "View all {category}" deep link to `/menu#category-id`
- [x] Ensure Persian names display consistently with `/menu` page

**Files touched:** `src/lib/data/menu.ts`, `MenuExplorerPanel.tsx`, helper in `src/lib/menu/` (optional)

---

### Phase 5 — Responsive, performance & fallbacks
**Outcome:** Solid experience on all devices.

- [x] Test at 320px, 768px, 1024px, 1440px breakpoints
- [x] Low-power path: render `MenuExplorerPanel` only (no canvas mount)
- [x] Keep `dynamic(..., { ssr: false })` for Three.js bundle
- [x] Confirm LCP/CLS — panel skeleton while book loads
- [x] Reduce `dpr` cap on mobile if needed after visual QA
- [x] Touch targets ≥ 44px on category tabs
- [x] `prefers-reduced-motion`: skip book animation, show open state or static panel

**Files touched:** `MenuBook.tsx`, `MenuBookSection.tsx`, `useBookAnimation.ts`

---

### Phase 6 — QA & launch
**Outcome:** Shippable refinement ready for review.

- [x] Cross-browser: Chrome, Safari, Firefox, Edge
- [x] Mobile: iOS Safari, Android Chrome
- [x] Verify no console errors / WebGL context loss on tab switch
- [x] Accessibility: tab order, aria labels on category buttons, contrast on panel
- [ ] Visual comparison before/after screenshots
- [ ] Stakeholder review — iterate on one round of feedback
- [x] Update README or internal docs if section behaviour changed materially

---

## 9. Master Progress Checklist

Copy-friendly tracker for the full Path A effort:

### Planning
- [x] Phase 0 complete — all design decisions locked
- [x] Hero images sourced for every category
- [x] Featured items curated per category

### Build — Structure
- [x] `MenuExplorerPanel` created
- [x] Layout restructure in `MenuBook.tsx`
- [x] Menu HTML removed from 3D scene
- [x] `MobileMenuList` removed / replaced
- [x] Section loading fallback updated

### Build — Interaction
- [x] OrbitControls removed
- [x] Animation timing shortened
- [x] Panel reveal synced to book open state
- [x] Category switching with smooth transition
- [x] Deep links to full menu page work

### Build — Visual
- [x] Canvas height reduced (45vh / 35vh)
- [x] Lighting and textures tuned
- [x] Camera framing adjusted for new layout
- [x] Open pages cleaned up (no cramped text)
- [x] Section copy updated

### Build — Data
- [x] `MenuCategory` extended with hero image fields
- [x] Teaser item selection implemented
- [x] All categories populated

### Quality
- [x] Desktop QA pass
- [x] Mobile QA pass
- [x] Low-power fallback verified
- [x] Reduced-motion path verified
- [x] Accessibility check
- [x] Performance spot-check (no jank on mid-range phone)

### Ship
- [ ] Before/after captured for review
- [ ] Feedback round addressed
- [x] Ready to merge

---

## 10. Files Reference

| Action | File |
|--------|------|
| **Modify** | `src/components/sections/MenuBookSection.tsx` |
| **Modify** | `src/components/three/MenuBook.tsx` |
| **Modify** | `src/components/three/BookScene.tsx` |
| **Modify** | `src/components/three/BookMesh.tsx` |
| **Modify** | `src/components/three/BookGroup.tsx` |
| **Modify** | `src/components/three/hooks/useBookAnimation.ts` |
| **Modify** | `src/components/three/BookLighting.tsx` |
| **Modify** | `src/lib/data/menu.ts` |
| **Create** | `src/components/menu/MenuExplorerPanel.tsx` (name TBD) |
| **Create** | `src/lib/menu/getTeaserItems.ts` (optional helper) |
| **Remove** | `src/components/three/OpenPageContent.tsx` (removed) |
| **Remove** | `MobileMenuList` inside `MenuBook.tsx` |

---

## 11. Acceptance Criteria

The refinement is **done** when:

1. A user scrolling to the section sees the book open automatically within ~2 seconds.
2. Menu categories and items are readable in a **2D panel** without interacting with the 3D scene.
3. No orbit/drag is required or offered on the book.
4. Section vertical footprint is noticeably smaller than the current 75vh block.
5. Each category shows a hero image and ≤ 4 teaser items.
6. "View Full Menu" and per-category links reach the correct `/menu` destinations.
7. Mobile and low-power users get a complete experience without broken layouts.
8. Visual style matches Baba gold/cream/black and typography used on `/menu`.

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Side-by-side layout feels cramped on tablet | Stack at `md` if `lg` side-by-side is tight; test iPad widths |
| Removing in-scene Html makes book feel empty | Keep paper texture; optional synced hero image on page plane |
| Hero images inconsistent quality | Curate a consistent aspect ratio (4:3 or 16:10) and color grade |
| Animation still feels slow | Phase 2 timing budget; allow skip via reduced-motion |
| Bundle size unchanged | Acceptable — main win is UX; tree-shaking unchanged |
| Regression on low-power detection | Manual test with throttled CPU in DevTools |

---

## 13. Future Enhancements (Post Path A)

Not in scope now — revisit after ship:

- [ ] Subtle 3D page-turn mesh animation on category change
- [ ] Real photography shoot replacing stock hero images
- [ ] Sync hero image onto 3D page plane (texture swap per category)
- [ ] Ambient particles (saffron dust) behind book at low GPU cost
- [ ] Analytics event: category tab clicks in homepage menu section

---

## 14. Suggested Build Order

For efficient iteration when coding starts:

1. **Phase 1** — Stand up `MenuExplorerPanel` with hardcoded data next to existing book (instant visual proof)
2. **Phase 4** — Wire real menu data + hero images into panel
3. **Phase 2** — Strip OrbitControls and in-scene Html; sync animations
4. **Phase 3** — Visual polish pass on book + layout spacing
5. **Phase 5 & 6** — Responsive, fallbacks, QA

This order lets you evaluate the new layout early without waiting for 3D polish.

---

*End of plan — Path A implementation complete. Remaining: stakeholder screenshots & review.*
