'use client';

import { useEffect, useState } from 'react';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import Button from '@/components/ui/Button';
import { useBooking } from '@/lib/hooks/useBooking';
import { menu } from '@/lib/data/menu';
import MenuCategory from './MenuCategory';

export default function MenuPage() {
  const { openModal } = useBooking();
  const [active, setActive] = useState(menu[0].id);

  // Scroll to category when arriving via hash link (e.g. /menu#kebabs).
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash || !menu.some((c) => c.id === hash)) return;

    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      setActive(hash);
    }, 150);

    return () => window.clearTimeout(timer);
  }, []);

  // Highlight the category tab currently in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    );
    menu.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleTab = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PageTransition>
      {/* Hero banner */}
      <section className="relative flex h-64 items-center justify-center overflow-hidden bg-baba-charcoal">
        <PersianPattern opacity={0.06} />
        <div className="relative z-10 text-center">
          <p dir="rtl" lang="fa" className="font-nastaliq text-2xl text-baba-gold">
            منو
          </p>
          <h1 className="mt-1 font-cormorant text-6xl italic text-baba-cream">
            Our Menu
          </h1>
          <p className="mt-2 font-inter text-sm text-baba-cream/60">
            Crafted with tradition, served with love.
          </p>
        </div>
      </section>

      {/* Sticky category tabs */}
      <div className="sticky top-[68px] z-30 border-b border-baba-gold/15 bg-baba-black/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl gap-6 overflow-x-auto px-6 py-4">
          {menu.map((c) => (
            <button
              key={c.id}
              onClick={() => handleTab(c.id)}
              className={`whitespace-nowrap border-b-2 pb-1 font-inter text-xs uppercase tracking-widest transition-colors ${
                active === c.id
                  ? 'border-baba-gold text-baba-gold'
                  : 'border-transparent text-baba-cream/50 hover:text-baba-cream'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Menu sections */}
      <div className="mx-auto max-w-5xl px-6 py-16">
        {menu.map((category, i) => (
          <div key={category.id}>
            <MenuCategory category={category} />
            {i < menu.length - 1 && <SectionDivider className="my-12" />}
          </div>
        ))}
      </div>

      {/* Ready to dine CTA */}
      <section className="border-t border-baba-gold/15 bg-baba-charcoal py-16 text-center">
        <h2 className="font-cormorant text-4xl italic text-baba-cream">
          Ready to dine?
        </h2>
        <p className="mt-2 font-inter text-sm text-baba-cream/60">
          Reserve your table and let us take care of the rest.
        </p>
        <div className="mt-6 flex justify-center">
          <Button onClick={openModal}>Book a Table</Button>
        </div>
      </section>
    </PageTransition>
  );
}
