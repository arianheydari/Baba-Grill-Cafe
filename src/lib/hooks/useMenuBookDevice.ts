'use client';

import { useEffect, useState } from 'react';

export type GrillQualityTier = 'high' | 'medium' | 'low' | 'fallback';

export interface MenuSectionDevice {
  ready: boolean;
  isMobile: boolean;
  isLowPower: boolean;
  prefersReducedMotion: boolean;
  tier: GrillQualityTier;
}

const MOBILE_BREAKPOINT = 768;

function detectTier(
  isMobile: boolean,
  isLowPower: boolean,
  cores: number,
): GrillQualityTier {
  if (isLowPower) return 'fallback';
  if (isMobile) return 'low';
  if (cores <= 4) return 'medium';
  return 'high';
}

function detectDevice(): Omit<MenuSectionDevice, 'ready'> {
  const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
  const cores = navigator.hardwareConcurrency ?? 4;
  const isLowPower = cores <= 2;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const tier = detectTier(isMobile, isLowPower, cores);

  return { isMobile, isLowPower, prefersReducedMotion, tier };
}

/** Device capabilities + quality tier for the homepage 3D menu section. */
export function useMenuSectionDevice() {
  const [device, setDevice] = useState<MenuSectionDevice>({
    ready: false,
    isMobile: false,
    isLowPower: false,
    prefersReducedMotion: false,
    tier: 'high',
  });

  useEffect(() => {
    setDevice({ ready: true, ...detectDevice() });

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      setDevice((prev) => ({
        ...prev,
        prefersReducedMotion: motionMq.matches,
      }));
    };

    const onResize = () => {
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      const cores = navigator.hardwareConcurrency ?? 4;
      const isLowPower = cores <= 2;
      setDevice((prev) => ({
        ...prev,
        isMobile,
        isLowPower,
        tier: detectTier(isMobile, isLowPower, cores),
      }));
    };

    motionMq.addEventListener('change', onMotionChange);
    window.addEventListener('resize', onResize);
    return () => {
      motionMq.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return device;
}

/** @deprecated Use useMenuSectionDevice */
export const useMenuBookDevice = useMenuSectionDevice;

export type MenuBookDevice = MenuSectionDevice;
