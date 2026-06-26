'use client';

import { useEffect, useRef, useState } from 'react';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import Button from '@/components/ui/Button';
import { useBooking } from '@/lib/hooks/useBooking';
import { menu } from '@/lib/data/menu';
import type { MenuTag } from '@/lib/data/menu';
import MenuCategory from './MenuCategory';

const FILTER_OPTIONS: { tag: MenuTag; label: string; dot: string }[] = [
  { tag: 'v',       label: 'Vegetarian',  dot: 'bg-green-400' },
  { tag: 'gf',      label: 'Gluten-Free', dot: 'bg-baba-gold' },
  { tag: 'spicy',   label: 'Spicy',       dot: 'bg-red-400'   },
  { tag: 'popular', label: 'Popular',     dot: 'bg-baba-gold' },
  { tag: 'new',     label: 'New',         dot: 'bg-blue-400'  },
];

export default function MenuPage() {
  const { openModal } = useBooking();
  const [active, setActive] = useState(menu[0].id);
  const [activeFilters, setActiveFilters] = useState<MenuTag[]>([]);
  const pillStripRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash || !menu.some((c) => c.id === hash)) return;
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      setActive(hash);
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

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

  useEffect(() => {
    const strip = pillStripRef.current;
    const pill = pillRefs.current[active];
    if (!strip || !pill) return;
    const stripRect = strip.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();
    const offset =
      pillRect.left - stripRect.left - stripRect.width / 2 + pillRect.width / 2;
    strip.scrollBy({ left: offset, behavior: 'smooth' });
  }, [active]);

  const handleTab = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleFilter = (tag: MenuTag) => {
    setActiveFilters((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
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

      {/* Sticky category pills */}
      <div className="sticky top-[68px] z-30 bg-baba-black/95 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.6)] border-b border-baba-gold/30">
        <div
          ref={pillStripRef}
          className="mx-auto flex max-w-5xl gap-2 overflow-x-auto scrollbar-none px-6 py-3"
        >
          {menu.map((c) => (
            <button
              key={c.id}
              ref={(el) => { pillRefs.current[c.id] = el; }}
              onClick={() => handleTab(c.id)}
              className={[
                'whitespace-nowrap rounded-full border px-4 py-1.5',
                'font-inter text-xs uppercase tracking-widest',
                'transition-all duration-200',
                active === c.id
                  ? 'bg-baba-gold text-baba-black border-baba-gold'
                  : 'border-baba-gold/20 text-baba-cream/50 hover:border-baba-gold/50 hover:text-baba-cream',
              ].join(' ')}
              aria-current={active === c.id ? 'true' : undefined}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Dietary filter pills */}
      <div className="border-b border-baba-gold/10 bg-baba-black/80 px-6 py-3">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2">
          <span className="mr-1 font-inter text-[10px] uppercase tracking-widest text-baba-cream/40">
            Filter:
          </span>

          <button
            onClick={() => setActiveFilters([])}
            className={[
              'rounded-full border px-3 py-1 font-inter text-[10px] uppercase tracking-widest transition-all duration-200',
              activeFilters.length === 0
                ? 'bg-baba-gold text-baba-black border-baba-gold'
                : 'border-baba-gold/30 text-baba-cream/60 hover:border-baba-gold/50 hover:text-baba-cream',
            ].join(' ')}
          >
            All
          </button>

          {FILTER_OPTIONS.map(({ tag, label, dot }) => {
            const isActive = activeFilters.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => toggleFilter(tag)}
                className={[
                  'flex items-center gap-1.5 rounded-full border px-3 py-1',
                  'font-inter text-[10px] uppercase tracking-widest transition-all duration-200',
                  isActive
                    ? 'bg-baba-gold text-baba-black border-baba-gold'
                    : 'border-baba-gold/30 text-baba-cream/60 hover:border-baba-gold/50 hover:text-baba-cream',
                ].join(' ')}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-baba-black' : dot}`}
                />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu sections */}
      <div className="mx-auto max-w-5xl px-6 py-16">
        {menu.map((category, i) => (
          <div key={category.id}>
            <MenuCategory category={category} activeFilters={activeFilters} />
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
