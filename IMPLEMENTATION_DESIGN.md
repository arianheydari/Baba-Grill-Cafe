# Design Polish — Visual Identity & Homepage Rhythm

> **Scope:** Refine bilingual section headers, homepage scroll rhythm, warm ember accents, subtle Manchester Bee branding, hero typography on mobile, and unified CTA button styling — **2D/CSS only**.  
> **Status:** Planned  
> **Last updated:** 2026-06-22  
> **Companion docs:** `IMPLEMENTATION_GRILL.md` (3D grill — **out of scope**), `IMPLEMENTATION_3D_MENU.md` (archived book — **out of scope**)

---

## 1. Vision Statement

**"Every section speaks its own language — but the whole room feels like one evening at Baba."**

The site already has a cohesive dark gold-and-cream palette, strong typography pairing (Cormorant + Nastaliq + Inter), and a cinematic hero video. This pass removes repetitive decorative copy, establishes a deliberate scroll rhythm, adds a whisper of charcoal warmth beyond flat gold, surfaces the Manchester Bee as a subtle identity mark, and aligns interactive elements so the UI reads as one designed system — not a collection of individually styled blocks.

**North star:** Scroll the homepage once → each section feels distinct in voice, unified in craft, warm in atmosphere, and polished on a phone.

**Emotional targets:** Intentionality, warmth, local pride (Manchester), Persian hospitality — never template-like or over-designed.

---

## 2. Goals & Non-Goals

### Goals

| # | Goal | Detail |
|---|------|--------|
| **4** | **Unique Persian accents** | One purposeful Farsi line per homepage section; no repeated `طعم اصیل` as a generic eyebrow |
| **5** | **Professional scroll rhythm** | Consistent background alternation, spacing scale, and divider rules across the homepage |
| **6** | **Ember warmth** | Subtle saffron/ember glow in 1–2 key moments — candlelight, not neon |
| **7** | **Subtle Bee mark** | Manchester worker bee visible in the hero as a quiet local-identity cue |
| **13** | **Mobile hero type** | "Baba" scales gracefully on small viewports; tagline + CTA remain reachable |
| **14** | **Button system** | All primary CTAs share one component, sizing, hover, and focus behaviour |

### Non-Goals

- Restoring or integrating 3D grill, 3D book, or any WebGL hero
- Replacing stock photography (separate future pass)
- New pages, menu data changes, or booking flow logic
- Audio, animation-heavy effects, or parallax
- Rebuilding the Navbar, Footer layout, or `/menu` page structure
- Large copy rewrites beyond Persian eyebrow lines and one optional hero micro-tagline

---

## 3. Current State Audit

### 3.1 Persian eyebrow duplication

| Location | Current Farsi | Issue |
|----------|---------------|-------|
| `Hero.tsx` | `خوش آمدید` | ✓ Unique — keep |
| `MenuGrillSection.tsx` | `طعم اصیل` | Duplicated |
| `OurStoryJourney.tsx` | `داستان ما` | ✓ Unique — keep (merged scroll journey; replaces retired `AboutTeaser`) |
| `FeaturedDishes.tsx` | `طعم اصیل` | Duplicated |
| `Testimonials.tsx` | *(none)* | Missing bilingual layer |
| `HoursLocation.tsx` | *(none)* | Missing bilingual layer |
| `Footer.tsx` | `طعم اصیل` | Third repeat — demote or relocate |

**Problem:** `طعم اصیل` ("authentic taste") appears three times and functions as filler rather than wayfinding. Sections that lack any Farsi line feel visually disconnected from Hero and About.

### 3.2 Homepage rhythm (today)

```
Section              Background        Divider above   Divider below   Vertical pad
─────────────────────────────────────────────────────────────────────────────────
Hero                 video + gradient  —               ✓               min-h-screen
OurStoryJourney      textured dark BG  —               ✓               ~580vh scroll
MenuGrillSection     baba-black        ✓               ✓               py-16–24
FeaturedDishes       baba-black        ✓               ✗               py-20–28
GalleryStrip         baba-black        ✗               ✓               (none — h-64)
Testimonials         baba-burgundy     ✓               ✗               py-20–28
HoursLocation        baba-charcoal     ✗               —               py-20–28
Footer               baba-black        —               —               py-14
```

**Problems:**
- Featured → Gallery shares the same `baba-black` with no transition cue — two blocks blur together
- Gallery is a full-bleed interlude with no header and inconsistent padding vs neighbours
- Divider usage is arbitrary (present in some gaps, absent in others)
- Two consecutive `baba-charcoal` sections possible if Testimonials → Hours feels flat (burgundy helps, but Hours lacks a divider cap)

### 3.3 Ember / warmth gap

Palette today: `baba-black`, `baba-charcoal`, `baba-gold`, `baba-cream`, `baba-burgundy`. All warmth comes from gold text and borders. Nothing suggests fire, charcoal, or saffron glow — a missed brand cue for a **Grill** restaurant, especially without the 3D manghal.

### 3.4 Bee mark visibility

`BeeMark` exists in `Logo.tsx` (Navbar, Footer, mobile drawer, About page body). The hero — the highest-traffic brand moment — shows only wordmark text (`Baba` / `Cafe & Grill`) with no bee. The Manchester × Persian story is buried on `/about`.

### 3.5 Hero typography

Current scale: `text-8xl` (mobile) → `md:text-[10rem]` (desktop). On ~375px viewports the wordmark dominates; tagline and "Book a Table" can sit tight against the fold or below it depending on safe-area and video crop.

### 3.6 Button inconsistency

| Location | Implementation | Notable differences |
|----------|----------------|---------------------|
| `Hero.tsx` | Raw `<motion.button>` | `px-10 py-4 text-xl`; no `Button` component; no outline variant |
| `HoursLocation.tsx` | Raw `<button>` | `px-8 py-3 text-lg`; matches solid styling manually |
| `Navbar.tsx` | Raw `<button>` | Outline only; different hover (fill vs scale) |
| `Navbar` mobile drawer | Raw `<button>` | Full-width solid |
| `BookingModal.tsx` | Raw `<button>` | Full-width submit |
| `FeaturedDishes`, `MenuGrillSection`, `MenuPage`, `AboutPage` | `<Button>` | Shared motion + variants ✓ |

**Problem:** Primary actions look like the same brand in screenshots but behave and measure differently in code — especially Hero vs everywhere else.

---

## 4. Design Decisions (lock in Phase 0)

### 4.1 Persian eyebrow map — homepage

Each section gets **one** Farsi line that relates to its content. English `h2` stays as today unless noted.

| Section | Proposed Farsi | Transliteration / meaning | English `h2` (unchanged) |
|---------|----------------|---------------------------|--------------------------|
| Hero | `خوش آمدید` | Khosh āmadid — Welcome | *(wordmark — no h2)* |
| Menu | `منوی ما` | Menu-ye mā — Our menu | Explore Our Menu |
| About / Our story | `داستان ما` | Dāstān-e mā — Our story | Our Story |
| Featured dishes | `غذاهای محبوب` | Ghazāhā-ye mahboob — Beloved dishes | Signature Dishes |
| Testimonials | `نظرات مهمانان` | Nazarāt-e mehmānān — Guest opinions | What Our Guests Say |
| Hours & location | `پیدایمان کنید` | Peydā-yamān konid — Find us | Opening Hours / Find Us *(split subsections — single eyebrow above the grid or repeated subtly per column)* |

**Footer rule:** Remove `طعم اصیل` from the footer column **or** retain it **once** as the site's global tagline (italic, smaller, below the address block) — but never as a section eyebrow again. Recommended: keep in footer only as brand sign-off; delete from all section headers.

**Gallery strip:** No Persian header required (visual interlude). Optional: skip entirely to preserve rhythm as a silent beat between Featured and Testimonials.

### 4.2 Shared section header pattern

Standardise the eyebrow + title stack used across homepage sections:

```
[ Farsi eyebrow — font-nastaliq, text-baba-gold, dir=rtl ]
[ English title — font-cormorant italic, text-baba-cream ]
[ Optional subtitle — font-inter, text-baba-cream/50–60 ]
```

**Sizing tokens (consistent):**

| Element | Mobile | Desktop |
|---------|--------|---------|
| Farsi eyebrow | `text-xl` | `text-xl`–`text-2xl` |
| English title | `text-4xl` | `text-5xl` |
| Subtitle | `text-sm` | `text-sm` |

Extracting a small `SectionHeader` component is optional but recommended if it prevents drift — not mandatory for ship.

### 4.3 Homepage rhythm system

**Principle:** Alternate **depth** (black ↔ charcoal) with one **accent** beat (burgundy) before the landing block (hours). Use dividers as **chapter breaks**, not decoration between every pixel.

#### Target flow

```
┌──────────────────────────────────────────────────────────────┐
│  HERO — cinematic video, dark gradient                       │
│  · welcome Farsi · wordmark · bee micro-mark · CTA           │
└──────────────────────────────────────────────────────────────┘
                          ◆ divider
┌──────────────────────────────────────────────────────────────┐
│  MENU — baba-black + subtle ember radial (bottom-centre)     │
│  · منوی ما · MenuExplorerPanel                               │
└──────────────────────────────────────────────────────────────┘
                          ◆ divider
┌──────────────────────────────────────────────────────────────┐
│  ABOUT TEASER — baba-charcoal                                │
└──────────────────────────────────────────────────────────────┘
                          ◆ divider
┌──────────────────────────────────────────────────────────────┐
│  FEATURED DISHES — baba-black                                │
└──────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────┐
│  GALLERY — baba-black, full-bleed, NO divider above          │
│  (visual interlude — flows from Featured, same surface)      │
└──────────────────────────────────────────────────────────────┘
                          ◆ divider
┌──────────────────────────────────────────────────────────────┐
│  TESTIMONIALS — baba-burgundy (warm accent chapter)          │
└──────────────────────────────────────────────────────────────┘
                          ◆ divider
┌──────────────────────────────────────────────────────────────┐
│  HOURS & LOCATION — baba-charcoal (cool-down before footer)  │
└──────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────┐
│  FOOTER — baba-black                                         │
└──────────────────────────────────────────────────────────────┘
```

#### Spacing scale

| Tier | Sections | Vertical padding |
|------|----------|------------------|
| **Primary** | Menu, About, Featured, Testimonials, Hours | `py-20 md:py-28` |
| **Compact** | Menu *(current py-16 md:py-24)* | Bump to primary tier for parity |
| **Interlude** | Gallery | Keep `h-64` image strip; add `py-0` — no extra section padding |

#### Divider rules

1. **Always:** After Hero, Menu, About, Featured, Gallery, Testimonials
2. **Never:** Between Featured and Gallery (same background — one continuous black chapter)
3. **Divider vertical padding:** Standardise `SectionDivider` wrapper to `py-6 md:py-8` on homepage *(currently `py-4`)* for breathing room
4. **Inside long pages** (`/menu`, `/about`): keep existing inline dividers unchanged in this pass

#### Background alternation check

Reading top → bottom, user should perceive: **dark void → dark+warm → charcoal → dark → dark (gallery) → burgundy warmth → charcoal → black footer**. No three identical backgrounds in a row without a visual break (gallery images count as the break between Featured and Testimonials).

### 4.4 Ember accent system (CSS-only)

Introduce **design tokens** — not a new brand colour splashed on buttons.

#### Proposed tokens (`tailwind.config.ts` + optional CSS vars)

| Token | Value | Role |
|-------|-------|------|
| `baba-ember` | `#FF6B2B` | Core ember (matches grill doc — unused in 2D until now) |
| `baba-ember-soft` | `#FF8C42` | Outer glow |
| `baba-ember-glow` | `rgba(255, 107, 43, 0.12)` | Radial gradient stop |
| `baba-ember-glow-strong` | `rgba(255, 140, 66, 0.08)` | Secondary stop |

#### Where to apply (maximum 2 surfaces)

| Surface | Treatment | Intensity |
|---------|-----------|-----------|
| **Menu section shell** | Radial gradient pseudo-element behind content, anchored bottom-centre, fading to transparent by 60% height | Low — user feels warmth, doesn't see an orange blob |
| **Hero CTA zone** *(optional second surface)* | Very faint warm lift behind the "Book a Table" button only — 4–6% opacity ember mixed with existing black gradient | Whisper |

**Do not:** Tint body text orange, recolour gold buttons, or add ember borders globally. Ember is atmospheric, not interactive.

**Reduced motion / contrast:** Static gradients only — no pulsing ember animation in this pass.

### 4.5 Subtle Bee mark in Hero

**Placement (recommended):** Below `Cafe & Grill`, above the gold `<hr>`.

```
خوش آمدید
Baba
Cafe & Grill
  🐝  Persian soul · Manchester heart    ← new micro-row
─────────────────
Authentic Persian flavours…
[ Book a Table ]
```

**Spec:**

| Property | Value |
|----------|-------|
| Icon | `BeeMark` at `size={18}` |
| Micro-copy | `Persian soul · Manchester heart` — `font-inter text-xs uppercase tracking-widest text-baba-cream/50` |
| Layout | `inline-flex items-center gap-2 justify-center` |
| Opacity | Bee at full gold; line at 50% cream — subtle, not a second headline |
| Motion | Inherit hero stagger; no separate animation |
| a11y | Decorative row — `aria-hidden="true"` on container; meaning covered by existing body copy |

**Alternative (even subtler):** Bee mark only, no micro-copy — user infers from existing Navbar logo.

**Do not:** Enlarge bee to logo scale, animate wings, or add a full "Manchester Bee" paragraph in the hero.

### 4.6 Hero typography scale

Replace flat `text-8xl` → `md:text-[10rem]` with a **four-step clamp-like scale**:

| Breakpoint | "Baba" size | Rationale |
|------------|-------------|-----------|
| default (`<640px`) | `text-6xl` | Fits ~375px width with side padding |
| `sm` | `text-7xl` | Large phones |
| `md` | `text-8xl` | Tablet |
| `lg` | `text-[10rem]` | Desktop drama |

Supporting type adjustments on mobile:

| Element | Adjustment |
|---------|------------|
| `خوش آمدید` | Keep `text-2xl` or drop to `text-xl` on `<640px` if wordmark still tight |
| Tagline paragraph | Keep `text-xl`; ensure `max-w-lg` |
| CTA | Delegated to Button component (see §4.7) |

**Acceptance:** On iPhone SE / 375×667, user sees welcome line + full "Baba" + subtitle + CTA without scrolling, with ≥16px gap above scroll chevron.

### 4.7 Button system unification

Extend `Button.tsx` rather than restyling each callsite ad hoc.

#### Proposed API addition

```ts
size?: 'default' | 'lg'   // default = current; lg = hero prominence
fullWidth?: boolean       // modal + mobile drawer
```

| Variant | Size | Padding / type | Use |
|---------|------|----------------|-----|
| `solid` | `default` | `px-8 py-3 text-lg` | Hours, About, Menu CTAs |
| `solid` | `lg` | `px-10 py-4 text-xl` | Hero primary CTA |
| `outline` | `default` | existing | Navbar desktop, secondary CTAs |
| `solid` + `fullWidth` | `default` | w-full | Booking modal submit, mobile drawer |

#### Migration targets (this pass)

| File | Change |
|------|--------|
| `Hero.tsx` | Replace raw button → `<Button onClick={openModal} size="lg">` |
| `HoursLocation.tsx` | Replace raw button → `<Button onClick={openModal}>` |
| `Navbar.tsx` | Desktop CTA → `<Button variant="outline" className="…">` *(preserve nav-specific px if needed via className)* |
| `Navbar.tsx` | Mobile drawer CTA → `<Button fullWidth onClick={…}>` |

**Out of scope for this pass:** `BookingModal.tsx` and `ContactPage.tsx` submit buttons — note for Phase 2 follow-up if desired.

#### Behaviour parity

All migrated buttons inherit:

- `min-h-[44px]` touch target
- Framer `whileHover` / `whileTap` scale
- `focus-visible:ring-2 ring-baba-gold-light`
- Shared hover colours (`hover:bg-baba-gold-light` on solid)

Navbar outline hover currently fills background — map to `Button` outline variant (already does fill on hover).

---

## 5. Technical Architecture

### 5.1 Files to touch

| File | Changes |
|------|---------|
| `tailwind.config.ts` | Add ember colour tokens |
| `src/app/globals.css` | Optional: CSS custom properties for ember gradients |
| `src/app/page.tsx` | Divider placement + padding wrapper tweaks |
| `src/components/ui/SectionDivider.tsx` | Optional size variant or homepage padding class |
| `src/components/ui/Button.tsx` | `size`, `fullWidth` props |
| `src/components/sections/Hero.tsx` | Type scale, Bee row, Button migration |
| `src/components/sections/MenuGrillSection.tsx` | Farsi copy, ember background, padding tier |
| `src/components/sections/FeaturedDishes.tsx` | Farsi copy |
| `src/components/sections/Testimonials.tsx` | Add Farsi eyebrow + header pattern |
| `src/components/sections/HoursLocation.tsx` | Farsi eyebrow, Button migration |
| `src/components/layout/Footer.tsx` | Relocate or sole-use `طعم اصیل` |
| `src/components/layout/Navbar.tsx` | Button migration |

**Optional new file:** `src/components/ui/SectionHeader.tsx` — shared eyebrow + title + subtitle.

**Explicitly untouched:** All `src/components/three/**`, `MenuExplorerPanel.tsx`, gallery images, booking logic.

### 5.2 Ember implementation pattern

Preferred approach — no images, no canvas:

```
MenuGrillSection
└── relative overflow-hidden
    └── ::before pseudo (absolute inset-0, pointer-events-none)
        └── background: radial-gradient(ellipse 80% 50% at 50% 100%, baba-ember-glow, transparent 70%)
```

Hero optional glow: extend existing gradient overlay `div` with an additional stop — do not add a second full-screen layer that darkens video further.

### 5.3 No new dependencies

Pure Tailwind + existing components. No new fonts, icons, or animation libraries.

---

## 6. Phased Rollout

### Phase 0 — Lock decisions (½ day)

- [ ] Confirm Persian copy with stakeholder (native speaker check if available)
- [ ] Confirm footer treatment for `طعم اصیل` (sign-off tagline vs remove)
- [ ] Confirm hero micro-copy: bee-only vs bee + "Persian soul · Manchester heart"
- [ ] Confirm ember surfaces: Menu only vs Menu + Hero CTA
- [ ] Screenshot current homepage for before/after comparison

### Phase 1 — Persian eyebrows (½ day)

- [ ] Update Farsi lines in Menu, Featured, Testimonials, Hours
- [ ] Normalise header stack sizing across sections
- [ ] Adjust Footer tagline per §4.1 decision
- [ ] Visual QA: no duplicate eyebrows on homepage scroll

### Phase 2 — Homepage rhythm (½ day)

- [ ] Remove divider between Featured and Gallery in `page.tsx`
- [ ] Ensure divider after Gallery, before Testimonials
- [ ] Add divider before Hours (after Testimonials)
- [ ] Unify section vertical padding to primary tier
- [ ] Tune `SectionDivider` vertical padding on homepage
- [ ] Full-page scroll recording — rhythm feels intentional

### Phase 3 — Ember tokens & atmosphere (½ day)

- [ ] Add tokens to `tailwind.config.ts`
- [ ] Apply Menu section radial glow
- [ ] Optional Hero CTA warm lift
- [ ] Verify ember never compromises text contrast (WCAG AA on cream text over gradient)

### Phase 4 — Hero bee + typography (½ day)

- [ ] Add subtle Bee row per §4.5
- [ ] Apply responsive type scale per §4.6
- [ ] Mobile device QA: 375px, 390px, 414px widths
- [ ] `prefers-reduced-motion`: no change needed (static)

### Phase 5 — Button unification (1 day)

- [ ] Extend `Button.tsx` with `size` and `fullWidth`
- [ ] Migrate Hero, Hours, Navbar
- [ ] Regression check: focus rings, hover, modal open, mobile drawer close-on-book

### Phase 6 — Final QA & ship (½ day)

- [ ] Cross-browser: Chrome, Safari, Firefox
- [ ] Homepage + `/menu` smoke test (no regressions from shared Button)
- [ ] Lighthouse spot-check (no layout shift from hero type change)
- [ ] Stakeholder sign-off against acceptance criteria §8

**Estimated total:** 3–4 focused days.

---

## 7. Copy Sheet (ready for implementation)

| Location | `dir="rtl"` text | Notes |
|----------|------------------|-------|
| Hero | `خوش آمدید` | unchanged |
| Menu section | `منوی ما` | replaces `طعم اصیل` |
| About teaser | `داستان ما` | unchanged |
| Featured | `غذاهای محبوب` | replaces `طعم اصیل` |
| Testimonials | `نظرات مهمانان` | new |
| Hours (section-level) | `پیدایمان کنید` | new — sits above two-column grid |
| Footer sign-off | `طعم اصیل` | optional sole brand tagline |
| Hero micro *(optional)* | — | English: `Persian soul · Manchester heart` |

---

## 8. Acceptance Criteria

This pass ships when **all** are true:

1. **No duplicate eyebrows:** `طعم اصیل` does not appear on any homepage section header; each section Farsi line is unique
2. **Rhythm:** Scrolling the homepage, backgrounds alternate with purpose; Featured + Gallery read as one chapter; burgundy Testimonials feels like a deliberate warm beat
3. **Dividers:** Consistent chapter breaks per §4.3 — no orphan gaps
4. **Ember:** Menu section has a subtle bottom warmth; nothing reads as "orange website"
5. **Bee:** Hero shows a small Manchester bee cue without competing with the wordmark
6. **Mobile hero:** On 375px width, primary hero content + CTA visible without scrolling
7. **Buttons:** Hero, Hours, and Navbar CTAs use `Button` — visually and behaviourally consistent with Menu/About CTAs
8. **No 3D:** Zero WebGL/Three.js additions; grill/book code paths unchanged
9. **Accessibility:** Focus states preserved; decorative bee row not required for screen readers; contrast maintained on all text
10. **Stakeholder:** Side-by-side before/after — site feels "more Baba, less template"

---

## 9. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Farsi copy inaccurate or awkward | Brand trust | Native speaker review in Phase 0 |
| Ember gradient muddy on some displays | Cheap look | Keep opacity ≤12%; test on calibrated + budget monitors |
| Hero type still too large on tiny devices | Clipped layout | Test SE + zoom; fall back to `text-5xl` if needed |
| Button migration breaks Navbar layout | Layout shift | Allow `className` override on `Button`; test at `md` breakpoint |
| Removing dividers makes Gallery feel glued to Featured | Visual mud | Gallery image colour + hover provides break; if weak, add thin `border-t border-baba-gold/10` on gallery only |
| Scope creep into photography / 3D | Delay | Explicit non-goals; defer to future docs |

---

## 10. Future Enhancements (not this pass)

- Extend `SectionHeader` + rhythm system to `/about` and `/contact` page heroes
- Migrate `BookingModal` and `ContactPage` buttons to shared `Button`
- Photography swap (real Baba images) — highest visual impact, separate initiative
- Optional CSS ember **pulse** on Menu section for reduced-motion-safe subtlety (off by default)
- Open/closed pill in Navbar using existing hours data

---

## 11. Reference — Inspiration keywords

`intentional bilingualism` · `chapter pacing` · `candlelight warmth` · `Manchester pride` · `one button system` · `mobile-first hero` · `2D atmosphere without WebGL`
