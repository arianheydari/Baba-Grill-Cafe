'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BeeMark } from '@/components/layout/Logo';

const LERP = 0.12; // spring lag factor — lower = more trail

export default function BeeCursor() {
  const prefersReducedMotion = useReducedMotion();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const isTouch = useRef(false);

  useEffect(() => {
    // Hide on touch / stylus devices — cursor: none not applied on touch
    if (window.matchMedia('(pointer: coarse)').matches) {
      isTouch.current = true;
      return;
    }

    // Hide system cursor
    document.documentElement.style.cursor = 'none';

    if (prefersReducedMotion) {
      // No lag — follow exactly
      const onMove = (e: MouseEvent) => {
        setPos({ x: e.clientX, y: e.clientY });
        setVisible(true);
      };
      window.addEventListener('mousemove', onMove);
      return () => {
        window.removeEventListener('mousemove', onMove);
        document.documentElement.style.cursor = '';
      };
    }

    // Spring-lag loop
    let animId: number;
    let mouseX = -100;
    let mouseY = -100;
    let dispX = -100;
    let dispY = -100;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
    };

    const loop = () => {
      dispX += (mouseX - dispX) * LERP;
      dispY += (mouseY - dispY) * LERP;
      setPos({ x: dispX, y: dispY });
      animId = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove);
    animId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(animId);
      document.documentElement.style.cursor = '';
    };
  }, [prefersReducedMotion]);

  if (isTouch.current) return null;

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        transform: `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`,
        pointerEvents: 'none',
        zIndex: 9999,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s',
        willChange: 'transform',
      }}
    >
      <BeeMark size={18} />
    </div>
  );
}
