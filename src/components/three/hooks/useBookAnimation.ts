'use client';

import { useEffect, useRef, useState } from 'react';
import { useSpring } from '@react-spring/three';

export type AnimationState =
  | 'loading'
  | 'presenting'
  | 'idle'
  | 'opening'
  | 'open';

/**
 * Drives the book's entry + cover-flip sequence.
 * The timed sequence begins only once `start` becomes true (e.g. on scroll
 * into view) so the reveal happens as the user reaches the section.
 */
export function useBookAnimation(start: boolean) {
  const [state, setState] = useState<AnimationState>('loading');
  const [isContentVisible, setContentVisible] = useState(false);
  const started = useRef(false);

  // Cover flip (0 = closed, -Math.PI = fully open)
  const [coverSpring, coverApi] = useSpring(() => ({
    rotation: 0,
    config: { tension: 80, friction: 22 },
  }));

  // Book entry (rise + scale up)
  const [entrySpring, entryApi] = useSpring(() => ({
    y: -0.6,
    scale: 0.88,
    config: { tension: 120, friction: 16 },
  }));

  useEffect(() => {
    if (!start || started.current) return;
    started.current = true;
    const timers: number[] = [];

    // Phase 1 — present
    entryApi.start({ y: 0, scale: 1 });
    setState('presenting');

    // Phase 2 — idle
    timers.push(window.setTimeout(() => setState('idle'), 700));

    // Phase 3 — open the cover
    timers.push(
      window.setTimeout(() => {
        setState('opening');
        coverApi.start({ rotation: -Math.PI });
      }, 1600),
    );

    // Phase 4 — reveal content
    timers.push(
      window.setTimeout(() => {
        setState('open');
        setContentVisible(true);
      }, 2500),
    );

    return () => timers.forEach((t) => clearTimeout(t));
  }, [start, coverApi, entryApi]);

  return {
    state,
    isContentVisible,
    coverRotation: coverSpring.rotation,
    bookY: entrySpring.y,
    bookScale: entrySpring.scale,
  };
}
