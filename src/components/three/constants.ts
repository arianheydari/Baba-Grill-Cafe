// Master book dimensions (world units). Shared across all 3D book parts.
export const BOOK_W = 2.0; // cover width
export const BOOK_H = 2.8; // cover height
export const COVER_D = 0.05; // cover thickness
export const PAGE_D = 0.36; // page block depth
export const SPINE_R = 0.19; // spine cylinder radius

// z-position of the front cover when closed (front face of the page block + half cover).
export const FRONT_COVER_Z = PAGE_D / 2 + COVER_D / 2;

/** Scale multiplier for side-by-side desktop layout (book fills narrower column). */
export const BOOK_LAYOUT_SCALE = {
  desktop: 1.08,
  mobile: 1.0,
} as const;

/** Camera framing tuned for the menu section layout. */
export const CAMERA = {
  desktop: {
    fov: 36,
    present: { x: 0, y: 0.55, z: 5.0 },
    open: { x: 0.12, y: 0.28, z: 3.5 },
  },
  mobile: {
    fov: 40,
    present: { x: 0, y: 0.6, z: 5.4 },
    open: { x: 0, y: 0.38, z: 4.2 },
  },
} as const;
