'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';
import { prefetchSaffronAssets } from '@/lib/saffron/prefetchSaffronAssets';

export default function SaffronInterlude() {
  const sectionRef = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    void prefetchSaffronAssets();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="saffron-section-wrapper relative h-[100vh] w-full overflow-hidden bg-baba-burgundy"
      aria-label="Interactive saffron threads"
    >
      <PersianPattern variant="emboss" opacity={0.14} size={72} />

      {nearViewport && !reducedMotion && <SaffronThreads />}
    </section>
  );
}
