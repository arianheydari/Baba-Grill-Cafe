'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PageTransition from '@/components/ui/PageTransition';
import PersianPattern from '@/components/ui/PersianPattern';
import SectionDivider from '@/components/ui/SectionDivider';
import Button from '@/components/ui/Button';
import { useBooking } from '@/lib/hooks/useBooking';
import { menu } from '@/lib/data/menu';
import type { MenuTag } from '@/lib/data/menu';
import {
  countItemsByTag,
  getTotalVisibleItemCount,
  getVisibleCategories,
} from '@/lib/menu/menuFilters';
import MenuCategory from './MenuCategory';

const FILTER_OPTIONS: { tag: MenuTag; label: string; dot: string }[] = [
  { tag: 'v',       label: 'Vegetarian',  dot: 'bg-green-400' },
  { tag: 'gf',      label: 'Gluten-Free', dot: 'bg-baba-gold' },
  { tag: 'spicy',   label: 'Spicy',       dot: 'bg-red-400'   },
  { tag: 'popular', label: 'Popular',     dot: 'bg-baba-gold' },
  { tag: 'new',     label: 'New',         dot: 'bg-blue-400'  },
];

const TAG_COUNTS = countItemsByTag();

/** Only show filters that have at least one tagged item in the menu data. */
const AVAILABLE_FILTERS = FILTER_OPTIONS.filter(({ tag }) => TAG_COUNTS[tag] > 0);

export default function MenuPage() {
  const { openModal } = useBooking();
  const [active, setActive] = useState(menu[0].id);
  const [activeFilters, setActiveFilters] = useState<MenuTag[]>([]);
  const pillStripRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const isFiltering = activeFilters.length > 0;

  const visibleCategories = useMemo(
    () => getVisibleCategories(activeFilters),
    [activeFilters],
  );

  const totalVisibleItems = useMemo(
    () => getTotalVisibleItemCount(activeFilters),
    [activeFilters],
  );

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

  const toggleFilter = useCallback((tag: MenuTag) => {
    setActiveFilters((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }, []);

  const clearFilters = useCallback(() => {
    setActiveFilters([]);
  }, []);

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
                'transition-colors duration-150',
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
            type="button"
            onClick={clearFilters}
            aria-pressed={!isFiltering}
            className={[
              'rounded-full border px-3 py-1 font-inter text-[10px] uppercase tracking-widest',
              'transition-colors duration-150',
              !isFiltering
                ? 'bg-baba-gold text-baba-black border-baba-gold'
                : 'border-baba-gold/30 text-baba-cream/60 hover:border-baba-gold/50 hover:text-baba-cream',
            ].join(' ')}
          >
            All
          </button>

          {AVAILABLE_FILTERS.map(({ tag, label, dot }) => {
            const isActive = activeFilters.includes(tag);
            const count = TAG_COUNTS[tag];
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleFilter(tag)}
                aria-pressed={isActive}
                className={[
                  'flex items-center gap-1.5 rounded-full border px-3 py-1',
                  'font-inter text-[10px] uppercase tracking-widest',
                  'transition-colors duration-150',
                  isActive
                    ? 'bg-baba-gold text-baba-black border-baba-gold'
                    : 'border-baba-gold/30 text-baba-cream/60 hover:border-baba-gold/50 hover:text-baba-cream',
                ].join(' ')}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-baba-black' : dot}`}
                  aria-hidden
                />
                {label}
                <span className={isActive ? 'text-baba-black/70' : 'text-baba-cream/40'}>
                  · {count}
                </span>
              </button>
            );
          })}

          {isFiltering && totalVisibleItems > 0 && (
            <span className="ml-auto font-inter text-[10px] text-baba-cream/40">
              {totalVisibleItems} {totalVisibleItems === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>
      </div>

      {/* Menu sections */}
      <div className="mx-auto max-w-5xl px-6 py-16">
        {isFiltering && totalVisibleItems === 0 ? (
          <div className="rounded-sm border border-baba-gold/20 bg-baba-charcoal/50 px-8 py-16 text-center">
            <p className="font-cormorant text-2xl italic text-baba-cream">
              No items match these filters
            </p>
            <p className="mt-2 font-inter text-sm text-baba-cream/60">
              Try selecting fewer tags, or reset to see the full menu.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-full border border-baba-gold/40 px-5 py-2 font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:border-baba-gold hover:bg-baba-gold/10"
            >
              Show all items
            </button>
          </div>
        ) : (
          visibleCategories.map(({ category, items }, i) => (
            <div key={category.id}>
              <MenuCategory
                category={category}
                items={items}
                isFiltering={isFiltering}
              />
              {i < visibleCategories.length - 1 && (
                <SectionDivider className="my-12" />
              )}
            </div>
          ))
        )}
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
