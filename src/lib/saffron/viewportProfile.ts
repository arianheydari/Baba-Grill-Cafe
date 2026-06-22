import type { TextMapOptions } from './buildTextSpawnPoints';

export const MOBILE_BREAKPOINT = 768;
export const MAX_DEVICE_PIXEL_RATIO = 2;

export interface ViewportProfile {
  isMobile: boolean;
  minParticles: number;
  maxParticles: number;
  particleDensity: number;
  brushRadius: number;
  shockwaveRadius: number;
  targetThreadSizePx: number;
  textMapOptions: TextMapOptions;
}

const DESKTOP = {
  minParticles: 6000,
  maxParticles: 12000,
  particleDensity: 0.000017,
  brushRadius: 60,
  shockwaveRadius: 190,
  targetThreadSizePx: 11,
  textMapOptions: {
    fontSizeRatio: 0.42,
    sampleStep: 3,
  },
} as const;

const MOBILE = {
  minParticles: 1400,
  maxParticles: 2000,
  /** Higher per-area density so the smaller field still feels full. */
  particleDensity: 0.000032,
  brushRadius: 60 * 1.4,
  shockwaveRadius: 190 * 1.35,
  targetThreadSizePx: 12,
  textMapOptions: {
    sampleStep: 3,
  },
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
      textMapOptions: { ...DESKTOP.textMapOptions },
    };
  }

  return {
    isMobile: true,
    minParticles: MOBILE.minParticles,
    maxParticles: MOBILE.maxParticles,
    particleDensity: MOBILE.particleDensity,
    brushRadius: MOBILE.brushRadius,
    shockwaveRadius: MOBILE.shockwaveRadius,
    targetThreadSizePx: MOBILE.targetThreadSizePx,
    textMapOptions: {
      ...MOBILE.textMapOptions,
      fontSizeRatio: isPortrait ? 0.26 : 0.32,
      isMobile: true,
      isPortrait,
    },
  };
}
