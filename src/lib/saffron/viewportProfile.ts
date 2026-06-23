import type { TextMapOptions } from './buildTextSpawnPoints';

/**
 * Saffron viewport tuning — single source of truth for particle budgets and touch feel.
 *
 * | Constant / block          | Affects |
 * |---------------------------|---------|
 * | MOBILE_BREAKPOINT (768)   | `compact` vs `desktop` device tier |
 * | MAX_DEVICE_PIXEL_RATIO (2)| WebGL render resolution cap |
 * | DESKTOP.min/maxParticles  | Desktop particle budget floor/ceiling |
 * | DESKTOP.particleDensity   | Desktop particles per px² when no fixed count |
 * | COMPACT.backgroundParticleCount (4800) | Compact full-screen carpet density |
 * | COMPACT.maxTextParticles (2600) | "Baba" text layer cap on compact |
 * | COMPACT.particleDensity   | Compact density fallback |
 * | COMPACT.targetThreadSizePx (10.5) | Background thread scale on compact |
 * | COMPACT.textTargetThreadSizePx (9.5) | Text thread scale on compact |
 * | COMPACT.textMapOptions.sampleStep (1) | Text mask scan resolution |
 * | COMPACT.textMapOptions.fontWeight (500) | "Baba" letterform thickness |
 * | COMPACT.enableBlendFeather  | Soft edge ring around wordmark on compact |
 * | TOUCH_INTERACTION.brushRadius (84) | Swipe reach (`pointer: coarse`) |
 * | TOUCH_INTERACTION.shockwaveRadius (100) | Tap ripple reach on touch |
 * | TOUCH_INTERACTION.shockwaveStrength (9) | Tap impulse on touch |
 * | TOUCH_INTERACTION.pushStrength (3.0) | Swipe impulse on touch |
 * | DESKTOP.brushRadius (60)  | Mouse hover/drag reach |
 * | DESKTOP.shockwaveRadius (190) | Mouse click ripple reach |
 * | DESKTOP.shockwaveStrength (22) | Mouse click impulse |
 * | DESKTOP.pushStrength (4.2) | Mouse drag impulse |
 * | DESKTOP_SPAWN.textParticleBudgetRatio (0.48) | Desktop text vs background split |
 */

export const MOBILE_BREAKPOINT = 768;
export const MAX_DEVICE_PIXEL_RATIO = 2;

export type DeviceTier = 'compact' | 'desktop';

export interface ViewportProfile {
  /** Width below mobile breakpoint — drives particle budget, text map, antialias. */
  isCompact: boolean;
  /** Coarse pointer device — drives touch interaction radii and thresholds. */
  isTouch: boolean;
  minParticles: number;
  maxParticles: number;
  particleDensity: number;
  /** Fixed background count on compact viewports — overrides density-based calculation when set. */
  backgroundParticleCount?: number;
  maxTextParticles?: number;
  brushRadius: number;
  shockwaveRadius: number;
  shockwaveStrength: number;
  pushStrength: number;
  targetThreadSizePx: number;
  textTargetThreadSizePx: number;
  textParticleBudgetRatio: number;
  textHaloBackgroundRatio: number;
  textHaloPaddingRatio: number;
  enableBlendFeather: boolean;
  textMapOptions: TextMapOptions;
}

const DESKTOP = {
  minParticles: 6000,
  maxParticles: 12000,
  particleDensity: 0.000017,
  brushRadius: 60,
  shockwaveRadius: 190,
  shockwaveStrength: 22,
  pushStrength: 4.2,
  targetThreadSizePx: 11,
  textTargetThreadSizePx: 11,
  textMapOptions: {
    fontSizeRatio: 0.42,
    sampleStep: 3,
  },
} as const;

const COMPACT = {
  /**
   * Historically tuned around ~4800 background threads on a "typical" phone viewport.
   * We now keep *density* uniform as height grows by using `particleDensity` rather than
   * a fixed count, so taller viewports automatically populate new space.
   */
  backgroundParticleCount: 4800,
  maxTextParticles: 2600,
  minParticles: 4800,
  maxParticles: 7800,
  /**
   * Compact density calibrated to yield ~4800 background particles around ~375×812.
   * (375*812*0.000016 ≈ 4872)
   */
  particleDensity: 0.000016,
  targetThreadSizePx: 10.5,
  textTargetThreadSizePx: 9.5,
  textParticleBudgetRatio: 1,
  textHaloBackgroundRatio: 0,
  textHaloPaddingRatio: 0,
  enableBlendFeather: true,
  textMapOptions: {
    sampleStep: 1,
    fontWeight: 500,
  },
} as const;

/** Touch interaction tuning — applied when `pointer: coarse`, regardless of width. */
const TOUCH_INTERACTION = {
  brushRadius: 60 * 1.4,
  shockwaveRadius: 100,
  shockwaveStrength: 9,
  pushStrength: 3.0,
} as const;

const DESKTOP_SPAWN = {
  textParticleBudgetRatio: 0.48,
  textHaloBackgroundRatio: 0,
  textHaloPaddingRatio: 0,
  enableBlendFeather: false,
} as const;

export type PerformanceTier = 'high' | 'low';

export const SAFFRON_PERF_TIER_KEY = 'saffron-perf-tier';

export function getStoredPerformanceTier(): PerformanceTier {
  if (typeof sessionStorage === 'undefined') return 'high';
  return sessionStorage.getItem(SAFFRON_PERF_TIER_KEY) === 'low' ? 'low' : 'high';
}

export function storePerformanceTier(tier: PerformanceTier): void {
  if (typeof sessionStorage === 'undefined') return;
  sessionStorage.setItem(SAFFRON_PERF_TIER_KEY, tier);
}

export function isCoarsePointerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export function getDeviceTier(width: number): DeviceTier {
  return width < MOBILE_BREAKPOINT ? 'compact' : 'desktop';
}

/** @deprecated Use `getDeviceTier(width) === 'compact'` — coarse pointer no longer implies compact budget. */
export function isMobileViewport(width = window.innerWidth): boolean {
  return width < MOBILE_BREAKPOINT;
}

export function getCappedDevicePixelRatio(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
}

export function getViewportProfile(width: number, height: number): ViewportProfile {
  const isCompact = getDeviceTier(width) === 'compact';
  const isTouch = isCoarsePointerDevice();
  const isPortrait = height > width;

  if (!isCompact) {
    const touchRadii = isTouch
      ? {
          brushRadius: TOUCH_INTERACTION.brushRadius,
          shockwaveRadius: TOUCH_INTERACTION.shockwaveRadius,
          shockwaveStrength: TOUCH_INTERACTION.shockwaveStrength,
          pushStrength: TOUCH_INTERACTION.pushStrength,
        }
      : {
          brushRadius: DESKTOP.brushRadius,
          shockwaveRadius: DESKTOP.shockwaveRadius,
          shockwaveStrength: DESKTOP.shockwaveStrength,
          pushStrength: DESKTOP.pushStrength,
        };

    return {
      isCompact: false,
      isTouch,
      minParticles: DESKTOP.minParticles,
      maxParticles: DESKTOP.maxParticles,
      particleDensity: DESKTOP.particleDensity,
      targetThreadSizePx: DESKTOP.targetThreadSizePx,
      textTargetThreadSizePx: DESKTOP.textTargetThreadSizePx,
      textParticleBudgetRatio: DESKTOP_SPAWN.textParticleBudgetRatio,
      textHaloBackgroundRatio: DESKTOP_SPAWN.textHaloBackgroundRatio,
      textHaloPaddingRatio: DESKTOP_SPAWN.textHaloPaddingRatio,
      enableBlendFeather: DESKTOP_SPAWN.enableBlendFeather,
      textMapOptions: { ...DESKTOP.textMapOptions },
      ...touchRadii,
    };
  }

  return {
    isCompact: true,
    isTouch,
    minParticles: COMPACT.minParticles,
    maxParticles: COMPACT.maxParticles,
    particleDensity: COMPACT.particleDensity,
    backgroundParticleCount: COMPACT.backgroundParticleCount,
    maxTextParticles: COMPACT.maxTextParticles,
    brushRadius: TOUCH_INTERACTION.brushRadius,
    shockwaveRadius: TOUCH_INTERACTION.shockwaveRadius,
    shockwaveStrength: TOUCH_INTERACTION.shockwaveStrength,
    pushStrength: TOUCH_INTERACTION.pushStrength,
    targetThreadSizePx: COMPACT.targetThreadSizePx,
    textTargetThreadSizePx: COMPACT.textTargetThreadSizePx,
    textParticleBudgetRatio: COMPACT.textParticleBudgetRatio,
    textHaloBackgroundRatio: COMPACT.textHaloBackgroundRatio,
    textHaloPaddingRatio: COMPACT.textHaloPaddingRatio,
    enableBlendFeather: COMPACT.enableBlendFeather,
    textMapOptions: {
      ...COMPACT.textMapOptions,
      fontSizeRatio: isPortrait ? 0.26 : 0.32,
      isMobile: true,
      isPortrait,
    },
  };
}
