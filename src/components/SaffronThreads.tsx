'use client';

import { useEffect, useRef, useState } from 'react';
import { SaffronParticleEngine } from '@/lib/saffron/SaffronParticleEngine';

interface SaffronThreadsProps {
  className?: string;
  /** Disable pointer displacement (e.g. reduced-motion fallback still renders the field). */
  interactive?: boolean;
  onError?: () => void;
  onFirstTouch?: () => void;
}

export default function SaffronThreads({
  className = '',
  interactive = true,
  onError,
  onFirstTouch,
}: SaffronThreadsProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onErrorRef = useRef(onError);
  const onFirstTouchRef = useRef(onFirstTouch);
  const [engineReady, setEngineReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  onErrorRef.current = onError;
  onFirstTouchRef.current = onFirstTouch;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let cancelled = false;
    let loggedError = false;

    const reportError = (err: unknown) => {
      if (cancelled || loggedError) return;
      loggedError = true;
      const message = err instanceof Error ? err.message : String(err);
      if (message !== 'WebGL context lost') {
        console.error('Saffron particle engine failed:', err);
      }
      setHasFailed(true);
      onErrorRef.current?.();
    };

    setEngineReady(false);

    const engine = new SaffronParticleEngine(mount, {
      interactive,
      onReady: () => {
        if (!cancelled) setEngineReady(true);
      },
      onFirstTouch: () => onFirstTouchRef.current?.(),
      onError: reportError,
    });

    engine.init().catch((err) => {
      if (!cancelled) reportError(err);
    });

    return () => {
      cancelled = true;
      engine.destroy();
    };
  }, [interactive]);

  if (hasFailed) return null;

  return (
    <div
      ref={mountRef}
      className={`absolute inset-0 h-full w-full touch-none overscroll-none overflow-hidden [transform:translateZ(0)] [backface-visibility:hidden] [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full ${
        interactive ? 'md:cursor-crosshair' : ''
      } ${className}`}
    >
      <p className="sr-only">
        Interactive saffron field — tap and drag to scatter threads.
      </p>
      {!engineReady && (
        <div
          className="pointer-events-none absolute inset-0 z-0 animate-pulse bg-gradient-to-br from-baba-burgundy via-baba-charcoal/40 to-baba-burgundy"
          aria-hidden="true"
        />
      )}
    </div>
  );
}
