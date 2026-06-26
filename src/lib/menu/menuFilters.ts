import {
  menu,
  type MenuCategory,
  type MenuItem,
  type MenuTag,
} from '@/lib/data/menu';

export function itemMatchesFilters(
  item: MenuItem,
  activeFilters: MenuTag[],
): boolean {
  if (activeFilters.length === 0) return true;
  if (!item.tags?.length) return false;
  return item.tags.some((tag) => activeFilters.includes(tag));
}

export function filterCategoryItems(
  items: MenuItem[],
  activeFilters: MenuTag[],
): MenuItem[] {
  if (activeFilters.length === 0) return items;
  return items.filter((item) => itemMatchesFilters(item, activeFilters));
}

export function countItemsByTag(): Record<MenuTag, number> {
  const counts: Record<MenuTag, number> = {
    v: 0,
    gf: 0,
    spicy: 0,
    new: 0,
    popular: 0,
  };

  for (const category of menu) {
    for (const item of category.items) {
      for (const tag of item.tags ?? []) {
        counts[tag] += 1;
      }
    }
  }

  return counts;
}

export interface VisibleMenuCategory {
  category: MenuCategory;
  items: MenuItem[];
}

export function getVisibleCategories(
  activeFilters: MenuTag[],
): VisibleMenuCategory[] {
  return menu
    .map((category) => ({
      category,
      items: filterCategoryItems(category.items, activeFilters),
    }))
    .filter(({ items }) => activeFilters.length === 0 || items.length > 0);
}

export function getTotalVisibleItemCount(activeFilters: MenuTag[]): number {
  return getVisibleCategories(activeFilters).reduce(
    (sum, { items }) => sum + items.length,
    0,
  );
}
