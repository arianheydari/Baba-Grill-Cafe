'use client';

import { useEffect, useState } from 'react';

export interface MenuBookDevice {
  ready: boolean;
  isMobile: boolean;
  isLowPower: boolean;
  prefersReducedMotion: boolean;
}

const MOBILE_BREAKPOINT = 768;

function detectDevice(): Omit<MenuBookDevice, 'ready'> {
  const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
  const isLowPower =
    typeof navigator !== 'undefined' &&
    navigator.hardwareConcurrency !== undefined &&
    navigator.hardwareConcurrency <= 2;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  return { isMobile, isLowPower, prefersReducedMotion };
}

/** Device capabilities for the homepage 3D menu section. */
export function useMenuBookDevice() {
  const [device, setDevice] = useState<MenuBookDevice>({
    ready: false,
    isMobile: false,
    isLowPower: false,
    prefersReducedMotion: false,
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
      setDevice((prev) => ({
        ...prev,
        isMobile: window.innerWidth < MOBILE_BREAKPOINT,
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
