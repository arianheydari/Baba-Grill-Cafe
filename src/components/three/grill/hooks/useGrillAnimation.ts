'use client';

import { useEffect, useRef, useState } from 'react';

export type GrillState = 'off' | 'igniting' | 'flaring' | 'steady';

/** Ignition timeline (ms): off → igniting → flaring → steady. */
const TIMING = {
  igniting: 0,
  flaring: 400,
  steady: 1200,
} as const;

export interface GrillAnimationValues {
  state: GrillState;
  /** Master ember intensity 0–1. */
  glow: number;
  /** Under-fire point light multiplier. */
  fireIntensity: number;
  /** True during the first ~800ms spark burst window. */
  sparksActive: boolean;
  /** True once coals should flicker and embers rise. */
  fireActive: boolean;
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function easeInOutQuad(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

/**
 * Scroll-triggered coal ignition state machine.
 * `instant: true` skips to steady (prefers-reduced-motion).
 */
export function useGrillAnimation(
  start: boolean,
  options?: { instant?: boolean },
): GrillAnimationValues {
  const instant = options?.instant ?? false;
  const started = useRef(false);
  const startTime = useRef(0);

  const [state, setState] = useState<GrillState>(instant ? 'steady' : 'off');
  const [glow, setGlow] = useState(instant ? 0.88 : 0);
  const [fireIntensity, setFireIntensity] = useState(instant ? 1.2 : 0);
  const [sparksActive, setSparksActive] = useState(false);

  useEffect(() => {
    if (!start || started.current) return;
    started.current = true;
    startTime.current = performance.now();

    if (instant) {
      setState('steady');
      setGlow(0.88);
      setFireIntensity(1.2);
      return;
    }

    setState('igniting');
    setSparksActive(true);

    const sparkTimer = window.setTimeout(() => setSparksActive(false), 800);

    const flaringTimer = window.setTimeout(
      () => setState('flaring'),
      TIMING.flaring,
    );

    const steadyTimer = window.setTimeout(() => {
      setState('steady');
    }, TIMING.steady);

    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - startTime.current;

      if (elapsed < TIMING.flaring) {
        const t = easeOutCubic(elapsed / TIMING.flaring);
        setGlow(t * 0.35);
        setFireIntensity(t * 0.5);
      } else if (elapsed < TIMING.steady) {
        const t = easeInOutQuad(
          (elapsed - TIMING.flaring) / (TIMING.steady - TIMING.flaring),
        );
        const peak = 0.35 + t * 0.65;
        setGlow(peak);
        setFireIntensity(0.5 + t * 1.0);
      } else {
        setGlow(0.82 + Math.sin(elapsed * 0.0015) * 0.03);
        setFireIntensity(1.15);
      }

      if (elapsed < TIMING.steady + 2000) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      clearTimeout(sparkTimer);
      clearTimeout(flaringTimer);
      clearTimeout(steadyTimer);
      cancelAnimationFrame(raf);
    };
  }, [start, instant]);

  const fireActive =
    state === 'flaring' || state === 'steady' || (instant && start);

  return {
    state,
    glow,
    fireIntensity,
    sparksActive,
    fireActive,
  };
}
