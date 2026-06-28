# Saffron Interlude — Experience Elevation Plan

> **Scope:** Storytelling, discoverability, reveal choreography, seamless scroll transitions, unified full-field experience (no reduced-motion fallback), scroll-linked particle behaviour, and mobile proportion tuning — **SaffronInterlude shell + Pixi engine + supporting lib**.  
> **Status:** Delivered (Phases 1–4 complete · 2026-06-28)  
> **Last updated:** 2026-06-28  
> **Companion docs:** `IMPLEMENTATION_SAFFRON_FIELD.md` (mobile polish — implemented), `IMPLEMENTATION_DESIGN.md` (homepage 2D rhythm — separate pass)  
> **Primary files:** `src/components/sections/SaffronInterlude.tsx`, `src/components/SaffronThreads.tsx`, `src/lib/saffron/SaffronParticleEngine.ts`, `src/lib/saffron/viewportProfile.ts`

---

## 1. Vision Statement

**"The saffron moment is not a loading screen — it is a chapter in the evening: threads arrive, spell the name, invite the hand, then release you into the menu of dishes they colour."**

Today the interlude is technically impressive but narratively silent. A visitor sees burgundy and glowing threads with no copy, no cue to interact, and hard background cuts from the black menu above and black featured section below. This pass gives the section a voice, a choreographed entrance, whispered discoverability, scroll-aware life, and seamless edges — while delivering the **same full saffron field on every device**, including users who have `prefers-reduced-motion: reduce` enabled at the OS level.

**North star:** Scroll into the interlude → soft blend from black → threads sweep in and form **Baba** → poetic line fades in → whisper hint appears → guest taps once → threads scatter → scroll out feels like gravity pulling the last strands away → soft blend back to black.

**Emotional targets:** Persian craft, luxury tactility, playful discovery, cinematic pacing — never arcade chaos, never a blank burgundy slab.

---

## 2. Selected Improvements (Stakeholder Picks)

| # | Pick | Summary |
|---|------|---------|
| **P1** | Voice & copy | Visible Farsi eyebrow + English poetic line |
| **P2** | Whisper label | Subtle “tap to scatter” hint; auto-dismiss |
| **P3** | Reveal arc | Scattered entry → **Baba** formation → brief hold → interactive |
| **P4** | Seamless transitions | Top/bottom gradient blends into neighbouring black sections |
| **P5** | Force full field | Ignore `prefers-reduced-motion` for saffron — same WebGL experience everywhere |
| **P6** | Scroll choreography | Scroll-linked entry rush + exit scatter/drift |
| **P7** | Mobile height | Shorter viewport on small screens; engine sized to section, not window |

**Explicitly out of scope for this pass:** New thread art, audio/haptics, spring-back “return home” after scatter, changes to other homepage sections, analytics.

---

## 3. Current State Gap

| Area | Today | Gap |
|------|-------|-----|
| Copy | `aria-label` + sr-only English only | No visible story; `IMPLEMENTATION_SAFFRON_FIELD.md` planned `رشته‌های زعفران` but it was never shipped |
| Discoverability | `md:cursor-crosshair` only | Mobile users have no visual cue |
| Formation | Particles spawn at final positions | No dramatic reveal; “Baba” is static from frame one |
| Section edges | Hard cut `baba-black` → `baba-burgundy` → `baba-black` | Feels stamped on, not woven into scroll rhythm |
| Reduced motion | `SaffronInterlude` skips canvas; engine uses 2 000 static bg particles | User wants identical full field always |
| Scroll | Section mounts via `IntersectionObserver`; engine listens to scroll only for rect invalidation | No particle response to scroll velocity or exit |
| Mobile height | `h-[100vh]` | ~700 px of empty spectacle; engine uses `window.innerHeight` in several paths despite `resizeTo: mountEl` |

---

## 4. Design Decisions (Lock Before Code)

### 4.1 Copy layer (P1)

**Placement:** Lower third of the section, centred, `pointer-events-none`, `z-20` (above canvas, below nothing interactive).

**Content:**

| Element | Text | Typography |
|---------|------|------------|
| Farsi eyebrow | `رشته‌های زعفران` | `font-nastaliq`, `dir="rtl"`, `lang="fa"`, `text-baba-gold`, `text-xl md:text-2xl` |
| English line | `The thread that colours every dish.` | `font-cormorant italic`, `text-baba-cream/70`, `text-lg md:text-xl`, `max-w-sm` |

**Timing:** Copy fades in **after** the reveal arc reaches the hold phase (~1.8 s after field ready), using Framer Motion `opacity` + slight `y` lift. Do **not** use a full `SectionHeader` with `h2` — this is an interlude, not a content section.

**Accessibility:** Decorative copy is visible; meaning is reinforced by existing sr-only hint. Section `aria-label` stays `"Interactive saffron threads"`.

### 4.2 Whisper label (P2)

**Copy:** `Tap to scatter` (default). On viewports `≥ md` with fine pointer: `Drag to scatter`.

**Placement:** Centred, ~48 px below the English line (or bottom `safe-area` inset + 24 px if copy stack is tight on small phones).

**Style:** `font-inter text-xs uppercase tracking-[0.2em] text-baba-cream/30`

**Behaviour:**

1. Appears 400 ms after copy fade-in completes.
2. Gentle opacity pulse once (single cycle, not looping forever).
3. Dismiss on **first** pointer/touch interaction **or** after 4 s — whichever comes first.
4. Persist dismissal in `sessionStorage` key `saffron-hint-dismissed` (same session only; reappears next visit — acceptable).
5. `pointer-events-none`; never blocks canvas interaction.

**Wire-up:** `SaffronThreads` already exposes `onFirstTouch`; `SaffronInterlude` owns hint state.

### 4.3 Reveal arc (P3)

**Three-phase intro state machine** inside `SaffronParticleEngine`:

```
SCATTER → ASSEMBLE → HOLD → INTERACTIVE
```

| Phase | Duration (target) | Behaviour |
|-------|-------------------|-----------|
| **SCATTER** | 0 ms (instant on spawn) | All particles placed off-target: text particles radially outward from eventual home; background particles from random edge bands (top/bottom/left/right) |
| **ASSEMBLE** | 1.6 – 2.2 s | Ease-out attraction: each frame `x/y` lerp toward `homeX/homeY` with spring-like easing (`easeOutCubic` or critically damped lerp). Background settles slightly faster than text so **Baba** reads last |
| **HOLD** | 2.0 s | Formation locked; pointer/touch physics **disabled**; ticker still runs for subtle idle micro-drift optional (≤ 0.3 px — skip if perf concern) |
| **INTERACTIVE** | Until destroy | Existing shockwave / sweep physics; fire `onRevealComplete` callback |

**Early escape:** If user taps during ASSEMBLE or HOLD, skip to INTERACTIVE immediately (respects impatient guests).

**Desktop parity:** Reveal runs on **all** profiles (not mobile-only). Compact tier may shorten ASSEMBLE to 1.4 s to avoid feeling sluggish on slower devices.

**Callback surface:**

```ts
// SaffronEngineOptions additions
onRevealComplete?: () => void;
```

`SaffronInterlude` uses this to trigger copy + whisper timing.

### 4.4 Seamless edge transitions (P4)

**Goal:** Menu (`baba-black` `#09080A`) and Featured (`baba-black`) should feel like the burgundy interlude **emerges from and dissolves back into** the same void — not three unrelated rectangles.

**Implementation:** Two absolute gradient overlays on the section shell (`pointer-events-none`, `z-[5]`, above pattern, below canvas):

| Overlay | CSS intent |
|---------|------------|
| **Top bleed** | `linear-gradient(to bottom, #09080A 0%, transparent 22%)` — height ~22% of section |
| **Bottom bleed** | `linear-gradient(to top, #09080A 0%, transparent 22%)` |

**Optional refinement:** Very subtle horizontal vignette at 4% opacity to deepen centre focus — only if it does not muddy the **Baba** formation.

**Divider harmony:** No `SectionDivider` before or after the interlude (unchanged). Bottom bleed should visually meet the divider + Featured section without a visible seam.

**Do not:** Animate gradients on scroll in this pass — static CSS only for predictability and perf.

### 4.5 Force full saffron field (P5)

**Product decision:** Saffron always mounts `SaffronThreads` with full particle budget and interaction when near viewport.

**Changes:**

| Location | Action |
|----------|--------|
| `SaffronInterlude.tsx` | Remove `useReducedMotion` gate and import |
| `SaffronParticleEngine.ts` | Set `reducedMotion = false` unconditionally; remove or no-op `setupReducedMotionListener`, `onReducedMotionMediaChange`, and `REDUCED_MOTION_PARTICLE_COUNT` code path |
| `SaffronThreads.tsx` | Update JSDoc on `interactive` prop (no longer tied to reduced motion) |

**Accessibility note:** This **overrides** OS `prefers-reduced-motion`. The site hero video and other sections may still respect reduced motion; only saffron is exempt per stakeholder request. Keep sr-only interaction description. Document in PR for transparency.

**Performance safety net:** Existing FPS tier downgrade (`sessionStorage` `saffron-perf-tier`) remains — low tier reduces counts, not motion policy.

### 4.6 Scroll-linked choreography (P6)

**Concept:** Particles respond to **where the section sits in the viewport**, not just pointer input.

**Scroll progress signal:** New hook or logic in `SaffronInterlude`:

```ts
// 0 = section top at viewport bottom (about to enter)
// 1 = section bottom at viewport top (just left)
scrollProgress: number  // clamped 0–1
exitVelocity: number    // normalised px/ms downward scroll while section visible
```

Use `IntersectionObserver` with `threshold: [0, 0.25, 0.5, 0.75, 1]` **plus** a passive `scroll` listener (rAF-throttled) computing `getBoundingClientRect()` of the section.

**Engine API:**

```ts
// SaffronEngineOptions
setScrollInfluence?(progress: number, exitVelocity: number): void;
```

**Particle effects by scroll band:**

| Scroll band | Effect |
|-------------|--------|
| **Entry** (progress 0 → 0.25) | Reinforce P3: optional extra inward velocity bias from nearest edge (synergy with ASSEMBLE — do not double-count; apply only to background layer during entry) |
| **Mid** (0.25 → 0.75) | No scroll force; pointer physics only |
| **Exit** (0.75 → 1) | Gentle downward drift: add `vy += exitStrength * exitVelocity` each tick to particles within viewport; strength tuned low (luxury, not waterfall) |

**Constants (starting points — tune in QA):**

- `exitStrength`: 0.8 (compact), 1.2 (desktop)
- Max added velocity cap: 6 px/frame at 60 Hz
- Disable exit drift during ASSEMBLE/HOLD intro phases

**Scroll jank guard:** Throttle scroll updates to one per animation frame; never rebuild field on scroll.

### 4.7 Mobile height & sizing (P7)

**Section shell:**

```tsx
className="… h-[70vh] min-h-[420px] md:h-screen md:min-h-0"
```

`min-h-[420px]` prevents over-compression on landscape phones.

**Engine fix (required):** Replace all `window.innerHeight` / `window.innerWidth` fallbacks in `rebuildField`, resize handler, and profile application with **`mountEl.clientWidth` / `mountEl.clientHeight`** (Pixi already uses `resizeTo: mountEl` — dimensions must match).

**Text map:** `buildTextSpawnPoints` already receives width/height — pass section dimensions so **Baba** stays centred in the shorter mobile viewport.

**Whisper + copy:** On `< md`, tighten vertical spacing; whisper may sit at `bottom-6` if lower-third copy overlaps formation on very short viewports (test iPhone SE).

---

## 5. Architecture

### 5.1 Component layering (target)

```
<section>  ← h-[70vh] md:h-screen, bg-baba-burgundy
  ├── PersianPattern (emboss, z-0)
  ├── TopBleedGradient (z-[5])
  ├── BottomBleedGradient (z-[5])
  ├── SaffronThreads (z-10) — when nearViewport
  │     └── SaffronParticleEngine
  │           ├── intro state machine (SCATTER → … → INTERACTIVE)
  │           ├── scroll influence (entry/exit forces)
  │           └── existing physics + perf tier
  └── SaffronInterludeOverlay (z-20, pointer-events-none)
        ├── Copy stack (Farsi + English) — Framer fade-in
        └── Whisper hint — conditional on sessionStorage
```

### 5.2 New / extracted modules (recommended)

| File | Responsibility |
|------|----------------|
| `src/lib/saffron/introSequence.ts` | Pure helpers: scatter positions, lerp easing, phase durations |
| `src/lib/hooks/useSectionScrollProgress.ts` | rAF-throttled progress + exit velocity for a ref |
| `src/components/sections/SaffronInterludeOverlay.tsx` | Copy + whisper UI (keeps shell file readable) |

Optional — acceptable to inline in `SaffronInterlude.tsx` if total diff stays focused.

### 5.3 Engine options (extended)

```ts
export interface SaffronEngineOptions {
  // … existing …
  onRevealComplete?: () => void;
  introEnabled?: boolean;        // default true
  scrollInfluenceEnabled?: boolean; // default true
}
```

### 5.4 Timing diagram

```
Viewport: section enters (nearViewport=true)
  │
  ├─ 0 ms     Pixi init + prefetch (existing)
  ├─ ~200 ms  SCATTER spawn visible
  ├─ 200–2000 ms  ASSEMBLE (Baba forms)
  ├─ 2000–4000 ms HOLD (locked)
  ├─ 4000 ms  INTERACTIVE + onRevealComplete
  │              └─ copy fade-in (600 ms)
  │              └─ whisper fade-in (+400 ms)
  │
  └─ scroll exit band  → exit drift until section leaves DOM
```

Durations are tunable constants in `introSequence.ts` — single source of truth.

---

## 6. Implementation Phases

### Phase 0 — Lock & measure (½ day)

- [ ] Stakeholder confirms English line: *"The thread that colours every dish."*
- [ ] Confirm reduced-motion override is intentional (document in PR)
- [ ] Screen recording of current interlude (before baseline)
- [ ] Note device test matrix (SE, 14 Pro, iPad, desktop)

### Phase 1 — Shell: copy, whisper, gradients, mobile height (1 day) ✅

**Files:** `SaffronInterlude.tsx`, `SaffronInterludeOverlay.tsx`

- [x] Remove reduced-motion gate; always render `SaffronThreads` when `nearViewport`
- [x] Apply `h-[70vh] min-h-[420px] md:h-screen`
- [x] Add top/bottom black bleed gradients (§4.4)
- [x] Build overlay: Farsi + English copy (hidden until `revealComplete` prop)
- [x] Whisper hint with sessionStorage + `onFirstTouch` dismiss
- [x] Wire `revealComplete={false}` placeholder → Phase 2 delivers engine callback

### Phase 2 — Engine: sizing fix + reveal arc (1.5 days) ✅

**Files:** `SaffronParticleEngine.ts`, `introSequence.ts`, `SaffronThreads.tsx`

- [x] Fix dimension source → `mountEl.clientWidth/Height` everywhere
- [x] Implement intro state machine (§4.3): SCATTER → ASSEMBLE → HOLD → INTERACTIVE
- [x] Scatter spawn: `computeScatterPosition` — canvas-edge-aware ray casting, 15–45 % outside edge
- [x] ASSEMBLE lerp in `integratePhysics` (smooth ease-out, no overshoot), initial spin via `INTRO_INITIAL_SPIN`
- [x] Disable interaction during ASSEMBLE/HOLD; early tap calls `skipIntroToInteractive`
- [x] `onRevealComplete` → `SaffronThreads` → `SaffronInterlude` sets `revealComplete = true`
- [x] Remove `prefers-reduced-motion` code path from engine (P5)
- [x] `hasRunIntroOnce` flag prevents intro replay on WebGL context recovery

### Phase 3 — Scroll choreography (1 day) ✅

**Files:** `useSectionScrollProgress.ts`, `SaffronInterlude.tsx`, `SaffronParticleEngine.ts`, `SaffronThreads.tsx`

- [x] `useSectionScrollProgress` hook — rAF-throttled progress (0–1) + normalised exit velocity
- [x] `SaffronParticleEngine.setScrollInfluence()` public method — restarts ticker on entry
- [x] Exit drift per-particle in `integratePhysics` (interactive phase only, progress > 0.75)
- [x] Strength: 0.8× compact, 1.2× desktop; capped at 6 px/frame at 60 Hz
- [x] Guard: no scroll forces during any intro phase

### Phase 4 — Polish & QA (½ day) ✅

- [x] Production build passes (`npm run build`) — zero TypeScript errors, 18 static pages
- [x] Physics verified: spring replaced with dt-normalised lerp — no overshoot, guaranteed ease-out
- [x] Scatter geometry upgraded to canvas-edge ray-cast — uniform 15–45 % off-screen entry from all directions
- [x] `IMPLEMENTATION_SAFFRON_FIELD.md` §G6 marked superseded
- [x] This document status updated

**Estimated total:** 3–4 focused days.

---

## 7. Copy Sheet

| Location | Text | Notes |
|----------|------|-------|
| Farsi eyebrow | `رشته‌های زعفران` | Threads of saffron |
| English line | `The thread that colours every dish.` | British spelling *colours* — matches Manchester locale |
| Whisper (touch) | `Tap to scatter` | Mobile / coarse pointer |
| Whisper (pointer) | `Drag to scatter` | `md` + fine pointer |
| sr-only (unchanged) | `Interactive saffron field — tap and drag to scatter threads.` | `SaffronThreads.tsx` |

---

## 8. Testing Plan

### Manual — core experience

| # | Test | Pass criteria |
|---|------|---------------|
| T1 | First visit scroll into section | Gradients blend; threads assemble into **Baba**; copy appears after formation |
| T2 | Whisper hint | Visible once; gone after tap or 4 s; respects sessionStorage |
| T3 | Tap during HOLD | Skips to interactive scatter immediately |
| T4 | Slow scroll exit | Threads drift downward subtly; no scroll fight |
| T5 | Mobile height 375×667 | Section ~70vh; **Baba** centred; copy not clipped |
| T6 | Landscape phone | `min-h-[420px]` respected; canvas fills section |
| T7 | `prefers-reduced-motion: reduce` ON | Full field + interaction still runs (P5) |
| T8 | Low perf tier (session) | Reduced counts but reveal + scroll still function |

### Regression

| # | Test | Pass criteria |
|---|------|---------------|
| T9 | Menu → Saffron → Featured scroll | No horizontal jump; dividers unchanged |
| T10 | Touch scroll when not touching canvas | No preventDefault leak |
| T11 | Orientation change | Single debounced rebuild; reveal does not re-run mid-session |
| T12 | WebGL context loss | Recovery path still works (existing) |

---

## 9. Acceptance Criteria

This pass ships when **all** are true:

1. **Voice:** `رشته‌های زعفران` + English poetic line visible after reveal — not before
2. **Discoverability:** Whisper hint appears once per session; dismisses correctly
3. **Reveal:** Clear scatter → assemble → hold → interactive arc; **Baba** legible at hold peak
4. **Seams:** Top and bottom gradients eliminate harsh black/burgundy cuts at normal scroll speeds
5. **Unified field:** No code path skips WebGL based on `prefers-reduced-motion`
6. **Scroll life:** Exit drift perceptible but restrained; no jank on mid-tier Android
7. **Mobile proportion:** Section uses `70vh` on small screens; canvas matches section bounds exactly
8. **Accessibility:** sr-only description retained; decorative copy not required for screen reader understanding
9. **Performance:** No sustained FPS below 45 on iPhone 12 / equivalent after warm load (existing tier downgrade acceptable)

---

## 10. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Reduced-motion override draws a11y feedback | Trust / compliance | Document explicit product choice; keep sr-only hint; other site areas still respect OS setting |
| Reveal + scroll forces compound | Visual noise | Disable scroll forces during intro; cap exit velocity |
| `window.innerHeight` bug on 70vh | Misaligned **Baba** | Phase 2 sizing fix is blocking for P7 |
| Intro lengthens time-to-interact | Impatience | Early tap skip; shorten ASSEMBLE on compact tier |
| Copy overlaps **Baba** on short viewports | Clutter | Lower-third placement; responsive type; test SE |
| Strict Mode double mount | WebGL leak | Keep existing double-rAF init guard |

---

## 11. Files to Touch (Summary)

| File | Changes |
|------|---------|
| `src/components/sections/SaffronInterlude.tsx` | Height, gradients, overlay, scroll hook, remove reduced motion |
| `src/components/sections/SaffronInterludeOverlay.tsx` | **New** — copy + whisper |
| `src/components/SaffronThreads.tsx` | Pass callbacks; optional `onRevealComplete` |
| `src/lib/saffron/SaffronParticleEngine.ts` | Intro FSM, scroll influence, sizing fix, remove reduced motion |
| `src/lib/saffron/introSequence.ts` | **New** — easing, scatter math, durations |
| `src/lib/hooks/useSectionScrollProgress.ts` | **New** — scroll progress + velocity |

**Untouched:** Thread PNGs, `buildTextSpawnPoints.ts` logic (unless centre offset needed), `page.tsx` section order, booking flow.

---

## 12. Future Enhancements (Not This Pass)

- Farsi whisper line (`لمس کنید`) for bilingual hint
- Re-localise intro timing from `prefers-reduced-motion` as a **shorter** intro (not a static fallback) if policy changes
- Subtle ember radial behind **Baba** during HOLD (aligns with `IMPLEMENTATION_DESIGN.md` ember tokens)
- `SectionHeader` rhythm doc update to list SaffronInterlude as the burgundy accent beat

---

## 13. Reference — Inspiration Keywords

`cinematic interlude` · `scatter and spell` · `whisper not shout` · `seamless chapter break` · `same magic everywhere` · `scroll gravity` · `Persian craft` · `one evening at Baba`
