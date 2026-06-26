'use client';

import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { MenuCategory as MenuCategoryType, MenuTag } from '@/lib/data/menu';
import MenuItem from './MenuItem';

export default function MenuCategory({
  category,
  activeFilters = [],
}: {
  category: MenuCategoryType;
  activeFilters?: MenuTag[];
}) {
  const prefersReducedMotion = useReducedMotion();

  const visibleItems =
    activeFilters.length === 0
      ? category.items
      : category.items.filter((item) =>
          item.tags?.some((tag) => activeFilters.includes(tag)),
        );

  if (visibleItems.length === 0 && activeFilters.length > 0) return null;

  return (
    <section id={category.id} className="scroll-mt-32">
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-cormorant text-3xl italic text-baba-cream">
          {category.name}
        </h2>
        <p dir="rtl" lang="fa" className="mt-1 font-nastaliq text-lg text-baba-gold/80">
          {category.persianName}
        </p>
      </div>

      {/* Hero image with tilt (6b) */}
      {category.heroImage && (
        <div className="mb-8 overflow-hidden rounded-sm">
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { rotate: 1.5, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="relative aspect-[21/6] w-full overflow-hidden"
          >
            <Image
              src={category.heroImage}
              alt={category.name}
              fill
              sizes="(max-width: 1024px) 100vw, 832px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-baba-black/60 via-transparent to-baba-black/60" />
          </motion.div>
        </div>
      )}

      {/* Items grid with AnimatePresence for filter animations (Phase 5) */}
      <motion.div
        layout
        className="grid gap-4 md:grid-cols-2"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
      >
        <AnimatePresence mode="popLayout">
          {visibleItems.map((item) => (
            <MenuItem key={item.id} item={item} />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
