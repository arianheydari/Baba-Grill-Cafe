'use client';

import { CalendarDays } from 'lucide-react';
import { useRestaurantStatus } from '@/lib/hooks/useRestaurantStatus';

export default function ClosureNotice() {
  const status = useRestaurantStatus();
  if (!status?.showNotice) return null;

  return (
    <p className="mt-4 flex items-center justify-center gap-2 text-center font-inter text-sm font-medium text-baba-gold-light">
      <CalendarDays size={16} aria-hidden="true" className="shrink-0" />
      <span>Closed 4 &amp; 5 January 2027</span>
    </p>
  );
}
