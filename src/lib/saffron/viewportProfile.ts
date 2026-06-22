import type { TextMapOptions } from './buildTextSpawnPoints';

export const MOBILE_BREAKPOINT = 768;
export const MAX_DEVICE_PIXEL_RATIO = 2;

export interface ViewportProfile {
  isMobile: boolean;
  minParticles: number;
  maxParticles: number;
  particleDensity: number;
  /** Fixed background count on mobile — overrides density-based calculation when set. */
  backgroundParticleCount?: number;
  maxTextParticles?: number;
  brushRadius: number;
  shockwaveRadius: number;
  shockwaveStrength: number;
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
  targetThreadSizePx: 11,
  textTargetThreadSizePx: 11,
  textMapOptions: {
    fontSizeRatio: 0.42,
    sampleStep: 3,
  },
} as const;

const MOBILE = {
  /** Edge-to-edge background carpet — independent of text layer. */
  backgroundParticleCount: 4800,
  maxTextParticles: 2600,
  minParticles: 4800,
  maxParticles: 7800,
  particleDensity: 0.000038,
  brushRadius: 60 * 1.4,
  shockwaveRadius: 100,
  shockwaveStrength: 9,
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

const DESKTOP_SPAWN = {
  textParticleBudgetRatio: 0.48,
  textHaloBackgroundRatio: 0,
  textHaloPaddingRatio: 0,
  enableBlendFeather: false,
} as const;

export function isCoarsePointerDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export function isMobileViewport(width = window.innerWidth): boolean {
  return width < MOBILE_BREAKPOINT || isCoarsePointerDevice();
}

export function getCappedDevicePixelRatio(): number {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
}

export function getViewportProfile(width: number, height: number): ViewportProfile {
  const isMobile = width < MOBILE_BREAKPOINT || isCoarsePointerDevice();
  const isPortrait = height > width;

  if (!isMobile) {
    return {
      isMobile: false,
      ...DESKTOP,
      ...DESKTOP_SPAWN,
      textMapOptions: { ...DESKTOP.textMapOptions },
    };
  }

  return {
    isMobile: true,
    minParticles: MOBILE.minParticles,
    maxParticles: MOBILE.maxParticles,
    particleDensity: MOBILE.particleDensity,
    backgroundParticleCount: MOBILE.backgroundParticleCount,
    maxTextParticles: MOBILE.maxTextParticles,
    brushRadius: MOBILE.brushRadius,
    shockwaveRadius: MOBILE.shockwaveRadius,
    shockwaveStrength: MOBILE.shockwaveStrength,
    targetThreadSizePx: MOBILE.targetThreadSizePx,
    textTargetThreadSizePx: MOBILE.textTargetThreadSizePx,
    textParticleBudgetRatio: MOBILE.textParticleBudgetRatio,
    textHaloBackgroundRatio: MOBILE.textHaloBackgroundRatio,
    textHaloPaddingRatio: MOBILE.textHaloPaddingRatio,
    enableBlendFeather: MOBILE.enableBlendFeather,
    textMapOptions: {
      ...MOBILE.textMapOptions,
      fontSizeRatio: isPortrait ? 0.26 : 0.32,
      isMobile: true,
      isPortrait,
    },
  };
}
