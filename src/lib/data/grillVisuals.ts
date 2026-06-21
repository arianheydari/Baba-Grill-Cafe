import { menu } from './menu';

/** Visual archetype shown on the 3D grill for each menu category. */
export type GrillArchetype =
  | 'koobideh'
  | 'joojeh'
  | 'veg'
  | 'mixed-starter'
  | 'side-pot'
  | 'cold-plate'
  | 'flat-plate'
  | 'breakfast-pan'
  | 'drink-prop'
  | 'dessert-bowl'
  | 'garnish';

type MenuCategoryId = (typeof menu)[number]['id'];

/** Compile-time checked — every menu category must have a grill visual. */
export const categoryGrillVisual: Record<MenuCategoryId, GrillArchetype> = {
  'cold-mezze': 'garnish',
  'hot-mezze': 'mixed-starter',
  kebabs: 'koobideh',
  stews: 'side-pot',
  veggie: 'veg',
  salads: 'cold-plate',
  brunch: 'flat-plate',
  breakfast: 'breakfast-pan',
  'kids-extras': 'koobideh',
  drinks: 'drink-prop',
  desserts: 'dessert-bowl',
};

export function getGrillVisual(categoryId: string): GrillArchetype {
  return categoryGrillVisual[categoryId as MenuCategoryId] ?? 'koobideh';
}

/** QA helper — returns category IDs missing from the grill map. */
export function getUncoveredGrillCategories(): string[] {
  return menu
    .map((c) => c.id)
    .filter((id) => !(id in categoryGrillVisual));
}
