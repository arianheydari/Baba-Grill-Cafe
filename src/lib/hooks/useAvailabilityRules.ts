'use client';

import { useEffect, useState } from 'react';
import {
  parseAvailabilityRules,
  type DateAvailabilityRule,
} from '@/lib/booking/availability';

/**
 * Fetch the live availability rules while `enabled` is true (e.g. while the
 * booking modal is open). Falls back to no rules on failure — the server-side
 * booking validation remains authoritative.
 */
export function useAvailabilityRules(
  enabled: boolean,
): DateAvailabilityRule[] {
  const [rules, setRules] = useState<DateAvailabilityRule[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    fetch('/api/availability', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { rules?: unknown } | null) => {
        if (cancelled) return;
        setRules(parseAvailabilityRules(body?.rules) ?? []);
      })
      .catch(() => {
        // Keep whatever rules we already have; server validation still applies.
      });

    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return rules;
}
