# Archived — Path A 3D Menu Book

This folder preserves the **Path A** leather-bound book hero (`IMPLEMENTATION_3D_MENU.md`)
for rollback only. The live homepage uses the **Path B** charcoal grill by default.

## Rollback

Set in `.env.local`:

```env
NEXT_PUBLIC_MENU_HERO=book
```

Rebuild and restart the dev server. Default (or `grill`) uses `MenuGrillSection`.

## Contents

| Path | Role |
|------|------|
| `sections/MenuBookSection.tsx` | Homepage section shell |
| `three/MenuBook.tsx` | Book + panel orchestrator |
| `three/BookScene.tsx` | R3F canvas |
| `three/*` | Book mesh, covers, textures, animation |
| `menu/MenuBookSkeleton.tsx` | Loading skeleton |

Shared dependencies still live in active code: `MenuExplorerPanel`, `useMenuSectionDevice`, `menu.ts`.
