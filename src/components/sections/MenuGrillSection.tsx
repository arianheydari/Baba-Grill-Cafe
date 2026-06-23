'use client';

import FadeInUp from '@/components/ui/FadeInUp';
import Button from '@/components/ui/Button';
import SectionHeader from '@/components/ui/SectionHeader';
import Menu3DScrollShowcase from '@/components/menu/Menu3DScrollShowcase';

export default function MenuGrillSection() {
  return (
    <section
      className="relative overflow-x-clip bg-baba-black"
      aria-label="Explore our menu"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-20">
        <FadeInUp>
          <SectionHeader
            persian="منوی ما"
            title="Explore Our Menu"
            subtitle="Browse our signatures — from charcoal grills to slow-cooked Persian classics."
          />
        </FadeInUp>
      </div>

      <div className="relative left-1/2 z-10 w-screen -translate-x-1/2">
        <Menu3DScrollShowcase />
      </div>

      <div className="relative z-10 -mt-24 bg-gradient-to-b from-transparent via-baba-burgundy/80 to-baba-burgundy px-4 pb-10 pt-20 md:-mt-32 md:pb-12 md:pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_50%_0%,rgba(196,151,58,0.12),transparent_70%)] md:h-40"
        />
        <div className="relative flex justify-center">
          <Button href="/menu" variant="outline">
            View Full Menu
          </Button>
        </div>
      </div>
    </section>
  );
}
