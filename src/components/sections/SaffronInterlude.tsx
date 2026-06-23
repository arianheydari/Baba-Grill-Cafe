'use client';

import { useEffect, useRef, useState } from 'react';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';
import { prefetchSaffronAssets } from '@/lib/saffron/prefetchSaffronAssets';

export default function SaffronInterlude() {
  const sectionRef = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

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
      className="saffron-section-wrapper relative -mt-px h-[100vh] w-full overflow-hidden bg-baba-burgundy"
      aria-label="Interactive saffron threads"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-16 bg-gradient-to-b from-[#2a1220] to-transparent md:h-24"
      />
      <PersianPattern variant="emboss" opacity={0.14} size={72} />

      {nearViewport && <SaffronThreads />}
    </section>
  );
}
