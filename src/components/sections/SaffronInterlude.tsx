'use client';

import { useEffect, useRef, useState } from 'react';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';

export default function SaffronInterlude() {
  const sectionRef = useRef<HTMLElement>(null);
  const [engineFailed, setEngineFailed] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);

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

      {nearViewport && !engineFailed && (
        <SaffronThreads onError={() => setEngineFailed(true)} />
      )}

      {engineFailed && (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-baba-burgundy via-baba-charcoal/50 to-baba-burgundy"
          aria-hidden
        />
      )}
    </section>
  );
}
