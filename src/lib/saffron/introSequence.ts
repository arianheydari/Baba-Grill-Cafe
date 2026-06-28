/**
 * Intro reveal sequence constants and helpers for SaffronParticleEngine.
 *
 * SCATTER → ASSEMBLE → HOLD → INTERACTIVE
 *
 * All tunable intro values live here so they can be adjusted in one place
 * without touching the engine itself.
 */

// ─── Phase durations ────────────────────────────────────────────────────────

/** Ms for particles to travel from scatter positions back to their home. */
export const INTRO_ASSEMBLE_DURATION_MS = 2000;
/** Shorter assemble on compact (mobile) profiles — faster on slower GPUs. */
export const INTRO_ASSEMBLE_DURATION_COMPACT_MS = 1400;
/**
 * Ms to hold the formed "Baba" wordmark before enabling interaction.
 * Long enough that guests on slower scroll paths still read the formation.
 */
export const INTRO_HOLD_DURATION_MS = 1800;

// ─── Assembly physics ────────────────────────────────────────────────────────

/**
 * Per-frame lerp factor (dt-normalised to 60 Hz) for the ASSEMBLE phase.
 * Each tick: `dx = (homeX - x) * LERP * dt`
 *
 * At 60 fps:
 *   t = 1.0 s →  (1 − LERP)^60  ≈  0.95^60 = 0.046  → 95% of the way home
 *   t = 1.4 s →  0.95^84        ≈  0.014          → 98.6% of the way home
 *   t = 2.0 s →  0.95^120       ≈  0.002          → 99.8% of the way home
 *
 * Smooth ease-out — no overshoot, no oscillation.
 * The `snapParticlesToHome` call at assemble end covers the remaining fraction.
 */
export const INTRO_LERP_STRENGTH = 0.05;

/**
 * Initial angular velocity (rad/frame) assigned to each particle at scatter.
 * Half the particles spin clockwise, half counter-clockwise (alternated by index).
 * Decays toward zero during ASSEMBLE so threads arrive pointing naturally.
 */
export const INTRO_INITIAL_SPIN = 0.04;

// ─── Scatter geometry ────────────────────────────────────────────────────────

/**
 * Multiplier applied to the canvas-edge distance when placing scattered particles.
 * 1.0 = exactly on the canvas edge; > 1.0 = just outside.
 * Range: [SCATTER_EDGE_MIN, SCATTER_EDGE_MIN + SCATTER_EDGE_RANGE]
 */
export const SCATTER_EDGE_MIN = 1.15;
export const SCATTER_EDGE_RANGE = 0.3;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Compute the initial off-screen position for a single particle during scatter.
 *
 * Strategy: cast a ray from the canvas centre through the particle's home
 * position until it exits the canvas rectangle, then place the particle
 * 15–45 % beyond that edge. The lerp in ASSEMBLE pulls it smoothly inward,
 * so it glides into view from just outside the canvas boundary.
 *
 * Particles whose home is exactly at the canvas centre get a random angle.
 */
export function computeScatterPosition(
  homeX: number,
  homeY: number,
  canvasWidth: number,
  canvasHeight: number,
  random: () => number,
): { x: number; y: number } {
  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;
  const dx = homeX - cx;
  const dy = homeY - cy;
  const dist = Math.hypot(dx, dy);

  const angle = dist > 1 ? Math.atan2(dy, dx) : random() * Math.PI * 2;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  // Find the first intersection of ray (cx,cy)+t*(cosA,sinA) with the canvas rect.
  let tEdge = Infinity;
  if (Math.abs(cosA) > 1e-6) {
    const tx = cosA > 0 ? (canvasWidth - cx) / cosA : cx / -cosA;
    if (tx > 0) tEdge = Math.min(tEdge, tx);
  }
  if (Math.abs(sinA) > 1e-6) {
    const ty = sinA > 0 ? (canvasHeight - cy) / sinA : cy / -sinA;
    if (ty > 0) tEdge = Math.min(tEdge, ty);
  }

  // Place particle 15–45 % outside the canvas edge so it enters from just off-screen.
  const tScatter = tEdge * (SCATTER_EDGE_MIN + random() * SCATTER_EDGE_RANGE);

  return {
    x: cx + cosA * tScatter,
    y: cy + sinA * tScatter,
  };
}
