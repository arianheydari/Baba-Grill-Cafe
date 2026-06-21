'use client';

import { useEffect, useState } from 'react';
import BookScene from './BookScene';
import { menu } from '@/lib/data/menu';

interface Device {
  ready: boolean;
  isMobile: boolean;
  isLowPower: boolean;
}

/** Compact gold/cream menu list — shown on mobile beneath the canvas. */
function MobileMenuList({
  selectedCategory,
  setSelectedCategory,
}: {
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  const category = menu.find((c) => c.id === selectedCategory) ?? menu[0];
  return (
    <div className="mx-auto mt-6 max-w-md px-6">
      <div className="flex gap-4 overflow-x-auto pb-3">
        {menu.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`whitespace-nowrap border-b-2 pb-1 font-inter text-xs uppercase tracking-widest transition-colors ${
              c.id === selectedCategory
                ? 'border-baba-gold text-baba-gold'
                : 'border-transparent text-baba-cream/50'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {category.items.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-4 border-b border-baba-gold/15 pb-3"
          >
            <div>
              <p className="font-cormorant text-base italic text-baba-cream">
                {item.name}
              </p>
              <p className="mt-0.5 font-inter text-xs text-baba-cream/55">
                {item.description}
              </p>
            </div>
            <span className="shrink-0 font-cormorant text-base font-semibold text-baba-gold">
              {item.price}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MenuBook({ inView }: { inView: boolean }) {
  const [device, setDevice] = useState<Device>({
    ready: false,
    isMobile: false,
    isLowPower: false,
  });
  const [selectedCategory, setSelectedCategory] = useState(menu[0].id);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const isLowPower =
      typeof navigator !== 'undefined' &&
      navigator.hardwareConcurrency !== undefined &&
      navigator.hardwareConcurrency <= 2;
    setDevice({ ready: true, isMobile, isLowPower });
  }, []);

  if (!device.ready) {
    return <div className="h-[75vh]" />;
  }

  // Low-power devices skip WebGL entirely.
  if (device.isLowPower) {
    return (
      <div className="mx-auto max-w-md px-6 py-10 text-center">
        <p className="font-inter text-xs italic text-baba-cream/30">
          3D experience available on higher-performance devices
        </p>
        <MobileMenuList
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </div>
    );
  }

  const canvasHeight = device.isMobile ? '50vh' : '75vh';

  return (
    <>
      <div style={{ height: canvasHeight, width: '100%' }}>
        <BookScene
          start={inView}
          isMobile={device.isMobile}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </div>
      {device.isMobile && (
        <MobileMenuList
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      )}
    </>
  );
}
