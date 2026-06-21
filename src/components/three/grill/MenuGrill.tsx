'use client';

import { useState } from 'react';
import GrillScene from './GrillScene';
import MenuExplorerPanel from '@/components/menu/MenuExplorerPanel';
import MenuGrillSkeleton from '@/components/menu/MenuGrillSkeleton';
import { menu } from '@/lib/data/menu';
import { useMenuSectionDevice } from '@/lib/hooks/useMenuBookDevice';
import type { GrillState } from './hooks/useGrillAnimation';
import type { GrillQualityTier } from './constants';

const CANVAS_HEIGHT = {
  desktop: '45vh',
  mobile: '35vh',
} as const;

export default function MenuGrill({ inView }: { inView: boolean }) {
  const device = useMenuSectionDevice();
  const [selectedCategory, setSelectedCategory] = useState(menu[0].id);
  const [grillState, setGrillState] = useState<GrillState>('off');

  const skipWebGL = device.tier === 'fallback';
  const instantFire = device.prefersReducedMotion;
  const isGrillReady =
    inView &&
    (grillState === 'steady' || grillState === 'flaring' || instantFire);
  const canvasHeight = device.isMobile
    ? CANVAS_HEIGHT.mobile
    : CANVAS_HEIGHT.desktop;
  const renderTier: GrillQualityTier =
    device.tier === 'fallback' ? 'low' : device.tier;

  if (!device.ready) {
    return <MenuGrillSkeleton />;
  }

  if (skipWebGL) {
    return (
      <div className="relative mx-auto max-w-6xl px-6">
        <div
          className="pointer-events-none absolute left-1/2 top-8 h-40 w-40 -translate-x-1/2 rounded-full bg-[#FF6B35]/8 blur-3xl lg:left-[22%]"
          aria-hidden
        />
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
          className="relative w-full shrink-0 overflow-hidden lg:w-[45%]"
          style={{ height: canvasHeight }}
          aria-hidden={instantFire ? undefined : !isGrillReady}
        >
          {/* CSS smoke atmosphere — blends canvas into section bg */}
          <div
            className="pointer-events-none absolute inset-0 z-0"
            aria-hidden
            style={{
              background: `
                radial-gradient(ellipse 90% 70% at 50% 55%, rgba(240,227,200,0.07) 0%, transparent 55%),
                radial-gradient(ellipse 120% 90% at 50% 80%, rgba(255,107,53,0.04) 0%, transparent 50%)
              `,
            }}
          />
          <div className="relative z-[1] h-full w-full">
            <GrillScene
              start={inView}
              tier={renderTier}
              isMobile={device.isMobile}
              instant={instantFire}
              selectedCategory={selectedCategory}
              onStateChange={setGrillState}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 42%, rgba(9,8,10,0.35) 100%)',
            }}
            aria-hidden
          />
        </div>

        <div className="w-full min-w-0 lg:flex-1 lg:pt-2">
          <MenuExplorerPanel
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            visible={isGrillReady}
          />
        </div>
      </div>
    </div>
  );
}
