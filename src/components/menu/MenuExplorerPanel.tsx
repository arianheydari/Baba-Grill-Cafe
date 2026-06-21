'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { menu, type MenuCategory, type MenuItem } from '@/lib/data/menu';
import { getTeaserItems } from '@/lib/menu/getTeaserItems';

function CategoryTabs({
  selectedCategory,
  setSelectedCategory,
}: {
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
}) {
  const focusTab = (id: string) => {
    requestAnimationFrame(() => {
      document.getElementById(`menu-tab-${id}`)?.focus();
    });
  };

  return (
    <div
      role="tablist"
      aria-label="Menu categories"
      className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 scrollbar-none sm:gap-2"
    >
      {menu.map((category) => {
        const selected = category.id === selectedCategory;
        return (
          <button
            key={category.id}
            role="tab"
            id={`menu-tab-${category.id}`}
            aria-selected={selected}
            aria-controls="menu-panel-content"
            tabIndex={selected ? 0 : -1}
            onClick={() => setSelectedCategory(category.id)}
            onKeyDown={(e) => {
              const idx = menu.findIndex((c) => c.id === category.id);
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                const nextId = menu[(idx + 1) % menu.length].id;
                setSelectedCategory(nextId);
                focusTab(nextId);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const nextId =
                  menu[(idx - 1 + menu.length) % menu.length].id;
                setSelectedCategory(nextId);
                focusTab(nextId);
              }
            }}
            className={`inline-flex min-h-[44px] shrink-0 items-center border-b-2 px-3 py-2 font-inter text-xs uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-baba-gold focus-visible:ring-offset-2 focus-visible:ring-offset-baba-black ${
              selected
                ? 'border-baba-gold text-baba-gold'
                : 'border-transparent text-baba-cream/50 hover:text-baba-cream/75'
            }`}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}

function CategoryHero({ category }: { category: MenuCategory }) {
  const heroImage =
    category.heroImage ??
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80';
  const isLocalImage = heroImage.startsWith('/');

  return (
    <div className="relative mt-4 overflow-hidden border border-baba-gold/20 bg-baba-charcoal sm:mt-5">
      <div className="relative aspect-[16/10] w-full">
        <Image
          src={heroImage}
          alt={`${category.name} — signature dish`}
          fill
          unoptimized={isLocalImage}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
          className="object-cover grayscale-[15%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-baba-black/80 via-baba-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-4">
          <h3 className="font-cormorant text-2xl italic text-baba-cream md:text-3xl">
            {category.name}
          </h3>
          <p
            dir="rtl"
            lang="fa"
            className="mt-1 font-nastaliq text-lg text-baba-gold/80"
          >
            {category.persianName}
          </p>
        </div>
      </div>
    </div>
  );
}

function MenuTeaserList({
  items,
  categoryId,
  categoryName,
}: {
  items: MenuItem[];
  categoryId: string;
  categoryName: string;
}) {
  const category = menu.find((c) => c.id === categoryId);
  const totalCount = category?.items.length ?? items.length;

  return (
    <div className="mt-4 sm:mt-5">
      <ul className="space-y-3" aria-label={`${categoryName} highlights`}>
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-4 border-b border-baba-gold/15 pb-3"
          >
            <div className="min-w-0">
              <p className="font-cormorant text-base italic text-baba-cream md:text-lg">
                {item.name}
              </p>
              <p className="mt-0.5 line-clamp-2 font-inter text-xs text-baba-cream/60 md:text-sm">
                {item.description}
              </p>
            </div>
            <span className="shrink-0 font-cormorant text-base font-semibold text-baba-gold md:text-lg">
              {item.price}
            </span>
          </li>
        ))}
      </ul>
      {totalCount > items.length && (
        <Link
          href={`/menu#${categoryId}`}
          aria-label={`View all ${categoryName} items on the full menu`}
          className="mt-4 inline-flex min-h-[44px] items-center font-inter text-xs uppercase tracking-widest text-baba-gold transition-colors hover:text-baba-gold-light"
        >
          View all {categoryName} →
        </Link>
      )}
    </div>
  );
}

export default function MenuExplorerPanel({
  selectedCategory,
  setSelectedCategory,
  visible,
}: {
  selectedCategory: string;
  setSelectedCategory: (id: string) => void;
  visible: boolean;
}) {
  const [renderedCategory, setRenderedCategory] = useState(selectedCategory);
  const [fade, setFade] = useState(1);
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (selectedCategory === renderedCategory) return;
    if (prefersReducedMotion) {
      setRenderedCategory(selectedCategory);
      return;
    }
    setFade(0);
    const t = window.setTimeout(() => {
      setRenderedCategory(selectedCategory);
      setFade(1);
    }, 180);
    return () => window.clearTimeout(t);
  }, [selectedCategory, renderedCategory, prefersReducedMotion]);

  const category =
    menu.find((c) => c.id === renderedCategory) ?? menu[0];
  const teaserItems = getTeaserItems(category);

  return (
    <div
      className={`flex flex-col transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <CategoryTabs
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      <div
        id="menu-panel-content"
        role="tabpanel"
        aria-labelledby={`menu-tab-${category.id}`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                opacity: fade,
                transform: fade ? 'translateX(0)' : 'translateX(8px)',
                transition: 'opacity 180ms ease, transform 180ms ease',
              }
        }
      >
        <CategoryHero category={category} />
        <MenuTeaserList
          items={teaserItems}
          categoryId={category.id}
          categoryName={category.name}
        />
      </div>
    </div>
  );
}
