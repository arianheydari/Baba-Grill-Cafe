'use client';

import { useState } from 'react';
import BookScene from './BookScene';
import MenuExplorerPanel from '@/components/menu/MenuExplorerPanel';
import MenuBookSkeleton from '@/components/_archive/menu-book/menu/MenuBookSkeleton';
import { menu } from '@/lib/data/menu';
import { useMenuBookDevice } from '@/lib/hooks/useMenuBookDevice';
import type { AnimationState } from './hooks/useBookAnimation';

const CANVAS_HEIGHT = {
  desktop: '45vh',
  mobile: '35vh',
} as const;

export default function MenuBook({ inView }: { inView: boolean }) {
  const device = useMenuBookDevice();
  const [selectedCategory, setSelectedCategory] = useState(menu[0].id);
  const [bookState, setBookState] = useState<AnimationState>('loading');

  const skipWebGL = device.tier === 'fallback';
  const instantOpen = device.prefersReducedMotion;
  const isBookOpen = inView && (bookState === 'open' || instantOpen);
  const canvasHeight = device.isMobile
    ? CANVAS_HEIGHT.mobile
    : CANVAS_HEIGHT.desktop;

  if (!device.ready) {
    return <MenuBookSkeleton />;
  }

  if (skipWebGL) {
    return (
      <div className="mx-auto max-w-6xl px-6">
        <MenuExplorerPanel
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          visible
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6">
      <div className="flex flex-col gap-6 md:gap-8 lg:flex-row lg:items-start lg:gap-10">
        <div
          className="relative w-full shrink-0 lg:w-[45%]"
          style={{ height: canvasHeight }}
          aria-hidden={instantOpen ? undefined : !isBookOpen}
        >
          <BookScene
            start={inView}
            isMobile={device.isMobile}
            instant={instantOpen}
            onStateChange={setBookState}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 55%, rgba(9,8,10,0.35) 100%)',
            }}
            aria-hidden
          />
        </div>

        <div className="w-full min-w-0 lg:flex-1 lg:pt-2">
          <MenuExplorerPanel
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            visible={isBookOpen}
          />
        </div>
      </div>
    </div>
  );
}
