'use client';

import { useState } from 'react';
import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import PersianPattern from '@/components/ui/PersianPattern';
import MenuExplorerPanel from '@/components/menu/MenuExplorerPanel';
import { menu } from '@/lib/data/menu';

export default function MenuGrillSection() {
  const [selectedCategory, setSelectedCategory] = useState(menu[0].id);

  return (
    <section
      className="relative overflow-hidden bg-baba-black py-16 md:py-20 lg:py-24"
      aria-label="Explore our menu"
    >
      <PersianPattern opacity={0.05} />

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
        <FadeInUp>
          <p
            dir="rtl"
            lang="fa"
            className="font-nastaliq text-xl text-baba-gold"
          >
            طعم اصیل
          </p>
          <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream md:text-5xl">
            Explore Our Menu
          </h2>
          <p className="mx-auto mt-3 max-w-md font-inter text-sm text-baba-cream/50">
            Browse our signatures — from charcoal grills to slow-cooked Persian
            classics.
          </p>
        </FadeInUp>
      </div>

      <div className="relative mx-auto mt-6 max-w-6xl px-6 md:mt-8">
        <MenuExplorerPanel
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          visible
        />
      </div>

      <div className="relative mt-6 flex justify-center md:mt-8">
        <Button href="/menu" variant="outline">
          View Full Menu
        </Button>
      </div>
    </section>
  );
}
