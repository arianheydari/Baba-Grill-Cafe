import type { TextMapOptions } from './buildTextSpawnPoints';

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
  /** Edge-to-edge background carpet — independent of text layer. */
  backgroundParticleCount: 4800,
  maxTextParticles: 2600,
  minParticles: 4800,
  maxParticles: 7800,
  particleDensity: 0.000038,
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
