'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

/** Reduces particle counts when sustained frame time exceeds 20ms after warm-up. */
export function useAdaptiveQuality(enabled: boolean) {
  const scaleRef = useRef(1);
  const [scale, setScale] = useState(1);
  const warmup = useRef(0);
  const lastUpdate = useRef(0);

  useFrame((_, delta) => {
    if (!enabled) return;

    warmup.current += delta;
    if (warmup.current < 2) return;

    if (delta > 0.02) {
      scaleRef.current = Math.max(0.3, scaleRef.current - delta * 0.8);
    } else if (delta < 0.014 && scaleRef.current < 1) {
      scaleRef.current = Math.min(1, scaleRef.current + delta * 0.15);
    }

    const now = performance.now();
    if (now - lastUpdate.current > 400) {
      lastUpdate.current = now;
      setScale(scaleRef.current);
    }
  });

  useEffect(() => {
    if (!enabled) {
      scaleRef.current = 1;
      setScale(1);
    }
  }, [enabled]);

  return scale;
}
