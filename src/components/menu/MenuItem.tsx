'use client';

import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import { motion, type Variants } from 'framer-motion';
import type { MenuItem as MenuItemType, MenuTag } from '@/lib/data/menu';
import { staggerItem } from '@/components/ui/StaggerContainer';

const tagStyles: Record<MenuTag, { label: string; className: string }> = {
  v: { label: 'V', className: 'text-green-400 border-green-400/40 bg-green-400/10' },
  gf: { label: 'GF', className: 'text-baba-gold border-baba-gold/40 bg-baba-gold/10' },
  spicy: { label: 'Spicy', className: 'text-red-400 border-red-400/40 bg-red-400/10' },
  new: { label: 'New', className: 'text-blue-400 border-blue-400/40 bg-blue-400/10' },
  popular: {
    label: 'Popular',
    className: 'text-baba-black border-baba-gold bg-baba-gold',
  },
};

interface MenuItemProps {
  item: MenuItemType;
  /** Skip stagger/layout — used when filtering for instant show/hide. */
  instant?: boolean;
}

export default function MenuItem({ item, instant = false }: MenuItemProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const snappy = instant || prefersReducedMotion;

  const cardVariants: Variants = snappy
    ? {
        hidden: { opacity: 1, y: 0 },
        show: { opacity: 1, y: 0 },
        hover: {},
      }
    : {
        ...staggerItem,
        hover: {},
      };

  const priceVariants: Variants = snappy
    ? {
        hidden: { x: 0, opacity: 1 },
        show: { x: 0, opacity: 1 },
        hover: { x: 0, opacity: 1 },
      }
    : {
        hidden: { x: 8, opacity: 0.6 },
        show: { x: 8, opacity: 0.6 },
        hover: { x: 0, opacity: 1 },
      };

  return (
    <motion.div
      layout={false}
      initial={snappy ? false : undefined}
      variants={cardVariants}
      whileHover="hover"
      exit={
        snappy
          ? { opacity: 0, transition: { duration: 0.1 } }
          : { opacity: 0, scale: 0.98, transition: { duration: 0.15 } }
      }
      className="group flex items-start justify-between gap-4 border border-baba-gold/15 bg-baba-charcoal p-5 transition-colors duration-300 hover:border-baba-gold/40"
    >
      <div className="min-w-0">
        <h3 className="font-cormorant text-xl italic text-baba-cream">
          {item.name}
        </h3>
        <p className="mt-1 font-inter text-sm text-baba-cream/60">
          {item.description}
        </p>
        {item.tags && item.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {item.tags.map((tag) => {
              const style = tagStyles[tag];
              return (
                <span
                  key={tag}
                  className={`rounded-full border px-2 py-0.5 font-inter text-[10px] uppercase tracking-widest ${style.className}`}
                >
                  {style.label}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <motion.span
        variants={priceVariants}
        transition={{ duration: 0.2 }}
        className="shrink-0 font-cormorant text-xl font-semibold text-baba-gold group-hover:text-baba-gold-light transition-colors duration-200"
      >
        {item.price}
      </motion.span>
    </motion.div>
  );
}
