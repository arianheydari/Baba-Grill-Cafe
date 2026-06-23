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

      <div className="relative z-10 flex justify-center bg-[#0b0b0b] px-4 py-12 md:py-16">
        <Button href="/menu" variant="outline">
          View Full Menu
        </Button>
      </div>
    </section>
  );
}
