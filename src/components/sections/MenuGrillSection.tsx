'use client';

import { useState } from 'react';
import Image from 'next/image';
import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import SectionHeader from '@/components/ui/SectionHeader';
import MenuExplorerPanel from '@/components/menu/MenuExplorerPanel';
import { menu } from '@/lib/data/menu';

export default function MenuGrillSection() {
  const [selectedCategory, setSelectedCategory] = useState(menu[0].id);

  return (
    <section
      className="relative overflow-hidden py-20 md:py-28"
      aria-label="Explore our menu"
    >
      <Image
        src="/photo_2026-06-23_01-03-55.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
        aria-hidden
      />

      <div
        className="absolute inset-0 bg-gradient-to-b from-baba-black/88 via-baba-black/72 to-baba-black/88"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6">
        <FadeInUp>
          <SectionHeader
            persian="منوی ما"
            title="Explore Our Menu"
            subtitle="Browse our signatures — from charcoal grills to slow-cooked Persian classics."
          />
        </FadeInUp>
      </div>

      <div className="relative z-10 mx-auto mt-6 max-w-6xl px-6 md:mt-8">
        <MenuExplorerPanel
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          visible
        />
      </div>

      <div className="relative z-10 mt-6 flex justify-center md:mt-8">
        <Button href="/menu" variant="outline">
          View Full Menu
        </Button>
      </div>
    </section>
  );
}
