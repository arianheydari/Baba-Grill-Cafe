'use client';

import { useEffect, useState } from 'react';

const DEFAULT_FIRST_DELAY_MS = 1200;
const DEFAULT_CYCLE_PAUSE_MS = 5000;
const DEFAULT_ITEM_DURATION_MS = 450;
const DEFAULT_ITEM_GAP_MS = 100;

interface SequentialGlowOptions {
  firstDelayMs?: number;
  cyclePauseMs?: number;
  itemDurationMs?: number;
  itemGapMs?: number;
  enabled?: boolean;
}

/**
 * Cycles an active index 0 → itemCount-1, then pauses before repeating.
 * Used for sequential "glow hints" (e.g. mobile nav buttons).
 */
export function useSequentialGlow(
  itemCount: number,
  {
    firstDelayMs = DEFAULT_FIRST_DELAY_MS,
    cyclePauseMs = DEFAULT_CYCLE_PAUSE_MS,
    itemDurationMs = DEFAULT_ITEM_DURATION_MS,
    itemGapMs = DEFAULT_ITEM_GAP_MS,
    enabled = true,
  }: SequentialGlowOptions = {},
): number {
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    if (!enabled || itemCount <= 0) return;

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const runCycle = () => {
      let index = 0;

      const step = () => {
        if (cancelled) return;

        if (index >= itemCount) {
          setActiveIndex(-1);
          timeoutId = setTimeout(runCycle, cyclePauseMs);
          return;
        }

        setActiveIndex(index);
        index += 1;
        timeoutId = setTimeout(step, itemDurationMs + itemGapMs);
      };

      step();
    };

    timeoutId = setTimeout(runCycle, firstDelayMs);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [
    itemCount,
    enabled,
    firstDelayMs,
    cyclePauseMs,
    itemDurationMs,
    itemGapMs,
  ]);

  return enabled && activeIndex < itemCount ? activeIndex : -1;
}
