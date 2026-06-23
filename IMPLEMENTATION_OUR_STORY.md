# Our Story — Unified Scroll Journey

> **Scope:** Merge `AboutTeaser` and `StoryJourney` into one cinematic homepage section — textured background, golden SVG path, four interior photos, and three editorial text beats with one visual-only interlude.  
> **Status:** Planned  
> **Last updated:** 2026-06-23  
> **Companion docs:** `IMPLEMENTATION_DESIGN.md` (homepage rhythm & bilingual headers), `CLAUDE.md` (architecture overview)  
> **Primary files (today):** `src/components/sections/StoryJourney.tsx`, `src/components/sections/AboutTeaser.tsx`, `src/app/page.tsx`, `src/app/globals.css`

---

## 1. Vision Statement

**"One scroll, one story — the golden line leads you from the bar to the calligraphy wall, and the words arrive exactly when the room does."**

Today the homepage tells its story twice: first as a silent image journey (`StoryJourney`), then again as a static text block on the Faravahar background (`AboutTeaser`). This pass fuses them into a single editorial experience immediately after the Hero. The SVG path remains the spine; photography provides place; copy provides meaning.

**North star:** A guest scrolls past the Hero, sees `داستان ما`, watches the gold line draw itself behind staggered interior photos, reads three purposeful text beats at the right moments, pauses on a wordless espresso shot, and lands on the calligraphy finale with the welcome line and “Meet the Team” link — without overlap, without repetition, without breaking nav anchors.

**Emotional targets:** Heritage, craft, warmth, cinematic luxury — never a slideshow, never a wall of text.

---

## 2. Current State (Audit Summary — 2026-06-23)

### What exists today

| Piece | Location | Role |
|-------|----------|------|
| Scroll journey | `StoryJourney.tsx` | Sticky viewport, textured BG (`/Bottom/IMG_7544.PNG`), GSAP `strokeDashoffset` line draw, tall track (`360vh`) with four images, `scrub: 0.5` |
| Our Story copy | `AboutTeaser.tsx` | Farsi eyebrow, English `h2`, four text blocks, IntersectionObserver reveal (`.our-story-reveal`), Faravahar BG, `id="our-story"`, “Meet the Team” CTA |
| Homepage order | `page.tsx` | `Hero` → `StoryJourney` → `AboutTeaser` → `MenuGrillSection` → … |
| Nav anchor | `Navbar.tsx` | `/#our-story` |
| Reveal CSS | `globals.css` | Blur + translateY fade via `.our-story-reveal.is-visible` |

### Problems to solve

| # | Issue | Severity |
|---|-------|----------|
| 1 | Two consecutive “story” sections dilute narrative momentum | High |
| 2 | Images and copy are disconnected — line decorates, text explains elsewhere | High |
| 3 | `AboutTeaser` IntersectionObserver reveals are not synced with scroll journey or SVG line | Medium |
| 4 | Faravahar background competes visually with calligraphy wall photo | Low–Medium |
| 5 | `IMPLEMENTATION_DESIGN.md` homepage rhythm table is stale (missing `StoryJourney`, `SaffronInterlude`) | Low (doc only) |

### What to preserve

| Asset / behaviour | Notes |
|-------------------|-------|
| SVG path data | `M118.5 0.5H701.5V266.5L0.5 273.5V564.5H797.5V845.5` — unchanged |
| `scrub: 0.5` | Cinematic catch-up; do not remove |
| Z-index stack | BG `z-0` → line `z-10` → content `z-20` |
| `id="our-story"` + `scroll-mt-*` | Navbar deep-link must keep working |
| Farsi eyebrow `داستان ما` | Unique per `IMPLEMENTATION_DESIGN.md` §3.1 — retain |
| `prefers-reduced-motion` | Line fully drawn; text visible; no scrub dependency for comprehension |
| `@gsap/react` `useGSAP` scope cleanup | Prevent ScrollTrigger leaks |

---

## 3. Goals & Non-Goals

### Goals

| # | Goal |
|---|------|
| **G1** | Single merged section replacing both `StoryJourney` and `AboutTeaser` on the homepage |
| **G2** | **3 text beats + 1 visual-only beat** — editorial rhythm, no thin chapters |
| **G3** | SVG line draws smoothly in lockstep with scroll and content movement |
| **G4** | Zero image overlap at any breakpoint (extend tall-track pattern) |
| **G5** | Professional asymmetric layout on desktop; clean stack on mobile |
| **G6** | Preserve typography hierarchy from `AboutTeaser` (Cormorant emotional / Inter body) |
| **G7** | Scroll-synced text reveals (GSAP), not a separate IntersectionObserver |
| **G8** | Closing CTA (“Meet the Team” → `/about`) at journey end |

### Non-Goals

- Rewriting core brand copy (relocate and merge only — see §5)
- Changing SVG path geometry or switching animation library
- Adding new photography or replacing `/Bottom/*` assets
- Faravahar background (`/Our story.png`) — retired from homepage
- New `/about` page content
- Parallax on background texture beyond existing sticky cover
- Audio, video, or 3D

---

## 4. Narrative Architecture

### 4.1 Chapter model (5 stops, 3 text beats + 1 visual-only)

The scroll track contains **five vertical stops**. Each stop occupies roughly one viewport of travel in the tall inner track (~`85–95vh` gap between anchors). Only one primary focal pair (image + text) or one hero image (visual-only) should dominate the sticky viewport at a time.

```
Stop 0 — INTRO (text only)
  ├─ داستان ما  (Farsi eyebrow, rtl, font-nastaliq, text-baba-gold)
  ├─ Our Story  (h2, font-cormorant italic, text-baba-cream)
  └─ Optional gold rule (hr, border-baba-gold/40)
  No image. Line begins drawing from top of path.

Stop 1 — TEXT BEAT A + IMAGE (bar)
  ├─ Image: /Bottom/IMG_7524.PNG  (bar, beer taps)
  └─ Copy: “Baba means father…” paragraph (Cormorant italic)

Stop 2 — TEXT BEAT B + IMAGE (coffee)
  ├─ Image: /Bottom/IMG_7541.PNG  (coffee beans, syrups)
  └─ Copy: MERGED middle body paragraphs (Inter) — see §5.2

Stop 3 — VISUAL-ONLY (espresso)
  └─ Image: /Bottom/IMG_7542.PNG  (Faema machine) — no accompanying paragraph
  Purpose: craft / precision breath between hospitality copy and heritage finale.
  Line continues behind image; slight scale emphasis acceptable.

Stop 4 — TEXT BEAT C + IMAGE (calligraphy) + CTA
  ├─ Image: /Bottom/IMG_7543.PNG  (gold calligraphy wall)
  ├─ Copy: “Welcome to Baba — where every meal is served with heart.” (Cormorant, text-baba-gold-light)
  └─ CTA: “Meet the Team” link → /about (reuse AboutTeaser markup)
```

### 4.2 Thematic pairing rationale

| Stop | Image speaks | Text speaks | Why together |
|------|--------------|-------------|--------------|
| 1 Bar | Drinks, gathering, energy | Baba = father, tradition, generosity | Name + welcome ritual |
| 2 Coffee | Morning craft, sourcing | Flavours + family hospitality (merged) | Food philosophy + how guests are treated |
| 3 Espresso | Precision, standards | *(none)* | Visual punctuation — “we care about the details” |
| 4 Calligraphy | Persian identity, art | Welcome closing line | Heritage lands the emotional close |

### 4.3 Desktop layout (≥ `md`)

Alternate image/text sides per chapter for magazine rhythm. Text blocks sit in a **readable column** (`max-w-md` / `max-w-lg`), never wider than image frames.

```
Stop 0:  centred intro block, upper-third of viewport
Stop 1:  image LEFT (~42%)  |  text RIGHT (~45%)
Stop 2:  text LEFT            |  image RIGHT  (flip)
Stop 3:  image CENTRED (~55%) — visual-only, slightly larger
Stop 4:  image RIGHT          |  text + CTA LEFT
```

**Text scrim:** Each text block gets a local backdrop — `bg-baba-black/50 backdrop-blur-sm` or a narrow gradient fade — not a full-section overlay. Keeps texture visible while preserving WCAG contrast.

**Image tilt (retain from current journey):** Apply subtle rotation on 1–2 chapters only (`±1.5°`–`2.5°`). Espresso (visual-only) stays straight for gravitas.

### 4.4 Mobile layout (`< md`)

Single column inside each stop:

```
Stop 0:  centred header
Stop 1–2, 4:  image first (full width ~88vw, centred), text below with 1.5rem gap
Stop 3:  centred espresso image, generous vertical margin — hero moment
```

No side-by-side at mobile. Reduce image `maxWidth` caps; maintain aspect ratios from source photos (do not force orientation changes).

---

## 5. Content Specification

### 5.1 Copy source (from `AboutTeaser.tsx` — relocate verbatim unless noted)

**Eyebrow + title (Stop 0)**
- Farsi: `داستان ما`
- English: `Our Story`

**Text Beat A (Stop 1)** — Cormorant italic, `text-baba-cream`, gold emphasis on “Baba”:
> The word **Baba** means father—a symbol of family, tradition, and generosity. Inspired by the warmth of Persian hospitality, Baba was created to bring people together over great food and memorable experiences.

**Text Beat B (Stop 2)** — Inter, `text-baba-cream/85`, **merged from two existing paragraphs**:
> Our journey is rooted in a passion for sharing the rich flavours of Persian and Mediterranean cuisine. Drawing inspiration from recipes passed down through generations, we combine traditional ingredients, fresh produce, and modern cooking to create dishes that feel both familiar and exciting. At Baba, every guest is welcomed like family. Whether you're joining us for breakfast, brunch, lunch, or dinner, our goal is simple: to serve honest food, warm hospitality, and create a place where friends and families can gather, relax, and enjoy time together.

**Text Beat C (Stop 4)** — Cormorant italic, `text-baba-gold-light`, top border optional:
> Welcome to Baba — where every meal is served with heart.

**CTA (Stop 4)**
- Label: `Meet the Team`
- Href: `/about`
- Style: reuse existing uppercase tracking link + arrow hover from `AboutTeaser`

### 5.2 Merge decision log

The two middle `BODY_PARAGRAPHS` become **one beat** because:
- Each alone is ~2 sentences — thin next to a full-bleed photo
- Together they form a complete “food + family” thought without adding a fifth text block
- Frees Stop 3 for the visual-only espresso beat

No copywriting changes beyond joining with a space. If line length feels heavy on mobile, acceptable follow-up (out of scope): split into two `<p>` tags inside the same beat container with `space-y-4`.

---

## 6. Visual & Layer Stack

```
┌───────────────────────────────────────────── sticky viewport (100vh)
│  z-0   Textured BG image (IMG_7544.PNG) + light gradient scrim
│  z-10  SVG path (gold glow filter + drop-shadow)
│  z-20  Scroll track (images + text blocks + intro + CTA)
│         └─ transforms via GSAP translateY on track
└─────────────────────────────────────────────
```

**Rule:** Line always renders **behind** photos and text (`z-10` vs `z-20`). Text panels may sit beside images but both remain above the line.

**Background:** Same asset, `object-cover object-center`, sticky — does not scroll with track. Optional: very subtle `object-position` shift tied to scroll (non-goal for v1; only if it does not fight line sync).

---

## 7. Animation System (GSAP + ScrollTrigger)

### 7.1 Principles

1. **One scroll driver** — a single `scrollTrigger` config object shared across line draw, track movement, and text reveals.
2. **`scrub: 0.5`** on all scrubbed tweens — unified cinematic lag.
3. **`useGSAP({ scope: sectionRef })`** — all triggers created inside scope for automatic teardown.
4. **No Framer Motion** in this section — avoid competing scroll logic (AboutTeaser uses Framer for header; drop in favour of GSAP).
5. **No IntersectionObserver** for text — scroll progress is the single source of truth.

### 7.2 Master timeline mapping

Assume section scroll progress `p` ∈ `[0, 1]`.

| Progress range | Line draw % | Track position | Content |
|----------------|-------------|----------------|---------|
| `0.00 – 0.12` | 0 → 12% | Intro visible, fade in | Stop 0 |
| `0.10 – 0.28` | 12 → 35% | Stop 1 centred in viewport | Beat A + bar |
| `0.26 – 0.48` | 35 → 58% | Stop 2 | Beat B + coffee |
| `0.46 – 0.68` | 58 → 78% | Stop 3 | Espresso visual-only |
| `0.66 – 1.00` | 78 → 100% | Stop 4 | Beat C + calligraphy + CTA |

Ranges overlap slightly (~2%) for crossfade handoff — prevents flicker between stops.

### 7.3 Line animation (unchanged core)

```ts
const length = path.getTotalLength();
gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: scrollConfig });
```

- Stroke: `#C4973A` (`baba-gold`)
- `strokeWidth: 3`, round caps/joins
- SVG filter glow + Tailwind `drop-shadow` — keep both

### 7.4 Track animation (extend current)

```ts
gsap.to(track, {
  y: () => -(track.scrollHeight - window.innerHeight),
  ease: 'none',
  scrollTrigger: scrollConfig,
});
```

**Track height:** Increase from `360vh` to approximately **`440–480vh`** to accommodate five stops (intro + 4 chapters) with comfortable gaps. Tune after layout pass — target **no overlap** at largest desktop + smallest mobile.

### 7.5 Text reveal animation (new — replace `.our-story-reveal`)

Per text block, drive with scroll-linked tween or timeline labels:

| Property | From | To | Ease |
|----------|------|-----|------|
| `opacity` | `0` | `1` | `power2.out` (scrubbed) |
| `y` | `32px` | `0` | same |
| `filter` blur | `8px` | `0` | same |

- Intro (Stop 0): visible earliest, fades before Stop 1 dominates (optional opacity down to `0.3` or `0` as bar enters)
- Beat A/B/C: each animates in during its progress window, holds, then optionally softens as next stop approaches
- Visual-only stop: no text tween

**Reduced motion:** `gsap.set` all text to final state; line fully drawn; track position still reachable via scroll (no forced pin).

### 7.6 Resize handling

On `ScrollTrigger.refresh()` (resize / orientation):
- Recalculate `track.scrollHeight` and path length
- Debounce via `ScrollTrigger.addEventListener('refreshInit')` if needed

---

## 8. Section Dimensions & Homepage Rhythm

### 8.1 Outer section height

Current: `h-[min(520vh,4200px)]`

**Proposed:** `h-[min(580vh,4800px)]` (tune in implementation)

Formula guidance: `sectionHeight ≈ trackHeight + 100vh` so the final stop can fully settle before the next homepage section.

### 8.2 Updated homepage order (after merge)

```
Hero
OurStoryJourney   ← merged component (name TBD)
MenuGrillSection
SaffronInterlude
SectionDivider
FeaturedDishes
GalleryStrip
…
```

`AboutTeaser` removed from `page.tsx`. `GalleryStrip` still uses `/Bottom/IMG_7524–7543` — **acceptable duplication** for now (gallery is a horizontal strip; our story is editorial). Future optional pass: dedupe gallery assets.

### 8.3 Divider / background rhythm

Merged section uses textured dark BG end-to-end — no `SectionDivider` immediately after Hero. Next section (`MenuGrillSection`, `baba-black`) provides natural transition.

Update `IMPLEMENTATION_DESIGN.md` §3.2 table when implementing.

---

## 9. File Plan

### 9.1 Create / rename

| Action | File | Notes |
|--------|------|-------|
| **Rename + expand** | `src/components/sections/OurStoryJourney.tsx` | Preferred final name (or keep `StoryJourney.tsx` — pick one, delete the other) |
| **Data optional** | `src/lib/data/ourStory.ts` | Export `STORY_CHAPTERS` array (image, copy, layout side, rotate, track offset) — keeps JSX clean |

### 9.2 Modify

| File | Change |
|------|--------|
| `src/app/page.tsx` | Remove `AboutTeaser` import; single merged section after `Hero` |
| `src/app/globals.css` | Deprecate `.our-story-reveal` if unused; or repurpose as reduced-motion fallback classes |
| `CLAUDE.md` | Update homepage section order |
| `IMPLEMENTATION_DESIGN.md` | Mark `AboutTeaser` retired; note `داستان ما` now lives in merged section |

### 9.3 Delete / archive

| File | Action |
|------|--------|
| `src/components/sections/AboutTeaser.tsx` | Delete after merge verified |
| `public/Our story.png` | Keep in repo (may be used elsewhere) — remove only from homepage |

### 9.4 Unchanged

| File | Reason |
|------|--------|
| `src/components/layout/Navbar.tsx` | `/#our-story` still valid via `id` on merged section |
| `package.json` | `@gsap/react` already installed |

---

## 10. Data Model Sketch (for implementation)

```ts
type StoryChapter =
  | {
      kind: 'intro';
      id: 'intro';
      trackTop: string; // e.g. '4vh'
    }
  | {
      kind: 'paired';
      id: 'baba' | 'journey' | 'welcome';
      image: { src; alt; aspectRatio; rotate? };
      copy: { html or paragraphs; typography variant };
      layout: 'image-left' | 'image-right';
      trackTop: string;
    }
  | {
      kind: 'visual';
      id: 'espresso';
      image: { src; alt; aspectRatio };
      trackTop: string;
    };
```

Implement as a const array — no CMS.

---

## 11. Accessibility

| Requirement | Approach |
|-------------|----------|
| Section label | `aria-label="Our story"` or visible `h2` |
| Images | Descriptive `alt` from current `StoryJourney` / `GalleryStrip` |
| Decorative BG | `alt=""` + `aria-hidden` |
| SVG line | `aria-hidden` |
| CTA | Visible focus ring; link text unchanged |
| Motion | `prefers-reduced-motion` path per §7.5 |
| Reading order | DOM order: intro → beat A → beat B → visual → beat C (matches scroll narrative) |

---

## 12. Performance Notes

- `priority` on textured BG only (above fold after Hero)
- Chapter images: `loading="lazy"` except first paired image if in initial viewport
- `will-change: transform` on track only
- `unoptimized` on local PNGs — acceptable (existing pattern)
- Single ScrollTrigger instance preferred over five separate triggers
- Call `ScrollTrigger.refresh()` once after fonts load if text height shifts

---

## 13. Implementation Phases

### Phase 1 — Structure (no animation polish)
- [ ] Create `STORY_CHAPTERS` data with five stops and merged copy
- [ ] Build static layout in tall track — images + text blocks, alternating desktop / stacked mobile
- [ ] Verify zero overlap at `320px`, `768px`, `1280px` widths
- [ ] Add `id="our-story"` and `scroll-mt-28 md:scroll-mt-32`

### Phase 2 — GSAP scroll spine
- [ ] Wire path `strokeDashoffset` + track `translateY` to shared `scrollConfig`
- [ ] Tune `TRACK_HEIGHT_VH` and outer section height
- [ ] Confirm line passes **behind** images at every stop

### Phase 3 — Text reveals
- [ ] Replace IntersectionObserver with scroll-scrubbed opacity / y / blur per beat
- [ ] Intro fade-in / fade-out handoff to Stop 1
- [ ] CTA visible by `p ≥ 0.85`

### Phase 4 — Homepage integration & cleanup
- [ ] Update `page.tsx` — remove `AboutTeaser`
- [ ] Delete `AboutTeaser.tsx`
- [ ] Update `CLAUDE.md`, `IMPLEMENTATION_DESIGN.md`
- [ ] Remove dead `.our-story-reveal` CSS if fully migrated

### Phase 5 — QA
- [ ] Manual scroll test: line smoothness, no jank, no overlap
- [ ] `/#our-story` nav from Navbar
- [ ] `prefers-reduced-motion` OS setting
- [ ] iOS Safari + Chrome Android touch scroll
- [ ] `npm run lint` + `npm run build`

---

## 14. Test Checklist

| # | Test | Pass criteria |
|---|------|---------------|
| T1 | Line draw | Progresses top → bottom, glow visible, no dash pop |
| T2 | Scrub feel | `0.5` lag feels smooth, not sluggish |
| T3 | Image overlap | No two images obscure each other |
| T4 | Text readability | All beats readable on textured BG |
| T5 | Visual-only stop | Espresso chapter has no text; still feels intentional |
| T6 | CTA | “Meet the Team” navigates to `/about` |
| T7 | Anchor | `/#our-story` lands with correct offset below navbar |
| T8 | Reduced motion | Full story comprehensible without animation |
| T9 | Resize | No permanent layout break after rotation |
| T10 | Build | Production build passes |

---

## 15. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Merged paragraph too long on mobile | Two `<p>` inside one beat; tighten `max-w` |
| Track height miscalculation → overlap returns | Phase 1 static QA before animation |
| Text reveals fight scroll scrub | Single timeline with overlapping windows, not independent observers |
| GalleryStrip repeats same photos | Accept for v1; note in design doc |
| Scroll length feels long | Tune section height down after QA; do not sacrifice spacing |

---

## 16. Open Questions (resolve before coding)

| # | Question | Recommendation |
|---|----------|----------------|
| Q1 | Final component name: `OurStoryJourney` vs `StoryJourney`? | `OurStoryJourney` — clearer intent |
| Q2 | Should intro (Stop 0) scroll away or remain pinned briefly? | Scroll away with track — keeps one mechanism |
| Q3 | GalleryStrip dedupe later? | Defer — out of scope |

---

## 17. Success Criteria

The merge is complete when:

1. Homepage has **one** story section after Hero containing all former `AboutTeaser` copy (merged middle paragraphs) and all four `/Bottom/` photos.
2. SVG line draws smoothly with `scrub: 0.5` and sits behind content.
3. Three text beats + one visual-only espresso stop are legible and non-overlapping.
4. `AboutTeaser` is removed; `/#our-story` still works.
5. Lint and build pass.

---

*End of plan — ready for implementation approval.*
