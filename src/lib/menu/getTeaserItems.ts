import type { MenuCategory, MenuItem } from '@/lib/data/menu';

const TEASER_COUNT = 4;

/** Pick up to 4 teaser items: featured IDs → popular/new tagged → first N. */
export function getTeaserItems(category: MenuCategory): MenuItem[] {
  if (category.featuredItemIds?.length) {
    const featured = category.featuredItemIds
      .map((id) => category.items.find((item) => item.id === id))
      .filter((item): item is MenuItem => item !== undefined);
    if (featured.length >= TEASER_COUNT) return featured.slice(0, TEASER_COUNT);
    const rest = category.items.filter(
      (item) => !category.featuredItemIds!.includes(item.id),
    );
    return [...featured, ...rest].slice(0, TEASER_COUNT);
  }

  const tagged = category.items.filter(
    (item) => item.tags?.includes('popular') || item.tags?.includes('new'),
  );
  const pool = tagged.length >= TEASER_COUNT ? tagged : category.items;
  return pool.slice(0, TEASER_COUNT);
}
