// Master book dimensions (world units). Shared across all 3D book parts.
export const BOOK_W = 2.0; // cover width
export const BOOK_H = 2.8; // cover height
export const COVER_D = 0.05; // cover thickness
export const PAGE_D = 0.36; // page block depth
export const SPINE_R = 0.19; // spine cylinder radius

// z-position of the front cover when closed (front face of the page block + half cover).
export const FRONT_COVER_Z = PAGE_D / 2 + COVER_D / 2;
