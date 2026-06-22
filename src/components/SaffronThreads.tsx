'use client';

import { useEffect, useRef } from 'react';
import { SaffronParticleEngine } from '@/lib/saffron/SaffronParticleEngine';

interface SaffronThreadsProps {
  className?: string;
  /** Disable pointer displacement (e.g. reduced-motion fallback still renders the field). */
  interactive?: boolean;
}

export default function SaffronThreads({
  className = '',
  interactive = true,
}: SaffronThreadsProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const engine = new SaffronParticleEngine(mount, { interactive });
    let cancelled = false;

    engine.init().catch((err) => {
      if (!cancelled) console.error('Saffron particle engine failed:', err);
    });

    return () => {
      cancelled = true;
      engine.destroy();
    };
  }, [interactive]);

  return (
    <div
      ref={mountRef}
      className={`absolute inset-0 touch-none overscroll-none ${interactive ? 'cursor-crosshair' : ''} ${className}`}
      aria-hidden="true"
    />
  );
}
