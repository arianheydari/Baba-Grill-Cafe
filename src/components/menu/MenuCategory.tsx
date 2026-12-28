'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import type { MenuCategory as MenuCategoryType, MenuItem as MenuItemType } from '@/lib/data/menu';
import MenuItem from './MenuItem';

interface MenuCategoryProps {
  category: MenuCategoryType;
  items: MenuItemType[];
  isFiltering?: boolean;
}

export default function MenuCategory({
  category,
  items,
  isFiltering = false,
}: MenuCategoryProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section id={category.id} className="scroll-mt-32">
      <div className="mb-6">
        <h2 className="font-cormorant text-3xl italic text-baba-cream">
          {category.name}
        </h2>
        <p dir="rtl" lang="fa" className="mt-1 font-nastaliq text-lg text-baba-gold/80">
          {category.persianName}
        </p>
        {category.note && (
          <p className="mt-2 font-inter text-xs uppercase tracking-widest text-baba-gold/70">
            {category.note}
          </p>
        )}
        {isFiltering && (
          <p className="mt-1 font-inter text-xs text-baba-cream/40">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </p>
        )}
      </div>

      {category.heroImage && (
        <div className="mb-8 overflow-hidden rounded-xs">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { rotate: 1.5, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative aspect-21/6 w-full overflow-hidden"
          >
            <Image
              src={category.heroImage}
              alt={category.name}
              fill
              sizes="(max-width: 1024px) 100vw, 832px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-linear-to-r from-baba-black/60 via-transparent to-baba-black/60" />
          </motion.div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <AnimatePresence initial={false} mode="sync">
          {items.map((item) => (
            <MenuItem
              key={item.id}
              item={item}
              instant={isFiltering || !!prefersReducedMotion}
            />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
