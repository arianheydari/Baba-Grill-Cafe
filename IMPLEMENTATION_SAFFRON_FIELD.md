# Saffron Field — Mobile Polish & Performance Plan

> **Scope:** Mobile-first refinements to the interactive saffron canvas (`SaffronInterlude`), particle engine, text formation, touch physics, and performance — **Pixi.js / WebGL only**.  
> **Status:** Implemented (Phases 1–4 complete; manual QA pending)  
> **Last updated:** 2026-06-23  
> **Companion docs:** `IMPLEMENTATION_DESIGN.md` (homepage visual polish — separate pass)  
> **Primary files:** `src/lib/saffron/SaffronParticleEngine.ts`, `src/lib/saffron/viewportProfile.ts`, `src/lib/saffron/buildTextSpawnPoints.ts`, `src/components/SaffronThreads.tsx`, `src/components/sections/SaffronInterlude.tsx`

---

## 1. Vision Statement

**"A dense, luxurious bed of saffron threads — delicate enough for a fine-dining brand, responsive enough to feel alive under the finger."**

The mobile saffron interlude should read as a premium tactile moment: edge-to-edge thread density, a refined "Baba" wordmark formed from fine saffron strands, gentle tap ripples, smooth swipe parting, and buttery 60 FPS on modern phones. Interaction should feel intentional and restrained — never arcade-like, never laggy, never scroll-janky.

**North star:** A guest on an iPhone scrolls to the interlude, sees "Baba" in saffron, taps once (soft ripple), swipes through the letters (smooth parting), and the page does not fight them.

**Emotional targets:** Luxury, tactility, Persian craft, playful discovery — not visual noise or performance anxiety.

---

## 2. Current State (Audit Summary — 2026-06-23)

### What works today

| Area | Status |
|------|--------|
| Production build / TypeScript | ✅ Passes |
| Touch vs page scroll | ✅ `preventDefault`, `touch-none`, separate touch pipeline |
| Physics (velocity, friction, spin) | ✅ Stable |
| Layered WebGL batching (6 textures × 2 layers) | ✅ Sound Pixi v8 approach |
| Mobile density (~4,800 bg + ~2,600 text + blend) | ✅ Dense carpet |
| Mobile shockwave tuning | ✅ Reduced strength/radius |
| Fine "Baba" threads (9.5px, weight 500) | ✅ Aesthetic direction correct |
| Persian-only mobile caption | ✅ `رشته‌های زعفران` only |

### Known gaps (from audit)

| # | Issue | Severity |
|---|-------|----------|
| 1 | Font weight `500` used in text map but not loaded in `layout.tsx` | Medium |
| 2 | Touchscreen laptops get mobile profile at any width (`pointer: coarse`) | Medium |
| 3 | Full field rebuild on every resize/orientation — no debounce | Medium–High |
| 4 | ~8,400 sprites; physics ticker always active | Medium |
| 5 | Every swipe starts with `touchstart` shockwave | Low |
| 6 | Mobile sweep uses desktop `pushStrength` (only radius scaled) | Low–Medium |
| 7 | `reducedMotion` read once at init; full particle cost remains | Low |
| 8 | Dead code: `getTextBounds`, `randomPointInTextHalo` | Low |
| 9 | No loading / error UI while Pixi initializes | Low |
| 10 | Accessibility gaps (`aria-hidden`, no mobile interaction hint) | Low |
| 11 | Particles can exit canvas bounds permanently | Low |
| 12 | ESLint not configured for automated lint gate | Low |

---

## 3. Goals & Non-Goals

### Goals

| # | Goal |
|---|------|
| **G1** | Reliable 60 FPS on modern mobile during tap/swipe |
| **G2** | Premium, localized tap ripple — not screen-clearing |
| **G3** | Refined, legible "Baba" from fine threads on dense background |
| **G4** | Fast perceived load; no multi-second blank burgundy flash |
| **G5** | Correct behavior on hybrid touch laptops |
| **G6** | ~~Graceful degradation for `prefers-reduced-motion`~~ **Superseded** by `IMPLEMENTATION_SAFFRON_IMPRO.md` P5 — full WebGL field runs on all devices unconditionally. OS reduced-motion setting is intentionally ignored for the saffron section per stakeholder decision (2026-06-28). |
| **G7** | Trackable, incremental delivery with verifiable checklist |

### Non-Goals

- Rewriting desktop saffron behavior unless a shared fix benefits both
- Adding `ParticleContainer` (removed in Pixi v8)
- Backend, analytics, or A/B testing infrastructure
- Replacing saffron thread source art (`public/images/saffron/`)
- Audio or haptic feedback
- Spring-back / return-to-home particle animation

---

## 4. Architecture Reference

```
SaffronInterlude (section shell, Persian caption)
  └── SaffronThreads (mount div, touch-none)
        └── SaffronParticleEngine
              ├── viewportProfile.ts   → mobile/desktop budgets & tuning
              ├── buildTextSpawnPoints.ts → offscreen "Baba" mask
              ├── threadTextures.ts    → 6 PNG sprites
              └── Pixi Application
                    ├── backgroundLayer → 6 texture buckets
                    └── textLayer       → 6 texture buckets
```

**Mobile spawn order (current):**

1. `evenBackgroundPoints(4800)` — stratified full-screen carpet  
2. `buildTextSpawnPoints` — `sampleStep: 1`, `fontWeight: 500`  
3. `buildTextBlendPoints` — ~38% feather ring for soft edges  

**Interaction pipeline:**

- `touchstart` → `shockwaveAt` (mobile profile: radius 100, strength 9)  
- `touchmove` → `strokeTo` → `sweepAt` (radius 84, strength 4.2)  
- `integratePhysics` (ticker) → friction 0.96 / spin 0.95  

---

## 5. Implementation Phases

### Phase 1 — Quick wins (correctness & feel)

*Estimated effort: 0.5–1 day*

#### 1.1 Fix Cormorant font weight for text map

**Problem:** Mobile offscreen canvas uses `fontWeight: 500`; `layout.tsx` loads `300, 400, 600, 700` only.

**Options (pick one):**

| Option | Change | Trade-off |
|--------|--------|-----------|
| A (recommended) | Add `'500'` to `Cormorant_Garamond` weights in `layout.tsx` | +tiny font bytes |
| 

**Files:** `src/app/layout.tsx`, `src/lib/saffron/viewportProfile.ts`

**Verify:** DevTools → canvas text mask visually thinner/refined; no faux-bold synthesis.

---

#### 1.2 Split mobile detection logic

**Problem:** `isMobileViewport()` = `width < 768 || pointer: coarse` applies mobile particle budget to touchscreen laptops.

**Implementation:**

1. Add `getDeviceTier(width, height)` in `viewportProfile.ts`:
   - `compact` — width `< 768`
   - `touch` — `pointer: coarse` (modifier only)
   - `desktop` — otherwise
2. Use `compact` for: particle count, text map density, DPR/antialias, deferred spawn.
3. Use `touch` for: brush radius multiplier, shockwave radius, tap-vs-drag thresholds only.
4. Desktop-width + coarse pointer → desktop density + touch radii.

**Files:** `src/lib/saffron/viewportProfile.ts`, `src/lib/saffron/SaffronParticleEngine.ts`

**Verify:** Touchscreen laptop at 1440px gets ~desktop particle count; phone gets mobile count.

---

#### 1.3 Mobile sweep strength calibration

**Problem:** Tap was softened; swipe still uses desktop `pushStrength: 4.2`.

**Implementation:**

1. Add `pushStrength` to `ViewportProfile` (mobile: ~2.8–3.2, ~25–35% reduction).
2. Apply in `applyViewportProfile()` → `this.pushStrength`.
3. Optionally reduce mobile `torqueStrength` slightly for sweeps only (keep shockwave torque separate).

**Files:** `src/lib/saffron/viewportProfile.ts`, `SaffronParticleEngine.ts`

**Verify:** Swipe parts threads gently; does not feel weaker than tap ripple.

---

#### 1.4 Differentiate tap vs drag on touch

**Problem:** `touchstart` always fires shockwave; every swipe begins with a blast.

**Implementation:**

1. On `touchstart`: record `{ startX, startY, startTime }`, do **not** shockwave yet.
2. On `touchmove`: if distance from start `> TAP_SLOP` (8–12px), enter drag mode → `strokeTo` only.
3. On `touchend`: if never exceeded slop and duration `< 300ms` → `shockwaveAt` (true tap).

**Constants (mobile):** `TAP_SLOP = 10`, `TAP_MAX_MS = 280`

**Files:** `SaffronParticleEngine.ts`

**Verify:** Quick tap = ripple; slow drag = no initial blast; long-press without move = optional ripple (decide in QA).

---

### Phase 2 — Performance & resilience

*Estimated effort: 1–2 days*

#### 2.1 Debounce resize / orientation rebuild

**Problem:** Mobile browser chrome resize triggers full ~8.4k particle respawn.

**Implementation:**

1. Wrap `onResize` with `debounce(250ms)` (inline or `src/lib/utils/debounce.ts`).
2. On debounced fire: `applyViewportProfile()` → `rebuildField()`.
3. Skip rebuild if `width`/`height` change `< 2px` (noise filter).

**Files:** `SaffronParticleEngine.ts`

**Verify:** Rotate device once → single rebuild hitch, not 3–5; field recenters correctly.

---

#### 2.2 Staged spawn (perceived load time)

**Problem:** User sees empty burgundy until Pixi + textures + full spawn complete.

**Implementation:**

1. **Frame 1:** Spawn background carpet only (~4,800) — show immediately.
2. **Frame 2+** (`requestAnimationFrame` or `requestIdleCallback`): spawn text + blend.
3. Optional: low-opacity CSS placeholder shimmer on mount div until `engineReady` flag.

**Files:** `SaffronParticleEngine.ts`, optionally `SaffronThreads.tsx`, `SaffronInterlude.tsx`

**Verify:** Background visible within ~500ms on mid-tier phone; "Baba" appears within ~1.5s.

---

#### 2.3 Optimize text map build on mobile

**Problem:** `sampleStep: 1` + full-viewport `getImageData` is CPU-heavy on resize.

**Implementation:**

1. Build text mask on a **downscaled canvas** (e.g. 0.5×), scan at `sampleStep: 1`, scale coordinates up — OR keep full res but use `sampleStep: 2` on viewports `< 400px` width with compensating text thread density.
2. Cache last `{ width, height, fontSize, points }` hash; skip rebuild if unchanged.
3. Consider `OffscreenCanvas` in a worker (future / optional).

**Files:** `buildTextSpawnPoints.ts`, `SaffronParticleEngine.ts`

**Verify:** Orientation change rebuild `< 400ms` on iPhone 12 class device.

---

#### 2.4 Adaptive performance guard (optional but recommended)

**Problem:** No fallback if FPS drops during interaction.

**Implementation:**

1. Track rolling FPS via `app.ticker.deltaMS` (sample every 30 frames).
2. If FPS `< 45` for 1s during interaction:
   - Widen physics early-exit epsilon slightly, OR
   - Skip blend-feather on next rebuild, OR
   - Reduce ticker integration to affected grid cells only (advanced).
3. Store `performanceTier: 'high' | 'low'` in session; prefer low tier on repeat visits if once triggered.

**Files:** `SaffronParticleEngine.ts`, `viewportProfile.ts`

**Verify:** Artificially stress test (rapid swipes) → no prolonged sub-30 FPS without recovery.

---

#### 2.5 Soft canvas bounds

**Problem:** Threads can be impulse-pushed off-screen permanently.

**Implementation:**

1. After integration, if `x/y` outside `[−margin, width+margin]` with `margin ≈ 20`:
   - Clamp position to bounds, OR
   - Zero velocity and clamp (preferred — no bounce cartoon feel).
2. Keep generous margin so threads can peek at edges naturally.

**Files:** `SaffronParticleEngine.ts` → `integratePhysics()`

**Verify:** Repeated taps at edge; threads stay in/near field.

---

### Phase 3 — Accessibility & polish

*Estimated effort: 0.5–1 day*

#### 3.1 Live `prefers-reduced-motion` handling

**Implementation:**

1. Subscribe to `matchMedia('(prefers-reduced-motion: reduce)')` change events.
2. On enable: remove listeners, stop applying impulses, optionally reduce particle count to static snapshot (~2,000).
3. On disable: re-attach listeners.

**Files:** `SaffronParticleEngine.ts`, `SaffronThreads.tsx`

**Verify:** Toggle iOS Reduce Motion → field becomes non-interactive without page reload.

---

#### 3.2 Loading & error states

**Implementation:**

1. `SaffronThreads` exposes `onReady` / `onError` or uses internal state.
2. Show subtle burgundy-safe shimmer or opacity pulse on mount until ready.
3. On error: fall back to static `PersianPattern` + caption only; log once.

**Files:** `SaffronThreads.tsx`, `SaffronInterlude.tsx`

---

#### 3.3 Mobile interaction hint

**Implementation:**

1. First-visit hint below `رشته‌های زعفران` — e.g. small Farsi/English microcopy or tap icon.
2. `sessionStorage` flag `saffron-hint-dismissed` after first `touchstart`.
3. `pointer-events-none`; fade out over 2s.

**Files:** `SaffronInterlude.tsx`

**Verify:** Hint visible on first load only; does not return on refresh in same session.

---

#### 3.4 Accessibility metadata

**Implementation:**

1. Section keeps `aria-label="Interactive saffron threads"`.
2. Remove `aria-hidden` from mount OR add visually hidden live region: "Interactive saffron field — tap and drag to scatter threads."
3. Remove `cursor-crosshair` below `md` breakpoint.

**Files:** `SaffronThreads.tsx`, `SaffronInterlude.tsx`

---

### Phase 4 — Cleanup & developer experience

*Estimated effort: 0.25 day*

#### 4.1 Remove dead halo helpers

Delete or archive unused `getTextBounds`, `randomPointInTextHalo`, `TextBounds` if still unreferenced.

**Files:** `buildTextSpawnPoints.ts`

---

#### 4.2 Configure ESLint

Run `next lint` setup (Strict recommended); ensure saffron files pass.

**Files:** `.eslintrc.json` (generated), project root

---

#### 4.3 Document tuning constants

Add a comment block at top of `viewportProfile.ts` listing all magic numbers and what they affect (particle count, shockwave, sweep, text size).

---

## 6. Testing Plan

### Manual — mobile (required before marking complete)

| # | Test | Device / tool |
|---|------|----------------|
| T1 | Initial load: dense field + readable "Baba" | iPhone Safari, Android Chrome |
| T2 | Single tap: localized ripple, threads settle | Same |
| T3 | Slow swipe through "Baba": smooth parting, no scroll jank | Same |
| T4 | Fast swipe: continuous trail, FPS acceptable | Same |
| T5 | Portrait ↔ landscape: one rebuild, text centered | Same |
| T6 | Scroll page when touching outside section | Same |
| T7 | `prefers-reduced-motion: reduce` | iOS Settings |
| T8 | Low Power Mode / older Android | Budget device |

### Manual — desktop / hybrid

| # | Test | Context |
|---|------|---------|
| T9 | Mouse hover sweep unchanged | Desktop Chrome |
| T10 | Touchscreen laptop at 1440px | Surface / iPad keyboard dock |
| T11 | Resize window across 768px breakpoint | Desktop DevTools |

### Automated (future — out of scope unless requested)

- Unit tests for `evenBackgroundPoints`, `fitTextPointsToBudget`, `getViewportProfile`
- Playwright mobile viewport smoke test (section renders, no console errors)

---

## 7. Rollback Strategy

Each phase is independently shippable. If a phase regresses feel or FPS:

1. Revert the specific commit for that phase.
2. Tunables live in `viewportProfile.ts` — dial back without code revert where possible.
3. Feature flag pattern (optional): `SAFFRON_STAGED_SPAWN=1` env for staged spawn during QA.

---

## 8. Progress Checklist

Copy status: `[ ]` todo · `[~]` in progress · `[x]` done · `[-]` skipped

### Phase 1 — Quick wins

- [x] **1.1** Add Cormorant weight `500` to `layout.tsx` *or* switch mobile map to weight `400`
- [x] **1.1** Verify "Baba" mask letterforms on mobile DevTools
- [x] **1.2** Introduce `getDeviceTier()` — separate `compact` vs `touch` modifiers
- [x] **1.2** Wire particle budget to `compact` only (not coarse pointer alone)
- [x] **1.2** Wire touch radii to `touch` modifier
- [ ] **1.2** QA on touchscreen laptop at desktop width
- [x] **1.3** Add mobile `pushStrength` to `viewportProfile` (~2.8–3.2)
- [x] **1.3** Apply `pushStrength` from profile in engine
- [ ] **1.3** QA swipe feel vs tap ripple balance
- [x] **1.4** Implement tap-vs-drag slop detection on touch
- [x] **1.4** Move shockwave from `touchstart` to `touchend` for true taps
- [ ] **1.4** QA tap / drag / long-press edge cases

### Phase 2 — Performance

- [x] **2.1** Debounce resize handler (250ms)
- [x] **2.1** Ignore sub-2px dimension noise on resize
- [ ] **2.1** QA orientation rotate on iOS Safari
- [x] **2.2** Staged spawn: background first, text + blend second frame
- [x] **2.2** Optional loading shimmer until `engineReady`
- [ ] **2.2** QA perceived load on throttled 4× CPU
- [x] **2.3** Optimize text map (downscaled mask *or* adaptive `sampleStep`)
- [x] **2.3** Cache text map when dimensions unchanged
- [ ] **2.3** QA rebuild time after orientation change
- [x] **2.4** FPS sampling via ticker `deltaMS`
- [x] **2.4** Low-tier fallback behavior defined and implemented
- [ ] **2.4** Stress test rapid swipes
- [x] **2.5** Soft clamp particles inside canvas bounds in `integratePhysics`
- [ ] **2.5** QA edge taps do not empty the field permanently

### Phase 3 — Accessibility & polish

- [x] **3.1** Live `prefers-reduced-motion` media query listener
- [x] **3.1** Reduced-motion: disable interaction + optional lower particle count
- [x] **3.2** Loading state while Pixi initializes
- [x] **3.2** Error fallback (pattern + caption, no broken empty section)
- [x] **3.3** First-visit mobile interaction hint
- [x] **3.3** `sessionStorage` dismiss after first touch
- [x] **3.4** Improve screen reader labeling
- [x] **3.4** Remove `cursor-crosshair` on mobile

### Phase 4 — Cleanup & DX

- [x] **4.1** Remove unused `getTextBounds` / `randomPointInTextHalo`
- [x] **4.2** Configure ESLint (`next lint` strict)
- [x] **4.2** Fix any lint issues in saffron files
- [x] **4.3** Document tuning constants in `viewportProfile.ts`

### Testing sign-off

- [ ] **T1–T8** Mobile manual tests passed
- [ ] **T9–T11** Desktop / hybrid tests passed
- [x] `npm run build` passes
- [ ] No new console errors on homepage load
- [ ] Stakeholder sign-off on premium feel (tap + swipe + density)

---

## 9. Tuning Reference (current mobile defaults)

| Constant | Value | Location | Affects |
|----------|-------|----------|---------|
| `backgroundParticleCount` | 4800 | `viewportProfile.ts` | Full-screen carpet density |
| `maxTextParticles` | 2600 | `viewportProfile.ts` | "Baba" letter density cap |
| `sampleStep` | 1 | mobile `textMapOptions` | Text map resolution |
| `fontWeight` | 500 | mobile `textMapOptions` | Letterform thickness |
| `textTargetThreadSizePx` | 9.5 | `viewportProfile.ts` | Text thread scale |
| `targetThreadSizePx` | 10.5 | `viewportProfile.ts` | Background thread scale |
| `shockwaveRadius` | 100 | `viewportProfile.ts` | Tap ripple reach |
| `shockwaveStrength` | 9 | `viewportProfile.ts` | Tap impulse |
| `brushRadius` | 84 | `viewportProfile.ts` | Swipe reach |
| `pushStrength` | 3.0 touch / 4.2 desktop | `viewportProfile.ts` | Swipe impulse |
| `linearFriction` | 0.96 | `DEFAULTS` | Glide decay |
| `spinFriction` | 0.95 | `DEFAULTS` | Spin decay |
| `blendFeatherRatio` | 0.38 | `rebuildField` | Edge softening |
| DPR cap | 2 | `viewportProfile.ts` | Render resolution |

---

## 10. Suggested Delivery Order

```
Week 1:  Phase 1 (all) → immediate feel + correctness fixes
Week 1:  Phase 2.1, 2.2, 2.5 → biggest perf / UX wins
Week 2:  Phase 2.3, 2.4 → deeper optimization if needed after QA
Week 2:  Phase 3 → polish + a11y
Anytime: Phase 4 → cleanup
```

Ship Phase 1 as a single PR; Phase 2 items can be separate PRs per task group for easier review.

---

*End of plan.*
