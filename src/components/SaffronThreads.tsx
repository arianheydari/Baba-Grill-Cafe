'use client';

import { useEffect, useRef, useState } from 'react';
import { SaffronParticleEngine } from '@/lib/saffron/SaffronParticleEngine';
import { prefetchSaffronAssets } from '@/lib/saffron/prefetchSaffronAssets';

interface SaffronThreadsProps {
  className?: string;
  /** Disable pointer displacement. */
  interactive?: boolean;
  onError?: () => void;
  onFirstTouch?: () => void;
  /** Fired once when the HOLD phase ends and full interaction is live. */
  onRevealComplete?: () => void;
}

export default function SaffronThreads({
  className = '',
  interactive = true,
  onError,
  onFirstTouch,
  onRevealComplete,
}: SaffronThreadsProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<SaffronParticleEngine | null>(null);
  const onErrorRef = useRef(onError);
  const onFirstTouchRef = useRef(onFirstTouch);
  const onRevealCompleteRef = useRef(onRevealComplete);
  const [engineReady, setEngineReady] = useState(false);

  onErrorRef.current = onError;
  onFirstTouchRef.current = onFirstTouch;
  onRevealCompleteRef.current = onRevealComplete;

  // Mount / unmount engine.
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let cancelled = false;
    let loggedError = false;
    let raf1 = 0;
    let raf2 = 0;

    const reportError = (err: unknown) => {
      if (cancelled || loggedError) return;
      loggedError = true;
      console.error('Saffron particle engine failed:', err);
      onErrorRef.current?.();
    };

    setEngineReady(false);
    void prefetchSaffronAssets();

    // Double-rAF: skips React Strict Mode's throwaway mount so only one WebGL context is created.
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (cancelled || !mountRef.current) return;

        const engine = new SaffronParticleEngine(mountRef.current, {
          interactive,
          onReady: () => {
            if (!cancelled) setEngineReady(true);
          },
          onFirstTouch: () => onFirstTouchRef.current?.(),
          onRevealComplete: () => onRevealCompleteRef.current?.(),
          onError: reportError,
        });

        engineRef.current = engine;

        engine.init().catch((err) => {
          if (!cancelled) reportError(err);
        });
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [interactive]);

  return (
    <div
      ref={mountRef}
      className={`absolute inset-0 z-10 h-full w-full touch-none overscroll-none overflow-hidden [transform:translateZ(0)] [backface-visibility:hidden] [&>canvas]:pointer-events-none [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full ${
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
