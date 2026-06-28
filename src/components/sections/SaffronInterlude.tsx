'use client';

import { useEffect, useRef, useState } from 'react';
import SaffronThreads from '@/components/SaffronThreads';
import PersianPattern from '@/components/ui/PersianPattern';
import { prefetchSaffronAssets } from '@/lib/saffron/prefetchSaffronAssets';
import SaffronInterludeOverlay from '@/components/sections/SaffronInterludeOverlay';

export default function SaffronInterlude() {
  const sectionRef = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [revealComplete, setRevealComplete] = useState(false);
  const [firstInteraction, setFirstInteraction] = useState(false);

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
      className="saffron-section-wrapper relative h-[70vh] min-h-[420px] w-full overflow-hidden bg-baba-burgundy md:h-screen md:min-h-0"
      aria-label="Interactive saffron threads"
    >
      <PersianPattern variant="emboss" opacity={0.14} size={72} />

      {/* Top gradient — blends from MenuGrillSection's baba-black (#09080A) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-[22%]"
        style={{ background: 'linear-gradient(to bottom, #09080A 0%, transparent 100%)' }}
      />

      {/* Bottom gradient — blends into FeaturedDishes / SectionDivider baba-black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[22%]"
        style={{ background: 'linear-gradient(to top, #09080A 0%, transparent 100%)' }}
      />

      {nearViewport && (
        <SaffronThreads
          onFirstTouch={() => setFirstInteraction(true)}
          onRevealComplete={() => setRevealComplete(true)}
        />
      )}

      <SaffronInterludeOverlay
        revealComplete={revealComplete}
        firstInteraction={firstInteraction}
      />
    </section>
  );
}
