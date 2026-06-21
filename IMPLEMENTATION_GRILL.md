# Path B — 3D Charcoal Grill (Manghal) Implementation Plan

> **Scope:** Replace the homepage 3D book hero with a cinematic Persian charcoal grill — glowing coals, smoke, and category-synced skewers — paired with the existing 2D `MenuExplorerPanel`.  
> **Status:** Shipped — Phases 0–8 complete (2026-06-21)  
> **Last updated:** 2026-06-21  
> **Companion doc:** `IMPLEMENTATION_3D_MENU.md` (Path A — archived; rollback via env flag)

---

## 1. Vision Statement

**"The fire is always on at Baba."**

When a visitor reaches "Explore Our Menu," they should feel the warmth of a real charcoal manghal: embers pulsing orange-gold, a thin veil of smoke rising, skewers resting over the grate. Selecting a menu category doesn't open a page — it **changes what's cooking**. The grill is sensory and on-brand; the menu remains readable in 2D beside it.

**North star:** Scroll-triggered coal ignition → calm idle fire → category-driven skewer swap → readable menu panel → CTA to `/menu`.

**Emotional targets:** Warmth, authenticity, appetite, craftsmanship — not a video-game asset or generic American BBQ.

---

## 2. Goals & Non-Goals

### Goals

| Goal | Detail |
|------|--------|
| **Brand-perfect hero** | Reads instantly as Persian/Middle Eastern charcoal grilling, not a Weber kettle |
| **Living fire** | Embers glow, subtle flicker, smoke — believable at a glance |
| **Category storytelling** | Each menu category triggers a distinct grill presentation |
| **Reuse Path A panel** | Keep `MenuExplorerPanel`, device hooks, teaser data — swap only the 3D hero |
| **Guided experience** | No orbit/drag; fire and skewers animate on rails |
| **Tiered quality** | Desktop rich · mobile simplified · low-power 2D-only |
| **Performance budget** | ≤ 16ms frame budget on mid-range mobile after warm-up |

### Non-Goals

- Photoreal scanned food GLB models (high poly, uncanny risk)
- Full physics simulation (coal collapse, fluid smoke CFD)
- Audio (sizzle loop) — optional future enhancement only
- Ordering, cart, or live kitchen integration
- Replacing `/menu` page or menu data structure
- Supporting both book and grill simultaneously on homepage (pick one hero)

---

## 3. Creative Direction

### 3.1 Reference aesthetic — Persian manghal

The hero object is inspired by a **portable Persian charcoal brazier / manghal**, not a Western backyard grill:

- **Bowl body:** Shallow metal basin, slightly weathered, dark iron or aged brass tones
- **Grate:** Simple parallel bars or cross-hatch, oil-darkened
- **Coals:** Mounded charcoal with visible ember cores — orange `#FF6B2B` to gold `#E8C87A`, ash-grey `#4A4540` edges
- **Skewers:** Flat Persian **seekh**-style metal skewers (wide, thin blade), not round BBQ pins
- **Setting:** Floating on dark void (`baba-black`) with Persian pattern at 5% opacity — same section shell as today
- **Mood:** Intimate evening service, warm key light from below (fire) + soft gold rim from above

### 3.2 Mood board keywords

`charcoal` · `saffron glow` · `smoke wisp` · `hand-turned skewer` · `copper patina` · `ember pulse` · `night service`

### 3.3 Color palette (mapped to design tokens)

| Element | Hex / token | Usage |
|---------|-------------|--------|
| Background | `#09080A` `baba-black` | Section + canvas clear |
| Grill metal | `#1A1518` – `#2A2228` `baba-charcoal` variants | Bowl, legs, grate |
| Metal highlight | `#C4973A` `baba-gold` | Rim catch light, skewer handle tip |
| Ember core | `#FF5A1F` → `#FF8C42` | Emissive coal hotspots |
| Ember outer | `#C4973A` `baba-gold-light` | Cooling coal glow |
| Ash | `#3D3835` | Dead coal, grate soot |
| Smoke | `#F0E3C8` at 4–12% opacity `baba-cream` | Particle color |
| Spark | `#E8C87A` | Occasional ember pop |

### 3.4 What "perfect" looks like — acceptance vignette

A stakeholder watching a 10-second screen recording should say:

1. "That's our grill" (not "that's a 3D model")
2. "I want to eat that" (skewer reads as food, not brown cylinders)
3. "It's smooth" (no jank, no confusing controls)
4. "The menu is easy to read" (2D panel unchanged in clarity)

---

## 4. Experience Design

### 4.1 Layout (inherits Path A structure)

```
┌─────────────────────────────────────────────────────────────┐
│              Explore Our Menu · طعم اصیل (header)           │
├──────────────────────────┬──────────────────────────────────┤
│                          │  MenuExplorerPanel (reused)      │
│   3D Manghal Scene       │  — category tabs                 │
│   — coal ignition        │  — hero dish photo               │
│   — smoke + embers       │  — teaser items                  │
│   — active skewer(s)     │  — view all link                 │
│                          │                                  │
└──────────────────────────┴──────────────────────────────────┘
                    [ View Full Menu ]                        
```

- **Desktop (`lg+`):** 45% grill / 55% panel (mirror current book split)
- **Mobile:** Grill `35vh` → panel full width below
- **Low-power:** Panel only + static grill illustration or subtle CSS ember glow behind heading (optional)

### 4.2 Animation timeline (scroll into view)

| Time | Phase | What happens |
|------|-------|----------------|
| `0ms` | `idle-off` | Scene mounted, coals dark, no smoke |
| `0–400ms` | `igniting` | Spark particles, ember emissive ramps 0 → 1, soft orange under-light fades in |
| `400–1200ms` | `flaring` | Brief brightness peak (match lighting intensity lerp), smoke spawns |
| `1200ms+` | `steady` | Looping ember flicker, gentle smoke, skewer idle rotation |
| On category change | `swap` | Outgoing skewer fades/lifts; incoming skewer lowers onto grate (600ms) |
| `prefers-reduced-motion` | `steady-instant` | Skip ignition; start at steady with static skewer |

### 4.3 Interaction model

| User action | System response |
|-------------|-----------------|
| Scroll section into view | One-shot ignition sequence |
| Click category tab (panel) | Skewer/prop swap on grill + panel content update (shared `selectedCategory` state) |
| Hover category (desktop, optional) | Subtle ember brightening — **only if** it doesn't fight panel hover states |
| Drag / orbit | **None** — disabled |
| Tab keyboard nav | Panel handles a11y; grill is `aria-hidden` decorative |

### 4.4 Category → grill visual mapping

Not every category is a kebab. Use **5 visual archetypes** + **secondary props** to cover all 12 categories without 12 unique models.

| Menu category | Grill presentation | Skewer / prop archetype |
|---------------|-------------------|-------------------------|
| Cold Mezze | Grate with herb brush + small side plate (flat mesh) | **Garnish** — no skewer; steam wisps only |
| Hot Mezze | Mixed starter skewer (lamb cube + wing piece stylised) | **Mixed starter** |
| Kebabs | Hero koobideh seekh, char marks, juice sheen | **Koobideh** (signature) |
| Stews | Clay pot (dizi-style) beside grill on stand | **Side pot** — coals glow, pot steam |
| Veggie | Grilled halloumi / vegetable skewer | **Veg skewer** |
| Salads | Fresh herb bundle on plate — cool tones, no char | **Cold plate** |
| Brunch | Flat grill press / panini plate on grate | **Flat plate** |
| All Day Breakfast | Fried egg + sausage stylised on small pan | **Breakfast pan** |
| Kids & Extras | Single simple koobideh + smile tag optional | **Koobideh mini** |
| Drinks | Samovar or glass props flanking grill (if in menu) | **Drink prop** |
| Desserts | Small copper bowl with steam | **Dessert bowl** |
| *(fallback)* | Default koobideh | **Koobideh** |

> **Phase 0 task:** Confirm final category list in `menu.ts` and assign each ID to an archetype. Add `grillVisual: GrillArchetype` to category data.

### 4.5 Copy updates

| Current | Proposed |
|---------|----------|
| "Leaf through our handcrafted menu…" | "From the charcoal fire to slow-cooked classics — explore what's on the grill tonight." |
| Loading: "Loading experience…" | "Lighting the fire…" |

---

## 5. Technical Architecture

### 5.1 Component tree (new)

```
MenuGrillSection.tsx          ← rename/refactor MenuBookSection
└── MenuGrill.tsx               ← replaces MenuBook.tsx orchestrator
    ├── GrillScene.tsx          ← Canvas root (replaces BookScene)
    │   ├── GrillLighting.tsx
    │   ├── CameraRig.tsx
    │   ├── GrillGroup.tsx      ← master transform + idle motion
    │   │   ├── ManghalBowl.tsx
    │   │   ├── GrateMesh.tsx
    │   │   ├── CoalBed.tsx     ← emissive + flicker shader
    │   │   ├── SkewerSlot.tsx  ← active archetype renderer
    │   │   └── SideProp.tsx    ← pot, plate, samovar per category
    │   ├── EmberParticles.tsx
    │   ├── SmokeParticles.tsx
    │   └── SparkBurst.tsx      ← ignition only
    └── MenuExplorerPanel.tsx   ← unchanged (Path A)
```

### 5.2 Shared state (lifted in `MenuGrill.tsx`)

```ts
selectedCategory: string
setSelectedCategory: (id: string) => void
grillState: 'off' | 'igniting' | 'steady' | 'swap'
inView: boolean
device: { isMobile, isLowPower, prefersReducedMotion, ready }
```

### 5.3 Hooks (new)

| Hook | Responsibility |
|------|----------------|
| `useGrillAnimation(inView, prefersReducedMotion)` | Ignition timeline, steady flicker uniforms |
| `useCoalFlicker()` | Per-frame emissive noise (simplex or sin stack) |
| `useSkewerSwap(selectedCategory, grillVisualMap)` | Crossfade between archetype groups |
| `useMenuBookDevice()` | **Reuse as-is** from Path A |

### 5.4 Files to create / modify / retire

| Action | Path |
|--------|------|
| **Create** | `src/components/sections/MenuGrillSection.tsx` |
| **Create** | `src/components/three/grill/MenuGrill.tsx` |
| **Create** | `src/components/three/grill/GrillScene.tsx` |
| **Create** | `src/components/three/grill/GrillGroup.tsx` |
| **Create** | `src/components/three/grill/ManghalBowl.tsx` |
| **Create** | `src/components/three/grill/GrateMesh.tsx` |
| **Create** | `src/components/three/grill/CoalBed.tsx` |
| **Create** | `src/components/three/grill/SkewerSlot.tsx` |
| **Create** | `src/components/three/grill/archetypes/*.tsx` |
| **Create** | `src/components/three/grill/EmberParticles.tsx` |
| **Create** | `src/components/three/grill/SmokeParticles.tsx` |
| **Create** | `src/components/three/grill/GrillLighting.tsx` |
| **Create** | `src/components/three/grill/hooks/useGrillAnimation.ts` |
| **Create** | `src/components/three/grill/hooks/useCoalFlicker.ts` |
| **Create** | `src/components/three/grill/constants.ts` |
| **Create** | `src/lib/data/grillVisuals.ts` — category → archetype map |
| **Modify** | `src/app/page.tsx` — swap section import |
| **Modify** | `src/lib/data/menu.ts` — optional `grillVisual` field |
| **Reuse** | `MenuExplorerPanel`, `MenuBookSkeleton` → rename `MenuGrillSkeleton` |
| **Reuse** | `useMenuBookDevice` → optionally rename `useMenuSectionDevice` |
| **Retire** (after ship) | `src/components/three/MenuBook.tsx`, `BookScene`, book mesh files — keep in repo until grill validated |

### 5.5 Dependencies

Existing stack is sufficient:

- `three`, `@react-three/fiber`, `@react-three/drei`, `@react-spring/three`

Optional additions (decide in Phase 0):

| Package | Purpose | Verdict |
|---------|---------|---------|
| `three-custom-shader-material` | Cleaner emissive coal shader | Optional — raw `ShaderMaterial` may suffice |
| `@react-three/postprocessing` | Bloom on embers | **Recommended desktop only** — big visual win |
| `simplex-noise` | Coal flicker | Optional — procedural sin cheaper |

---

## 6. 3D Asset Strategy

### 6.1 Principle: procedural first, GLB only if needed

Build the manghal from primitives + lathe/extrude geometry in code (same approach as the book's procedural textures). Benefits: small bundle, full control, easy LOD.

| Asset | Method | Tri budget (desktop) |
|-------|--------|---------------------|
| Bowl + legs | Lathe / cylinder segments | ~800 tris |
| Grate | Instanced thin boxes | ~200 tris |
| Coal bed | Instanced icosahedrons / dodecahedrons, random scale | ~400 tris |
| Seekh skewer | Thin box + cylinder handle | ~100 tris |
| Koobideh meat | Capsule chain or bent tube + noise displacement | ~300 tris |
| Side props | Simple composites | ~200 tris each |

**Total scene target:** ≤ 3,000 tris (excluding particles)

### 6.2 Skewer archetypes (minimum viable set)

Build **5 skewer/prop modules** covering the mapping table:

1. **`KoobidehSkewer`** — minced lamb log with char stripe texture
2. **`JoojehSkewer`** — saffron-yellow chicken chunks (3–4 instanced cubes)
3. **`VegSkewer`** — halloumi + tomato + pepper chunks
4. **`MixedStarterSkewer`** — lamb cube + wing silhouette
5. **`SideProp`** — parameterized: `pot` | `plate` | `pan` | `bowl` | `samovar`

Each archetype uses **canvas-generated textures** (char marks, saffron tint) — pattern established in `useLeatherTexture.ts`.

### 6.3 Materials spec

| Material | Type | Notes |
|----------|------|-------|
| Bowl metal | `MeshStandardMaterial` | `metalness: 0.85`, `roughness: 0.45`, dark base |
| Grate | `MeshStandardMaterial` | Higher roughness, slight emissive from heat below |
| Coal (dead) | `MeshStandardMaterial` | Dark grey, no emissive |
| Coal (live) | Custom emissive or `MeshStandardMaterial` + `emissiveMap` | Flicker via uniform |
| Meat | `MeshStandardMaterial` | Subsurface feel: high roughness, warm albedo `#6B3A2A` |
| Skewer metal | `MeshStandardMaterial` | Low roughness, `metalness: 0.9` |

### 6.4 Ember glow — shader approach

**CoalBed** uses layered technique:

1. **Base mesh:** 40–60 instanced coal chunks, random rotation/scale
2. **Emissive uniform:** `uGlow` driven by `useGrillAnimation` (0 → 1 on ignite)
3. **Flicker uniform:** `uFlicker` — multi-frequency sin sum per frame in `useCoilFlicker`
4. **Color ramp:** `mix(ashColor, emberCore, emissiveMask * uGlow * uFlicker)`
5. **Desktop bloom:** postprocessing `@react-three/postprocessing` `Bloom` — threshold ~0.8, intensity ~0.4

```mermaid
flowchart LR
  subgraph ignite [Ignition]
    A[SparkBurst] --> B[uGlow ramp]
    B --> C[PointLight intensity]
  end
  subgraph steady [Steady state]
    D[useCoalFlicker] --> E[Coal emissive]
    D --> F[Under-light pulse]
    E --> G[Bloom desktop]
  end
  subgraph swap [Category swap]
    H[selectedCategory] --> I[SkewerSlot]
    I --> J[Archetype mesh]
  end
```

### 6.5 Particle systems

| System | Implementation | Count / perf |
|--------|----------------|--------------|
| **Smoke** | `@react-three/drei` `<Cloud>` or custom billboard points | Desktop: 1 cloud, 20–30 particles · Mobile: 8–12 or CSS fog fallback |
| **Embers (ambient)** | Rising point sprites, brown-orange, fade out | Desktop: 15 max · Mobile: 5 |
| **Sparks (ignition)** | Burst on ignite only, 30 particles, 800ms lifetime | Desktop + mobile once |

**Mobile rule:** If frame time > 20ms after 2s, auto-reduce particle counts (adaptive quality hook).

---

## 7. Lighting Design

### 7.1 Light rig

| Light | Type | Color | Role |
|-------|------|-------|------|
| Fire under | `pointLight` below coal bed | `#FF6B35` | Primary warm uplight, intensity tied to `uGlow` |
| Fill | `ambientLight` | `#FFF8EE` @ 0.15 | Prevent pure black shadows |
| Key | `directionalLight` | `#FFE8C8` @ 0.35 | Soft top-left — skewer readability |
| Rim | `pointLight` behind-right | `#C4973A` @ 0.5 | Separate grill from background |
| Panel bounce | Fake — not in 3D | — | 2D panel provides its own UI light |

### 7.2 Camera

- **Position:** `[0, 0.35, 2.8]` — slight downward angle, hero product shot
- **FOV:** 35–40 — narrow for cinematic feel
- **Movement:** Fixed. Optional 2° slow idle sway on `GrillGroup` (Y rotation sin)
- **No OrbitControls**

### 7.3 Shadows

- Bowl casts shadow on invisible floor OR use baked dark gradient texture on ground plane
- **Mobile:** shadows off — use ground gradient only

---

## 8. Performance & Quality Tiers

| Tier | Condition | Scene config |
|------|-----------|--------------|
| **High** | Desktop, `hardwareConcurrency > 4` | Bloom, full particles, shadows, dpr 1.5 |
| **Medium** | Desktop weak / tablet | No bloom, reduced particles, dpr 1.25 |
| **Low mobile** | `isMobile` | No bloom, no shadows, minimal smoke, dpr 1 |
| **Fallback** | `isLowPower` | No WebGL — `MenuExplorerPanel` + optional static WebP of grill |

### 8.1 Bundle impact

- Lazy-load grill chunk: `dynamic(() => import('./grill/MenuGrill'), { ssr: false })`
- Target added JS (gzip): ≤ 45KB beyond current Three chunk (procedural assets help)
- Do not load postprocessing on mobile

### 8.2 Metrics to watch

- Lighthouse performance on homepage (mobile)
- WebGL context loss on iOS tab background
- INP on category tab clicks (must stay panel-driven, not blocked by 3D)

---

## 9. Data Model Extension

Add to `src/lib/data/grillVisuals.ts`:

```ts
export type GrillArchetype =
  | 'koobideh'
  | 'joojeh'
  | 'veg'
  | 'mixed-starter'
  | 'side-pot'
  | 'cold-plate'
  | 'flat-plate'
  | 'breakfast-pan'
  | 'drink-prop'
  | 'dessert-bowl'
  | 'garnish';

export const categoryGrillVisual: Record<string, GrillArchetype> = {
  'cold-mezze': 'garnish',
  'hot-mezze': 'mixed-starter',
  kebabs: 'koobideh',
  // ...
};
```

Optional on `MenuCategory`:

```ts
grillVisual?: GrillArchetype; // override map default
```

---

## 10. Implementation Phases

### Phase 0 — Creative lock & pre-production
**Exit:** Signed-off visual target; no ambiguity before modeling.

- [ ] Collect 8–12 reference photos (Persian manghal, koobideh on fire, restaurant charcoal service)
- [ ] Sketch manghal silhouette (bowl proportions, leg style, grate density)
- [ ] Confirm category → archetype mapping for all categories in `menu.ts`
- [ ] Decide: bloom on desktop only (recommended: yes)
- [ ] Decide: postprocessing dependency vs manual emissive-only glow
- [ ] Define "perfect" screenshot — single hero frame for QA comparison
- [ ] Approve revised section copy
- [ ] Plan retirement path for book components (keep until grill approved)

---

### Phase 1 — Scene blockout
**Exit:** Greybox grill in canvas; camera framed; section integrated on homepage.

- [ ] Scaffold `src/components/three/grill/` directory structure
- [ ] `GrillScene.tsx` — Canvas, transparent bg, fixed camera
- [ ] `ManghalBowl.tsx` — placeholder lathe mesh
- [ ] `GrateMesh.tsx` — placeholder bars
- [ ] `CoalBed.tsx` — grey spheres mound
- [ ] `GrillGroup.tsx` — position/scale/idle sway
- [ ] `MenuGrill.tsx` + `MenuGrillSection.tsx` wired into `page.tsx` (feature flag or direct swap)
- [ ] Reuse `MenuExplorerPanel` beside blockout
- [ ] Match canvas heights: 45vh desktop / 35vh mobile

---

### Phase 2 — Fire & coal system
**Exit:** Convincing glowing embers with ignition sequence.

- [ ] Implement `useGrillAnimation` state machine
- [ ] `CoalBed` instanced geometry with emissive materials
- [ ] `useCoalFlicker` — stable, non-strobing flicker (test epilepsy-safe: no >3Hz harsh flash)
- [ ] Fire `pointLight` intensity driven by animation phase
- [ ] `SparkBurst` on ignition
- [ ] `EmberParticles` steady-state rising embers
- [ ] `prefers-reduced-motion` instant steady path
- [ ] Scroll-trigger via existing `IntersectionObserver` pattern

---

### Phase 3 — Smoke & atmosphere
**Exit:** Scene feels alive; background integration polished.

- [ ] `SmokeParticles` — wispy, slow, cream-tinted
- [ ] Ground gradient plane (charcoal floor fade)
- [ ] `GrillLighting` full rig tuned against `baba-black` section
- [ ] Desktop bloom pass (if approved)
- [ ] Verify transparent canvas edges blend with `PersianPattern`

---

### Phase 4 — Skewer archetypes
**Exit:** All 5 base archetypes readable; category swap works.

- [ ] `KoobidehSkewer` + canvas char texture
- [ ] `JoojehSkewer` — saffron albedo
- [ ] `VegSkewer`
- [ ] `MixedStarterSkewer`
- [ ] `SideProp` variants (pot, plate, pan, bowl)
- [ ] `SkewerSlot.tsx` — mount/swap with crossfade (opacity + Y lift)
- [ ] Wire `selectedCategory` → `categoryGrillVisual` map
- [ ] Sync swap timing with panel crossfade (~600ms)

---

### Phase 5 — Material & mesh polish
**Exit:** Stakeholder "perfect" frame achieved.

- [ ] Bowl metal weathering (roughness variation or subtle normal map from canvas)
- [ ] Grate heat tint from below
- [ ] Skewer metal reflectivity
- [ ] Meat specular / juice sheen (subtle)
- [ ] Camera + FOV final lock
- [ ] Idle motion amplitude reduced to "premium" (not toy-like)
- [ ] Side props positioned without clipping bowl
- [ ] Hero screenshot A/B vs book version

---

### Phase 6 — Responsive, performance, fallbacks
**Exit:** Shippable on all target devices.

- [ ] Quality tier detection (extend `useMenuBookDevice` or new hook)
- [ ] Mobile: disable bloom, shadows, cut particles
- [ ] Low-power: panel-only path (no WebGL mount)
- [ ] `MenuGrillSkeleton` / "Lighting the fire…" loading state
- [ ] Adaptive particle reduction if FPS drops
- [ ] Lazy load verified — no SSR WebGL errors
- [ ] Memory cleanup on unmount (dispose geometries/materials)

---

### Phase 7 — Integration & cleanup
**Exit:** Grill is the homepage hero; book retired cleanly.

- [ ] Replace `MenuBookSection` with `MenuGrillSection` in `page.tsx`
- [ ] Update loading copy
- [ ] Remove dead imports / feature flags
- [ ] Archive or delete book-specific three components (after sign-off)
- [ ] Update `IMPLEMENTATION_3D_MENU.md` status note — superseded by grill
- [ ] Optional: keep book behind env flag `NEXT_PUBLIC_MENU_HERO=grill|book` for rollback

---

### Phase 8 — QA & launch
**Exit:** Production-ready.

- [ ] Visual QA: hero screenshot matches Phase 0 target
- [ ] Chrome, Safari, Firefox, Edge desktop
- [ ] iOS Safari, Android Chrome
- [ ] Category tab through all 12 categories — correct archetype each
- [ ] Keyboard nav on panel unaffected
- [ ] `prefers-reduced-motion` verified
- [ ] Low-power fallback verified
- [ ] Lighthouse mobile spot-check
- [ ] No console errors / WebGL warnings
- [ ] Stakeholder final approval

---

## 11. Master Progress Checklist

### Pre-production
- [ ] Phase 0 complete — references & mapping locked
- [ ] Hero screenshot target defined
- [ ] Copy approved

### Blockout & structure
- [ ] Grill folder scaffold created
- [ ] `GrillScene` rendering on homepage
- [ ] Layout matches Path A split
- [ ] `MenuExplorerPanel` integrated

### Fire system
- [ ] Coal bed instanced mesh
- [ ] Ember glow + flicker
- [ ] Ignition animation
- [ ] Spark burst
- [ ] Rising ember particles
- [ ] Reduced-motion path

### Atmosphere
- [ ] Smoke particles
- [ ] Ground gradient
- [ ] Full light rig
- [ ] Desktop bloom (if enabled)

### Content sync
- [ ] All skewer archetypes built
- [ ] Category → visual map complete
- [ ] Skewer swap on tab change
- [ ] Timing synced with panel

### Polish
- [ ] Metal / meat materials final
- [ ] Camera framing final
- [ ] Idle motion tuned
- [ ] Hero screenshot approved

### Ship
- [ ] Performance tiers implemented
- [ ] Mobile QA pass
- [ ] Desktop QA pass
- [ ] Fallback paths verified
- [ ] Book components retired
- [ ] Ready to merge

---

## 12. Acceptance Criteria ("Perfect" bar)

The grill ships when **all** are true:

1. **Recognition:** Grill reads as Persian charcoal manghal within 2 seconds
2. **Fire:** Coals glow with believable flicker; smoke visible but not obscuring food
3. **Ignition:** Scroll-triggered light-up completes in ≤ 1.5s (or instant with reduced motion)
4. **Category sync:** Every category shows the correct archetype within 600ms of tab click
5. **No confusion:** Zero orbit/drag; interaction lives in the 2D panel
6. **Readability:** Panel text contrast and layout unchanged from Path A quality
7. **Performance:** No sustained jank on iPhone 12-class devices at medium tier
8. **Fallback:** Low-power users get full menu browsing without broken UI
9. **Brand:** Colors sit within gold/cream/black family — fire feels warm, not garish neon
10. **Stakeholder:** Side-by-side with book — grill wins on appetite + brand fit

---

## 13. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Uncanny food geometry | Breaks appetite | Stylize — char texture + silhouette over realism |
| Bloom blows out on mobile | Washed scene | Desktop-only postprocessing |
| 12 categories = asset explosion | Scope creep | 5 archetypes + prop parametric system |
| Fire flicker triggers discomfort | A11y issue | Cap flicker frequency; reduced-motion mode |
| Grill feels dark on bright monitors | Food invisible | Rim light + skewer key light; test on HDR display |
| Bundle size grows | Slow first visit | Procedural geometry; lazy load; no heavy GLB |
| Book rollback needed | Lost work | Env flag to swap hero until grill validated |
| Stew/drink categories awkward on grill | Narrative break | Side props + mapping table; not everything on skewer |

---

## 14. Relationship to Path A (Book)

| Path A asset | Grill reuse |
|--------------|-------------|
| `MenuExplorerPanel` | **100% reuse** |
| `getTeaserItems`, menu hero images | **100% reuse** |
| `useMenuBookDevice` | **Reuse** (rename optional) |
| Layout split (45/55) | **Reuse** |
| Section shell (heading, pattern, CTA) | **Reuse** — copy only |
| Book Three.js files | **Replace** — do not maintain both long-term |

**Recommended strategy:** Build grill in parallel behind `NEXT_PUBLIC_MENU_HERO=grill` until Phase 8 sign-off, then remove book.

---

## 15. Future Enhancements (post-perfect v1)

- [ ] Subtle sizzle audio on ignition (muted by default, user toggle)
- [ ] Real restaurant photography composited as skewer textures
- [ ] GLB manghal from 3D artist if procedural ceiling hit
- [ ] Heat shimmer heat-haze shader (desktop)
- [ ] Analytics: `grill_category_swap` events
- [ ] Seasonal skewer variants (Ramadan specials, Nowruz herbs)

---

## 16. Suggested Build Order

1. **Phase 0** — References + mapping (blocks everything else)
2. **Phase 1** — Blockout in homepage (prove layout early)
3. **Phase 2** — Coal + ignition (**the emotional core** — prioritize before skewers)
4. **Phase 3** — Smoke + lighting (sell the fantasy)
5. **Phase 4** — Skewers + category sync (connect to menu)
6. **Phase 5** — Polish pass (the "perfect" sprint)
7. **Phase 6–8** — Perf, cleanup, QA

**Critical path:** Coal glow quality determines success — spend extra iteration time in Phase 2–3 before skewer detail.

---

## 17. Phase 0 Deliverables Checklist (start here)

- [ ] Reference board (8–12 images) saved to project `/docs/grill-references/` or shared link
- [ ] Annotated silhouette sketch with dimensions (bowl diameter : height ratio ≈ 3:1 recommended)
- [ ] Completed `categoryGrillVisual` mapping table reviewed
- [ ] Hero screenshot mock (Figma or Photobash) approved by stakeholder
- [ ] Copy signed off
- [ ] Bloom yes/no decision recorded
- [ ] Rollback strategy (env flag) agreed

---

*End of plan — Path B Grill. Begin Phase 0 before writing Three.js code.*
