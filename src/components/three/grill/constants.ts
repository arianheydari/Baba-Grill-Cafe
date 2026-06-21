/** Grill color palette — mapped to Baba design tokens. */
export const GRILL_COLORS = {
  background: '#09080A',
  metal: '#1A1518',
  metalMid: '#2A2228',
  metalHighlight: '#3D3835',
  grate: '#252022',
  ash: '#4A4540',
  ashDark: '#3D3835',
  emberCore: '#FF5A1F',
  emberHot: '#FF8C42',
  emberOuter: '#C4973A',
  emberGold: '#E8C87A',
  smoke: '#F0E3C8',
  fireLight: '#FF6B35',
  keyLight: '#FFE8C8',
  rimLight: '#C4973A',
  fillLight: '#FFF8EE',
} as const;

/** Manghal proportions — bowl diameter : height ≈ 3:1. */
export const GRILL_DIMS = {
  bowlRadius: 0.52,
  bowlDepth: 0.14,
  rimHeight: 0.02,
  legHeight: 0.1,
  legRadius: 0.025,
  grateY: 0.12,
  coalMoundRadius: 0.38,
  coalMoundHeight: 0.07,
} as const;

export const GRILL_LAYOUT_SCALE = {
  desktop: 1.05,
  mobile: 0.92,
} as const;

/** Hero product-shot camera — locked framing. */
export const GRILL_CAMERA = {
  desktop: {
    fov: 36,
    position: [0, 0.32, 2.75] as const,
    lookAt: [0, 0.09, 0] as const,
  },
  mobile: {
    fov: 38,
    position: [0, 0.36, 3.05] as const,
    lookAt: [0, 0.07, 0] as const,
  },
} as const;

export type GrillQualityTier = 'high' | 'medium' | 'low';

export const QUALITY_PRESETS = {
  high: {
    dpr: [1, 1.5] as [number, number],
    coalCount: 52,
    emberCount: 15,
    sparkCount: 30,
    smokeClouds: 2,
    bloom: true,
    shadows: true,
    adaptiveQuality: true,
  },
  medium: {
    dpr: [1, 1.25] as [number, number],
    coalCount: 40,
    emberCount: 10,
    sparkCount: 20,
    smokeClouds: 1,
    bloom: false,
    shadows: true,
    adaptiveQuality: true,
  },
  low: {
    dpr: [1, 1] as [number, number],
    coalCount: 28,
    emberCount: 4,
    sparkCount: 10,
    smokeClouds: 1,
    bloom: false,
    shadows: false,
    adaptiveQuality: true,
  },
} as const;

/** Premium idle motion amplitudes — subtle, not toy-like. */
export const IDLE_MOTION = {
  floatY: 0.003,
  swayY: 0.008,
  tiltX: 0.002,
} as const;
