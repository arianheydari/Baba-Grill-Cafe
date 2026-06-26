'use client';

import { useEffect, useRef } from 'react';
import { BeeMark } from '@/components/layout/Logo';

export default function BeeCursor() {
  const beeRef = useRef<HTMLDivElement>(null);
  const isTouch = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      isTouch.current = true;
      return;
    }

    const bee = beeRef.current;
    if (!bee) return;

    document.documentElement.style.cursor = 'none';

    const onMove = (e: MouseEvent) => {
      // Direct DOM update — no React re-render, no lerp; tracks pointer 1:1.
      bee.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      bee.style.opacity = '1';
    };

    const onLeave = () => {
      bee.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.style.cursor = '';
    };
  }, []);

  if (isTouch.current) return null;

  return (
    <div
      ref={beeRef}
      aria-hidden
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        transform: 'translate(-100px, -100px) translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 9999,
        opacity: 0,
        willChange: 'transform',
      }}
    >
      <BeeMark size={18} />
    </div>
  );
}
