'use client';

import { useEffect, useRef, useState } from 'react';
import { useSpring } from '@react-spring/three';

export type AnimationState =
  | 'loading'
  | 'presenting'
  | 'idle'
  | 'opening'
  | 'open';

/** Total reveal budget: ~1.8s from scroll trigger to open state. */
const TIMING = {
  idle: 400,
  opening: 900,
  open: 1800,
} as const;

/**
 * Drives the book's entry + cover-flip sequence.
 * Pass `instant: true` when prefers-reduced-motion — skips to open state.
 */
export function useBookAnimation(
  start: boolean,
  options?: { instant?: boolean },
) {
  const [state, setState] = useState<AnimationState>('loading');
  const started = useRef(false);
  const instant = options?.instant ?? false;

  const [coverSpring, coverApi] = useSpring(() => ({
    rotation: instant ? -Math.PI : 0,
    config: { tension: 100, friction: 18 },
  }));

  const [entrySpring, entryApi] = useSpring(() => ({
    y: instant ? 0 : -0.6,
    scale: instant ? 1 : 0.88,
    config: { tension: 140, friction: 16 },
  }));

  useEffect(() => {
    if (!start || started.current) return;
    started.current = true;

    if (instant) {
      entryApi.start({ y: 0, scale: 1, immediate: true });
      coverApi.start({ rotation: -Math.PI, immediate: true });
      setState('open');
      return;
    }

    const timers: number[] = [];

    entryApi.start({ y: 0, scale: 1 });
    setState('presenting');

    timers.push(window.setTimeout(() => setState('idle'), TIMING.idle));

    timers.push(
      window.setTimeout(() => {
        setState('opening');
        coverApi.start({ rotation: -Math.PI });
      }, TIMING.opening),
    );

    timers.push(
      window.setTimeout(() => {
        setState('open');
      }, TIMING.open),
    );

    return () => timers.forEach((t) => clearTimeout(t));
  }, [start, coverApi, entryApi, instant]);

  return {
    state,
    coverRotation: coverSpring.rotation,
    bookY: entrySpring.y,
    bookScale: entrySpring.scale,
  };
}
