'use client';

import type { MenuCategory as MenuCategoryType } from '@/lib/data/menu';
import StaggerContainer from '@/components/ui/StaggerContainer';
import MenuItem from './MenuItem';

export default function MenuCategory({
  category,
}: {
  category: MenuCategoryType;
}) {
  return (
    <section id={category.id} className="scroll-mt-32">
      <div className="mb-6">
        <h2 className="font-cormorant text-3xl italic text-baba-cream">
          {category.name}
        </h2>
        <p
          dir="rtl"
          lang="fa"
          className="mt-1 font-nastaliq text-lg text-baba-gold/80"
        >
          {category.persianName}
        </p>
      </div>
      <StaggerContainer className="grid gap-4 md:grid-cols-2">
        {category.items.map((item) => (
          <MenuItem key={item.id} item={item} />
        ))}
      </StaggerContainer>
    </section>
  );
}
