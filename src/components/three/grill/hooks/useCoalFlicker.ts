'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Stable coal flicker — multi-frequency sin stack capped below 3 Hz
 * to avoid harsh strobing.
 */
export function useCoalFlicker(active: boolean) {
  const flicker = useRef(1);

  useFrame(({ clock }) => {
    if (!active) {
      flicker.current = 0;
      return;
    }

    const t = clock.elapsedTime;
    flicker.current =
      0.86 +
      0.08 * Math.sin(t * 1.1) +
      0.04 * Math.sin(t * 0.65 + 1.2) +
      0.02 * Math.sin(t * 1.8 + 0.5);
  });

  return flicker;
}
