import {
  buildTextBlendPoints,
  buildTextSpawnPoints,
  evenBackgroundPoints,
  fitTextPointsToBudget,
  type TextMapOptions,
  type TextSpawnPoint,
} from './buildTextSpawnPoints';
import { SAFFRON_THREAD_TEXTURES } from './threadTextures';
import { debounce } from '@/lib/utils/debounce';
import {
  getCappedDevicePixelRatio,
  getStoredPerformanceTier,
  getViewportProfile,
  storePerformanceTier,
  type PerformanceTier,
} from './viewportProfile';
import {
  computeScatterPosition,
  INTRO_ASSEMBLE_DURATION_MS,
  INTRO_ASSEMBLE_DURATION_COMPACT_MS,
  INTRO_HOLD_DURATION_MS,
  INTRO_INITIAL_SPIN,
  INTRO_LERP_STRENGTH,
} from './introSequence';

export interface SaffronEngineOptions {
  brushRadius?: number;
  pushStrength?: number;
  shockwaveRadius?: number;
  shockwaveStrength?: number;
  linearFriction?: number;
  spinFriction?: number;
  torqueStrength?: number;
  particleDensity?: number;
  minParticles?: number;
  maxParticles?: number;
  interactive?: boolean;
  onReady?: () => void;
  onError?: (err: unknown) => void;
  onFirstTouch?: () => void;
  /** Fired once when HOLD phase ends and interaction becomes live. */
  onRevealComplete?: () => void;
  /** Set false to skip the intro arc entirely (e.g. on context recovery). Default: true. */
  introEnabled?: boolean;
}

interface Particle {
  sprite: import('pixi.js').Sprite;
  textureIndex: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  va: number;
  depth: number;
  /** Alpha value set at spawn — restored after each glow sweep. */
  baseAlpha: number;
}

type ParticleLayer = 'background' | 'text';
type IntroPhase = 'assemble' | 'hold' | 'interactive';

const DEFAULTS = {
  brushRadius: 60,
  pushStrength: 4.2,
  shockwaveRadius: 190,
  shockwaveStrength: 22,
  linearFriction: 0.96,
  spinFriction: 0.95,
  torqueStrength: 0.12,
  particleDensity: 0.000017,
  minParticles: 6000,
  maxParticles: 12000,
  gridCell: 64,
  /** Target longest edge of each thread on screen (px). */
  targetThreadSizePx: 11,
  velocityEpsilon: 0.004,
  spinEpsilon: 0.0004,
  /** Up to this fraction of the particle budget forms the "Baba" text layer (desktop default). */
  textParticleBudgetRatio: 0.48,
} as const;

const TAP_SLOP_PX = 10;
const TAP_MAX_MS = 280;
const RESIZE_DEBOUNCE_MS = 250;
const RESIZE_MIN_DELTA_PX = 2;
const BOUNDS_MARGIN_PX = 20;
const FPS_SAMPLE_FRAMES = 30;
const FPS_LOW_THRESHOLD = 45;
const FPS_LOW_DURATION_MS = 1000;
const LOW_TIER_VELOCITY_EPSILON_MULTIPLIER = 1.6;
/** Upper bound for spatial-hash cell queries (shockwave radius / grid cell). */
const MAX_NEAR_CELLS = 64;
/** Delay before the first glow sweep fires after the reveal completes (ms). */
const SWEEP_FIRST_DELAY_MS = 1200;
/** Interval between subsequent sweeps when the field is untouched (ms). */
const SWEEP_INTERVAL_MS = 5000;
/** Duration of one full sweep pass (ms). */
const SWEEP_DURATION_MS = 1900;
/** Half-width of the illuminated beam as a fraction of canvas width. */
const SWEEP_BEAM_FRACTION = 0.30;
/** tan(~18°) — diagonal angle of the sweep, matching the design spec. */
const SWEEP_SKEW = 0.325;

function yieldToNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

/** Smoothstep ease-out: strongest at center, soft edge at radius. */
function easeOutFalloff(dist: number, radius: number): number {
  if (dist >= radius || radius <= 0) return 0;
  const t = 1 - dist / radius;
  return t * t * (3 - 2 * t);
}

export class SaffronParticleEngine {
  private app: import('pixi.js').Application | null = null;
  private root: import('pixi.js').Container | null = null;
  private backgroundLayer: import('pixi.js').Container | null = null;
  private textLayer: import('pixi.js').Container | null = null;
  private backgroundBuckets: import('pixi.js').Container[] = [];
  private textBuckets: import('pixi.js').Container[] = [];
  private ContainerClass: typeof import('pixi.js').Container | null = null;
  private particles: Particle[] = [];
  /** Linked-list spatial hash — rebuilt every frame, zero alloc in hot path. */
  private gridCols = 0;
  private gridRows = 0;
  private gridHead: Int32Array = new Int32Array(0);
  private gridNext: Int32Array = new Int32Array(0);
  private nearCellIndices: Int32Array = new Int32Array(MAX_NEAR_CELLS);
  private nearCellCount = 0;
  private visitedStamp: Uint32Array = new Uint32Array(0);
  private impulseStamp = 0;
  private textures: import('pixi.js').Texture[] = [];
  private width = 0;
  private height = 0;
  private brushRadius: number;
  private pushStrength: number;
  private shockwaveRadius: number;
  private shockwaveStrength: number;
  private linearFriction: number;
  private spinFriction: number;
  private torqueStrength: number;
  private particleDensity: number;
  private minParticles: number;
  private maxParticles: number;
  private gridCell: number;
  private targetThreadSizePx: number;
  private textTargetThreadSizePx: number;
  private interactive: boolean;
  private textMapOptions: TextMapOptions = {};
  private isCompactProfile = false;
  private backgroundParticleCount: number | undefined;
  private maxTextParticles: number | undefined;
  private textParticleBudgetRatio: number = DEFAULTS.textParticleBudgetRatio;
  private enableBlendFeather = false;
  /** Raw client coords — written only by passive event handlers. */
  private inputClientX = 0;
  private inputClientY = 0;
  private hasPointerInput = false;
  private pendingShockwave = false;
  private pendingShockwaveClientX = 0;
  private pendingShockwaveClientY = 0;
  /** Last stroke position processed inside the animation tick. */
  private strokeLastX = -9999;
  private strokeLastY = -9999;
  private touchStartClientX = 0;
  private touchStartClientY = 0;
  private touchStartTime = 0;
  private touchIsDragging = false;
  private touchSessionActive = false;
  /** Scratch locals — converted once per tick, never allocated. */
  private localX = 0;
  private localY = 0;
  private performanceTier: PerformanceTier = 'high';
  private velocityEpsilon: number = DEFAULTS.velocityEpsilon;
  private fpsSampleFrames = 0;
  private fpsDeltaAccumulator = 0;
  private lowFpsDurationMs = 0;
  private isInteracting = false;
  private engineReady = false;
  private lastResizeWidth = 0;
  private lastResizeHeight = 0;
  private onReady?: () => void;
  private onError?: (err: unknown) => void;
  private onFirstTouch?: () => void;
  private onRevealComplete?: () => void;
  /** Whether to run the SCATTER → ASSEMBLE → HOLD arc on first init. */
  private introEnabled: boolean;
  /** Current intro phase — 'interactive' means normal play. */
  private introPhase: IntroPhase = 'interactive';
  private introElapsedMs = 0;
  /**
   * Prevents the intro from replaying on context recovery (WebGL context loss).
   * Once the arc has run once, skip on any subsequent startSimulation call.
   */
  private hasRunIntroOnce = false;
  private interactionListenersAttached = false;
  private mountEl: HTMLElement;
  private onPointerMove: (e: PointerEvent) => void;
  private onPointerDown: (e: PointerEvent) => void;
  private onPointerUp: () => void;
  private onTouchStart: (e: TouchEvent) => void;
  private onTouchMove: (e: TouchEvent) => void;
  private onTouchEnd: () => void;
  private onResize: () => void;
  private invalidateRect: () => void;
  private debouncedOnResize: (() => void) & { cancel: () => void };
  private tick: () => void;
  private onWebGLContextLost: ((event: Event) => void) | null = null;
  private onWebGLContextRestored: ((event: Event) => void) | null = null;
  private destroyed = false;
  private contextLost = false;
  private recovering = false;
  private idleFrames = 0;
  private simulationActive = false;
  private sweepActive = false;
  private sweepElapsedMs = 0;
  private sweepTimer: ReturnType<typeof setTimeout> | null = null;
  private glowBeamGfx: import('pixi.js').Graphics | null = null;
  /** Cached bounding rect — invalidated on resize to avoid reflow every tick. */
  private cachedRect: DOMRect | null = null;
  constructor(mountEl: HTMLElement, options: SaffronEngineOptions = {}) {
    this.mountEl = mountEl;
    this.brushRadius = options.brushRadius ?? DEFAULTS.brushRadius;
    this.pushStrength = options.pushStrength ?? DEFAULTS.pushStrength;
    this.shockwaveRadius = options.shockwaveRadius ?? DEFAULTS.shockwaveRadius;
    this.shockwaveStrength = options.shockwaveStrength ?? DEFAULTS.shockwaveStrength;
    this.linearFriction = options.linearFriction ?? DEFAULTS.linearFriction;
    this.spinFriction = options.spinFriction ?? DEFAULTS.spinFriction;
    this.torqueStrength = options.torqueStrength ?? DEFAULTS.torqueStrength;
    this.particleDensity = options.particleDensity ?? DEFAULTS.particleDensity;
    this.minParticles = options.minParticles ?? DEFAULTS.minParticles;
    this.maxParticles = options.maxParticles ?? DEFAULTS.maxParticles;
    this.gridCell = DEFAULTS.gridCell;
    this.targetThreadSizePx = DEFAULTS.targetThreadSizePx;
    this.textTargetThreadSizePx = DEFAULTS.targetThreadSizePx;
    this.interactive = options.interactive ?? true;
    this.onReady = options.onReady;
    this.onError = options.onError;
    this.onFirstTouch = options.onFirstTouch;
    this.onRevealComplete = options.onRevealComplete;
    this.introEnabled = options.introEnabled ?? true;
    this.performanceTier = getStoredPerformanceTier();
    if (this.performanceTier === 'low') {
      this.velocityEpsilon = DEFAULTS.velocityEpsilon * LOW_TIER_VELOCITY_EPSILON_MULTIPLIER;
    }

    this.onPointerMove = (e) => {
      if (!this.interactive || e.pointerType === 'touch') return;
      if (!this.isPointInMount(e.clientX, e.clientY)) {
        if (this.hasPointerInput) this.onPointerUp();
        return;
      }
      this.ensureTickerRunning();
      this.inputClientX = e.clientX;
      this.inputClientY = e.clientY;
      this.hasPointerInput = true;
    };

    this.onPointerDown = (e) => {
      if (!this.interactive || e.pointerType === 'touch') return;
      if (!this.isPointInMount(e.clientX, e.clientY)) return;
      // First desktop click during intro: skip to interactive immediately.
      if (this.introPhase !== 'interactive') {
        this.skipIntroToInteractive();
        return;
      }
      this.ensureTickerRunning();
      this.isInteracting = true;
      try {
        this.mountEl.setPointerCapture(e.pointerId);
      } catch {
        // setPointerCapture can fail if the target is outside mountEl.
      }
      this.inputClientX = e.clientX;
      this.inputClientY = e.clientY;
      this.hasPointerInput = true;
      this.pendingShockwaveClientX = e.clientX;
      this.pendingShockwaveClientY = e.clientY;
      this.pendingShockwave = true;
      this.strokeLastX = -9999;
      this.strokeLastY = -9999;
    };

    this.onPointerUp = () => {
      this.isInteracting = false;
      this.hasPointerInput = false;
      this.strokeLastX = -9999;
      this.strokeLastY = -9999;
    };

    this.onTouchStart = (e) => {
      if (!this.interactive) return;
      e.preventDefault();
      this.ensureTickerRunning();
      // First touch during intro: skip arc, snap to formation, enable interaction.
      if (this.introPhase !== 'interactive') {
        this.skipIntroToInteractive();
        return;
      }
      this.onFirstTouch?.();
      this.isInteracting = true;
      const touch = e.touches[0];
      if (!touch) return;
      this.touchStartClientX = touch.clientX;
      this.touchStartClientY = touch.clientY;
      this.touchStartTime = Date.now();
      this.touchIsDragging = false;
      this.touchSessionActive = true;
      this.inputClientX = touch.clientX;
      this.inputClientY = touch.clientY;
      this.hasPointerInput = true;
      this.strokeLastX = -9999;
      this.strokeLastY = -9999;
    };

    this.onTouchMove = (e) => {
      if (!this.interactive) return;
      e.preventDefault();
      this.ensureTickerRunning();
      const touch = e.touches[0];
      if (!touch) return;
      this.inputClientX = touch.clientX;
      this.inputClientY = touch.clientY;
      this.hasPointerInput = true;

      if (!this.touchIsDragging) {
        const dx = touch.clientX - this.touchStartClientX;
        const dy = touch.clientY - this.touchStartClientY;
        if (dx * dx + dy * dy > TAP_SLOP_PX * TAP_SLOP_PX) {
          this.touchIsDragging = true;
        }
      }
    };

    this.onTouchEnd = () => {
      if (
        !this.touchIsDragging
        && Date.now() - this.touchStartTime < TAP_MAX_MS
      ) {
        this.pendingShockwaveClientX = this.touchStartClientX;
        this.pendingShockwaveClientY = this.touchStartClientY;
        this.pendingShockwave = true;
      }

      this.touchIsDragging = false;
      this.isInteracting = false;
      this.touchSessionActive = false;
      this.hasPointerInput = false;
      this.strokeLastX = -9999;
      this.strokeLastY = -9999;
    };

    this.debouncedOnResize = debounce(() => {
      this.cachedRect = null;
      // Prefer section dimensions so the engine matches the 70vh shell exactly.
      const width = this.mountEl.clientWidth || window.innerWidth;
      const height = this.mountEl.clientHeight || window.innerHeight;

      if (
        Math.abs(width - this.lastResizeWidth) < RESIZE_MIN_DELTA_PX
        && Math.abs(height - this.lastResizeHeight) < RESIZE_MIN_DELTA_PX
      ) {
        return;
      }

      this.lastResizeWidth = width;
      this.lastResizeHeight = height;
      this.applyViewportProfile();
      void this.rebuildFieldFromApp();
    }, RESIZE_DEBOUNCE_MS);

    this.onResize = () => {
      this.debouncedOnResize();
    };

    this.invalidateRect = () => {
      this.cachedRect = null;
    };

    this.tick = () => {
      const deltaMS = this.app?.ticker.deltaMS ?? 16.667;
      if (this.app) {
        this.sampleFps(deltaMS);
      }

      const inIntro = this.introPhase !== 'interactive';

      if (!inIntro) {
        // Normal operation: rebuild grid on demand before impulse processing.
        if (
          this.gridHead.length > 0
          && (this.hasPointerInput || this.pendingShockwave || this.isInteracting)
        ) {
          this.rebuildSpatialGrid();
        }
        this.processInput();
      }

      const moving = this.integratePhysics(deltaMS);

      if (inIntro) {
        // Keep ticker alive through all intro phases regardless of motion.
        this.tickIntro(deltaMS);
        this.idleFrames = 0;
        this.simulationActive = true;
      } else {
        if (this.sweepActive) {
          this.tickGlowSweep(deltaMS);
        }
        const active =
          moving
          || this.isInteracting
          || this.hasPointerInput
          || this.pendingShockwave
          || this.sweepActive;

        if (active) {
          this.rebuildSpatialGrid();
          this.idleFrames = 0;
          this.simulationActive = true;
        } else if (this.simulationActive) {
          this.idleFrames += 1;
          if (this.idleFrames > 2) {
            this.simulationActive = false;
            this.app?.ticker.stop();
          }
        }
      }
    };
  }

  async init() {
    try {
      await this.bootRenderer();
      if (this.destroyed) return;
      await this.startSimulation();
    } catch (err) {
      if (!this.destroyed) {
        this.teardownPixiApp();
        this.onError?.(err);
        throw err;
      }
    }
  }

  private async bootRenderer() {
    const { Application, Assets, Container, Graphics } = await import('pixi.js');
    if (this.destroyed) return;

    this.applyViewportProfile();

    for (const canvas of this.mountEl.querySelectorAll('canvas')) {
      canvas.remove();
    }

    this.app = new Application();
    await this.app.init({
      backgroundAlpha: 0,
      background: 0x000000,
      resizeTo: this.mountEl,
      antialias: true,
      resolution: getCappedDevicePixelRatio(),
      autoDensity: true,
      preference: 'webgl',
    });
    if (this.destroyed) {
      this.teardownPixiApp();
      return;
    }

    this.mountEl.appendChild(this.app.canvas);
    this.attachContextHandlers();

    const mountStyle = this.mountEl.style;
    mountStyle.transform = 'translateZ(0)';
    mountStyle.backfaceVisibility = 'hidden';
    const canvasStyle = this.app.canvas.style;
    // Let pointer events reach mountEl / window handlers — Pixi canvas must not steal them.
    canvasStyle.pointerEvents = 'none';
    canvasStyle.touchAction = 'none';
    canvasStyle.background = 'transparent';
    canvasStyle.display = 'block';
    canvasStyle.width = '100%';
    canvasStyle.height = '100%';
    canvasStyle.transform = 'translateZ(0)';
    canvasStyle.backfaceVisibility = 'hidden';

    this.textures = await Promise.all(
      SAFFRON_THREAD_TEXTURES.map((url) => Assets.load<import('pixi.js').Texture>({
        src: url,
        parser: 'texture',
        data: { alphaMode: 'no-premultiply-alpha' },
      })),
    );
    if (this.destroyed) {
      this.teardownPixiApp();
      return;
    }

    for (const texture of this.textures) {
      if (texture.source) {
        texture.source.alphaMode = 'no-premultiply-alpha';
      }
    }

    this.root = new Container();
    this.ContainerClass = Container;
    this.root.eventMode = 'none';
    this.app.stage.eventMode = 'none';
    this.app.stage.addChild(this.root);

    this.glowBeamGfx = new Graphics();
    this.glowBeamGfx.eventMode = 'none';
  }

  private async startSimulation() {
    if (!this.app || !this.root || this.destroyed) return;

    const { Sprite } = await import('pixi.js');
    if (this.destroyed) return;

    await this.rebuildField(Sprite, {
      staged: this.isCompactProfile,
    });
    if (this.destroyed) return;

    // Intro arc runs only on first simulation start, not on context recovery.
    if (this.introEnabled && !this.hasRunIntroOnce) {
      this.scatterParticlesForIntro();
      this.introPhase = 'assemble';
      this.introElapsedMs = 0;
      this.hasRunIntroOnce = true;
    } else {
      this.introPhase = 'interactive';
      this.scheduleGlowSweep(SWEEP_INTERVAL_MS);
    }

    this.lastResizeWidth = this.width;
    this.lastResizeHeight = this.height;
    this.markReady();

    this.idleFrames = 0;
    this.simulationActive = true;
    this.app.ticker.add(this.tick);
    this.app.ticker.start();

    if (this.interactive) {
      this.attachInteractionListeners();
    }

    window.addEventListener('resize', this.onResize);
  }

  private attachContextHandlers() {
    if (!this.app?.canvas) return;

    this.onWebGLContextLost = (event: Event) => {
      event.preventDefault();
      if (this.contextLost || this.destroyed || this.recovering) return;
      this.contextLost = true;
      this.app?.ticker.remove(this.tick);
      this.app?.ticker.stop();
      void this.recoverContext();
    };

    this.onWebGLContextRestored = (event: Event) => {
      event.preventDefault();
      if (this.destroyed || this.recovering) return;
      void this.recoverContext();
    };

    this.app.canvas.addEventListener('webglcontextlost', this.onWebGLContextLost);
    this.app.canvas.addEventListener('webglcontextrestored', this.onWebGLContextRestored);
  }

  private detachContextHandlers() {
    if (!this.app?.canvas) return;

    if (this.onWebGLContextLost) {
      this.app.canvas.removeEventListener('webglcontextlost', this.onWebGLContextLost);
    }
    if (this.onWebGLContextRestored) {
      this.app.canvas.removeEventListener('webglcontextrestored', this.onWebGLContextRestored);
    }

    this.onWebGLContextLost = null;
    this.onWebGLContextRestored = null;
  }

  private async recoverContext() {
    if (this.destroyed || this.recovering) return;

    this.recovering = true;
    this.debouncedOnResize.cancel();
    this.detachInteractionListeners();
    window.removeEventListener('resize', this.onResize);

    try {
      this.teardownPixiApp();
      this.contextLost = false;
      this.engineReady = false;

      if (this.destroyed) return;

      await this.bootRenderer();
      if (this.destroyed) return;

      await this.startSimulation();
    } catch (err) {
      if (!this.destroyed) {
        this.onError?.(err);
      }
    } finally {
      this.recovering = false;
    }
  }

  private ensureTickerRunning() {
    if (!this.app || this.destroyed) return;
    this.idleFrames = 0;
    this.simulationActive = true;
    if (!this.app.ticker.started) {
      this.app.ticker.start();
    }
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this.clearGlowSweepTimer();
    this.debouncedOnResize.cancel();
    window.removeEventListener('resize', this.onResize);
    this.detachInteractionListeners();

    this.teardownPixiApp();
  }

  /** Release Pixi/WebGL resources without throwing when the GPU context is already gone. */
  private teardownPixiApp() {
    if (!this.app) return;

    try {
      this.app.ticker.remove(this.tick);
      this.app.ticker.stop();
    } catch {
      // Context may already be lost.
    }

    if (this.app.canvas) {
      this.detachContextHandlers();
    }

    this.resetParticleState();

    try {
      if (this.contextLost) {
        this.app.canvas.remove();
      } else {
        this.app.destroy(true, { children: true });
      }
    } catch {
      this.app.canvas?.remove();
    }

    this.app = null;
    this.root = null;
    this.backgroundLayer = null;
    this.textLayer = null;
    this.backgroundBuckets = [];
    this.textBuckets = [];
    this.glowBeamGfx = null;
  }

  private resetParticleState() {
    if (!this.contextLost) {
      for (const p of this.particles) {
        try {
          p.sprite.destroy();
        } catch {
          // GPU context may already be invalid.
        }
      }
    }

    this.particles = [];
    this.gridHead = new Int32Array(0);
    this.gridNext = new Int32Array(0);
    this.visitedStamp = new Uint32Array(0);
    this.gridCols = 0;
    this.gridRows = 0;
    this.sweepActive = false;
    this.glowBeamGfx?.clear();
    this.backgroundBuckets = [];
    this.textBuckets = [];
    this.backgroundLayer = null;
    this.textLayer = null;
    this.root?.removeChildren();
  }

  private clearParticles() {
    this.resetParticleState();
  }

  /** Texture-batched layers — one WebGL batch per texture per layer (Pixi v8 batching). */
  private initRenderLayers() {
    if (!this.root || !this.ContainerClass) return;

    const Container = this.ContainerClass;
    this.backgroundLayer = new Container();
    this.textLayer = new Container();
    this.backgroundLayer.eventMode = 'none';
    this.textLayer.eventMode = 'none';
    this.backgroundBuckets = this.textures.map(() => new Container());
    this.textBuckets = this.textures.map(() => new Container());

    for (const bucket of this.backgroundBuckets) {
      bucket.eventMode = 'none';
      bucket.interactiveChildren = false;
      this.backgroundLayer.addChild(bucket);
    }
    for (const bucket of this.textBuckets) {
      bucket.eventMode = 'none';
      bucket.interactiveChildren = false;
      this.textLayer.addChild(bucket);
    }

    this.root.addChild(this.backgroundLayer, this.textLayer);
    // Glow beam sits above the thread layers — additive blend brightens thread pixels only.
    if (this.glowBeamGfx) {
      this.glowBeamGfx.blendMode = 'add';
      this.root.addChild(this.glowBeamGfx);
    }
  }

  private attachInteractionListeners() {
    if (!this.interactive || this.interactionListenersAttached) return;

    // Window-level pointer listeners — reliable with custom cursor + Pixi canvas overlay.
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('scroll', this.invalidateRect, { passive: true, capture: true });

    this.mountEl.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.mountEl.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.mountEl.addEventListener('touchend', this.onTouchEnd);
    this.mountEl.addEventListener('touchcancel', this.onTouchEnd);
    this.interactionListenersAttached = true;
  }

  private detachInteractionListeners() {
    if (!this.interactionListenersAttached) return;

    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('scroll', this.invalidateRect, true);

    this.mountEl.removeEventListener('touchstart', this.onTouchStart);
    this.mountEl.removeEventListener('touchmove', this.onTouchMove);
    this.mountEl.removeEventListener('touchend', this.onTouchEnd);
    this.mountEl.removeEventListener('touchcancel', this.onTouchEnd);
    this.interactionListenersAttached = false;
  }

  private isPointInMount(clientX: number, clientY: number): boolean {
    if (!this.cachedRect) {
      this.cachedRect = this.mountEl.getBoundingClientRect();
    }
    const r = this.cachedRect;
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }

  private clientToLocal(clientX: number, clientY: number) {
    const rect = this.mountEl.getBoundingClientRect();
    this.localX = clientX - rect.left;
    this.localY = clientY - rect.top;
  }

  /** Apply mobile/desktop particle budgets, touch radii, and text-map settings. */
  private applyViewportProfile() {
    // Prefer section dimensions so profile matches actual canvas size (e.g. 70vh mobile).
    const width = this.mountEl.clientWidth || window.innerWidth;
    const height = this.mountEl.clientHeight || window.innerHeight;
    const profile = getViewportProfile(width, height);

    this.minParticles = profile.minParticles;
    this.maxParticles = profile.maxParticles;
    this.particleDensity = profile.particleDensity;
    this.brushRadius = profile.brushRadius;
    this.pushStrength = profile.pushStrength;
    this.shockwaveRadius = profile.shockwaveRadius;
    this.shockwaveStrength = profile.shockwaveStrength;
    this.targetThreadSizePx = profile.targetThreadSizePx;
    this.textTargetThreadSizePx = profile.textTargetThreadSizePx;
    this.textMapOptions = profile.textMapOptions;
    this.isCompactProfile = profile.isCompact;
    this.backgroundParticleCount = profile.backgroundParticleCount;
    this.maxTextParticles = profile.maxTextParticles;
    this.textParticleBudgetRatio = profile.textParticleBudgetRatio;
    this.enableBlendFeather = profile.enableBlendFeather;
  }

  private markReady() {
    if (this.engineReady) return;
    this.engineReady = true;
    this.onReady?.();
  }

  private activateLowPerformanceTier() {
    if (this.performanceTier === 'low') return;
    this.performanceTier = 'low';
    storePerformanceTier('low');
    this.velocityEpsilon = DEFAULTS.velocityEpsilon * LOW_TIER_VELOCITY_EPSILON_MULTIPLIER;
  }

  private sampleFps(deltaMS: number) {
    this.fpsSampleFrames += 1;
    this.fpsDeltaAccumulator += deltaMS;

    if (this.fpsSampleFrames < FPS_SAMPLE_FRAMES) return;

    const avgDeltaMs = this.fpsDeltaAccumulator / FPS_SAMPLE_FRAMES;
    const fps = 1000 / avgDeltaMs;
    const sampleWindowMs = avgDeltaMs * FPS_SAMPLE_FRAMES;

    this.fpsSampleFrames = 0;
    this.fpsDeltaAccumulator = 0;

    if (this.isInteracting && fps < FPS_LOW_THRESHOLD) {
      this.lowFpsDurationMs += sampleWindowMs;
      if (this.lowFpsDurationMs >= FPS_LOW_DURATION_MS) {
        this.activateLowPerformanceTier();
      }
      return;
    }

    this.lowFpsDurationMs = 0;
  }

  private particleCountForArea(area: number) {
    const raw = Math.floor(area * this.particleDensity);
    return Math.min(this.maxParticles, Math.max(this.minParticles, raw));
  }

  private async rebuildFieldFromApp() {
    const { Sprite } = await import('pixi.js');
    await this.rebuildField(Sprite);
  }

  private threadScale(
    texture: import('pixi.js').Texture,
    depth: number,
    layer: ParticleLayer = 'background',
  ) {
    const maxDim = Math.max(texture.width, texture.height);
    const sizeJitter = layer === 'text'
      ? 0.88 + Math.random() * 0.22
      : 0.82 + Math.random() * 0.36;
    const depthBoost = 0.75 + depth * 0.45;
    const targetSize = layer === 'text' ? this.textTargetThreadSizePx : this.targetThreadSizePx;
    return (targetSize / maxDim) * sizeJitter * depthBoost;
  }

  private spawnParticleAt(
    Sprite: typeof import('pixi.js').Sprite,
    x: number,
    y: number,
    rotation: number,
    layer: ParticleLayer,
    opts: { depth?: number; alpha?: number } = {},
  ) {
    const buckets = layer === 'text' ? this.textBuckets : this.backgroundBuckets;
    if (!buckets.length) return;

    const textureIndex = Math.floor(Math.random() * this.textures.length);
    const texture = this.textures[textureIndex]!;
    const depth = opts.depth ?? Math.random();
    const scale = this.threadScale(texture, depth, layer);

    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.x = x;
    sprite.y = y;
    sprite.rotation = rotation;
    sprite.scale.set(scale);
    sprite.alpha = opts.alpha ?? (
      layer === 'text' && this.isCompactProfile
        ? 0.9 + depth * 0.1
        : 0.82 + depth * 0.18
    );
    sprite.roundPixels = false;
    sprite.eventMode = 'none';

    buckets[textureIndex]!.addChild(sprite);

    const baseAlpha = sprite.alpha;
    const particle: Particle = {
      sprite,
      textureIndex,
      homeX: x,
      homeY: y,
      x,
      y,
      vx: 0,
      vy: 0,
      va: 0,
      depth,
      baseAlpha,
    };

    this.particles.push(particle);
  }

  private spawnBackgroundField(Sprite: typeof import('pixi.js').Sprite, count: number) {
    const points = evenBackgroundPoints(count, this.width, this.height);
    for (const point of points) {
      this.spawnParticleAt(
        Sprite,
        point.x,
        point.y,
        Math.random() * Math.PI * 2,
        'background',
      );
    }
  }

  private spawnTextParticles(
    Sprite: typeof import('pixi.js').Sprite,
    points: TextSpawnPoint[],
    depthMin = 0.62,
    depthMax = 1,
  ) {
    for (const point of points) {
      const depth = point.depth ?? (depthMin + Math.random() * (depthMax - depthMin));
      const x = Math.min(this.width, Math.max(0, point.x));
      const y = Math.min(this.height, Math.max(0, point.y));
      this.spawnParticleAt(
        Sprite,
        x,
        y,
        point.rotation,
        'text',
        { depth, alpha: point.alpha },
      );
    }
  }

  private async spawnCompactTextLayer(Sprite: typeof import('pixi.js').Sprite) {
    const textCandidates = await buildTextSpawnPoints(
      this.width,
      this.height,
      this.textMapOptions,
    );

    const textCap = this.maxTextParticles ?? textCandidates.length;
    const textPoints = textCandidates.length <= textCap
      ? textCandidates
      : fitTextPointsToBudget(textCandidates, textCap);

    this.spawnTextParticles(Sprite, textPoints);

    if (this.enableBlendFeather && textPoints.length > 0) {
      const blendCount = Math.floor(textPoints.length * 0.38);
      const blendPoints = buildTextBlendPoints(textPoints, blendCount);
      this.spawnTextParticles(Sprite, blendPoints, 0.45, 0.68);
    }
  }

  private async rebuildField(
    Sprite: typeof import('pixi.js').Sprite,
    options: { staged?: boolean } = {},
  ) {
    if (!this.app || !this.root) return;

    // Use section dimensions (matches Pixi resizeTo: mountEl) for correct particle positioning.
    this.width = this.mountEl.clientWidth || window.innerWidth;
    this.height = this.mountEl.clientHeight || window.innerHeight;
    if (this.width > 0 && this.height > 0) {
      this.app.renderer?.resize?.(this.width, this.height);
    }
    this.clearParticles();
    this.initRenderLayers();

    const textCandidates = await buildTextSpawnPoints(
      this.width,
      this.height,
      this.textMapOptions,
    );

    const backgroundCount = this.particleCountForArea(this.width * this.height);
    this.spawnBackgroundField(Sprite, backgroundCount);

    if (this.isCompactProfile) {
      if (options.staged) {
        await yieldToNextFrame();
      }
      await this.spawnCompactTextLayer(Sprite);
      this.initSpatialGrid();
      this.rebuildSpatialGrid();
      return;
    }

    const textBudget = Math.floor(backgroundCount * this.textParticleBudgetRatio);
    const textPoints = fitTextPointsToBudget(textCandidates, textBudget);
    this.spawnTextParticles(Sprite, textPoints);
    this.initSpatialGrid();
    this.rebuildSpatialGrid();
  }

  /** Allocate typed-array spatial hash buffers sized to the current particle count. */
  private initSpatialGrid() {
    const margin = BOUNDS_MARGIN_PX;
    this.gridCols = Math.ceil((this.width + margin * 2) / this.gridCell) + 1;
    this.gridRows = Math.ceil((this.height + margin * 2) / this.gridCell) + 1;
    const cellCount = this.gridCols * this.gridRows;
    const count = this.particles.length;

    this.gridHead = new Int32Array(cellCount);
    this.gridHead.fill(-1);
    this.gridNext = new Int32Array(count);
    this.visitedStamp = new Uint32Array(count);
  }

  /** Per-frame O(N) grid reindex — no allocations, linked-list insert per particle. */
  private rebuildSpatialGrid() {
    if (this.gridHead.length === 0) return;

    this.gridHead.fill(-1);
    const cols = this.gridCols;
    const cell = this.gridCell;
    const head = this.gridHead;
    const next = this.gridNext;
    const particles = this.particles;
    const offsetX = -BOUNDS_MARGIN_PX;
    const offsetY = -BOUNDS_MARGIN_PX;

    for (let i = 0, len = particles.length; i < len; i++) {
      const p = particles[i];
      const cx = ((p.x - offsetX) / cell) | 0;
      const cy = ((p.y - offsetY) / cell) | 0;
      if (cx < 0 || cy < 0 || cx >= this.gridCols || cy >= this.gridRows) continue;
      const cellIdx = cx + cy * cols;
      next[i] = head[cellIdx];
      head[cellIdx] = i;
    }
  }

  /** Fill pre-allocated nearCellIndices for all grid cells overlapping a radial query. */
  private fillNearCells(px: number, py: number, radius: number) {
    const cell = this.gridCell;
    const offsetX = -BOUNDS_MARGIN_PX;
    const offsetY = -BOUNDS_MARGIN_PX;
    const minCx = Math.floor((px - radius - offsetX) / cell);
    const maxCx = Math.floor((px + radius - offsetX) / cell);
    const minCy = Math.floor((py - radius - offsetY) / cell);
    const maxCy = Math.floor((py + radius - offsetY) / cell);
    const cols = this.gridCols;
    const out = this.nearCellIndices;
    let count = 0;

    for (let cy = minCy; cy <= maxCy; cy++) {
      if (cy < 0 || cy >= this.gridRows) continue;
      const rowBase = cy * cols;
      for (let cx = minCx; cx <= maxCx; cx++) {
        if (cx < 0 || cx >= cols) continue;
        out[count++] = rowBase + cx;
      }
    }

    this.nearCellCount = count;
  }

  /** All input physics runs in the animation tick — events only write the cache. */
  private processInput() {
    if (!this.interactive) return;

    if (this.pendingShockwave) {
      this.ensureTickerRunning();
      this.clientToLocal(this.pendingShockwaveClientX, this.pendingShockwaveClientY);
      this.shockwaveAt(this.localX, this.localY);
      this.pendingShockwave = false;
    }

    if (!this.hasPointerInput) return;

    const shouldStroke = this.touchSessionActive
      ? this.touchIsDragging
      : true;

    if (!shouldStroke) return;

    this.clientToLocal(this.inputClientX, this.inputClientY);
    this.strokeTo(this.localX, this.localY);
  }

  /** Per-frame velocity integration with friction — threads glide to a natural stop. */
  private integratePhysics(deltaMS: number): boolean {
    // Normalise physics to 60 Hz so feel is identical on 60 / 90 / 120 / 144 Hz displays.
    // Clamped to 2.5× so a tab-return spike doesn't teleport particles.
    const dt = Math.min(deltaMS / 16.667, 2.5);
    // Pre-compute per-tick friction as friction^dt — two Math.pow calls per tick, not per particle.
    const friction = Math.pow(this.linearFriction, dt);
    const spinFriction = Math.pow(this.spinFriction, dt);
    const velEps = this.velocityEpsilon;
    const spinEps = DEFAULTS.spinEpsilon;

    const isAssembling = this.introPhase === 'assemble';
    // Lerp factor for ASSEMBLE — dt-normalised so behaviour is identical at all refresh rates.
    const lerpFactor = isAssembling ? INTRO_LERP_STRENGTH * dt : 0;

    // During assemble, lerp handles position directly — no velocity integration needed.
    // Bounds clamping applies only during interactive physics.
    const boundsMargin = BOUNDS_MARGIN_PX;
    const minX = -boundsMargin;
    const minY = -boundsMargin;
    const maxX = this.width + boundsMargin;
    const maxY = this.height + boundsMargin;

    let anyMoving = false;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      if (isAssembling) {
        // Direct lerp — smooth ease-out, no overshoot.
        p.x += (p.homeX - p.x) * lerpFactor;
        p.y += (p.homeY - p.y) * lerpFactor;
        // Let threads spin gently as they arrive; dampen toward zero.
        p.sprite.rotation += p.va * dt;
        p.va *= Math.pow(0.92, dt);
        p.vx = 0;
        p.vy = 0;
        p.sprite.x = p.x;
        p.sprite.y = p.y;
        anyMoving = true;
        continue;
      }

      if (
        Math.abs(p.vx) < velEps
        && Math.abs(p.vy) < velEps
        && Math.abs(p.va) < spinEps
      ) {
        continue;
      }

      anyMoving = true;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.sprite.rotation += p.va * dt;

      p.vx *= friction;
      p.vy *= friction;
      p.va *= spinFriction;

      if (Math.abs(p.vx) < velEps) p.vx = 0;
      if (Math.abs(p.vy) < velEps) p.vy = 0;
      if (Math.abs(p.va) < spinEps) p.va = 0;

      if (p.x < minX) {
        p.x = minX;
        p.vx = 0;
      } else if (p.x > maxX) {
        p.x = maxX;
        p.vx = 0;
      }

      if (p.y < minY) {
        p.y = minY;
        p.vy = 0;
      } else if (p.y > maxY) {
        p.y = maxY;
        p.vy = 0;
      }

      p.sprite.x = p.x;
      p.sprite.y = p.y;
    }

    return anyMoving;
  }

  /** Interpolate along fast strokes so the cleared trail stays continuous. */
  private strokeTo(x: number, y: number) {
    if (this.strokeLastX < -9000) {
      this.sweepAt(x, y);
    } else {
      const dx = x - this.strokeLastX;
      const dy = y - this.strokeLastY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const step = this.brushRadius * 0.3;
      const steps = Math.max(1, Math.ceil(dist / step));
      const invSteps = 1 / steps;
      let t = invSteps;
      const startX = this.strokeLastX;
      const startY = this.strokeLastY;
      for (let i = 1; i <= steps; i++, t += invSteps) {
        this.sweepAt(startX + dx * t, startY + dy * t);
      }
    }

    this.strokeLastX = x;
    this.strokeLastY = y;
  }

  /** Gentle persistent sweep force while hovering or dragging. */
  private sweepAt(px: number, py: number) {
    this.applyRadialImpulse(px, py, {
      radius: this.brushRadius,
      strength: this.pushStrength,
      torqueScale: 0.55,
    });
  }

  /** Instant outward shockwave on click — wider radius, stronger impulse. */
  private shockwaveAt(px: number, py: number) {
    this.applyRadialImpulse(px, py, {
      radius: this.shockwaveRadius,
      strength: this.shockwaveStrength,
      torqueScale: this.isCompactProfile ? 0.65 : 1.35,
    });
  }

  private applyRadialImpulse(
    px: number,
    py: number,
    opts: { radius: number; strength: number; torqueScale: number },
  ) {
    const { radius, strength, torqueScale } = opts;
    const r2 = radius * radius;
    const stamp = ++this.impulseStamp;
    const visited = this.visitedStamp;
    const head = this.gridHead;
    const next = this.gridNext;
    const particles = this.particles;
    const torque = this.torqueStrength;

    this.fillNearCells(px, py, radius);

    for (let c = 0; c < this.nearCellCount; c++) {
      const cellIdx = this.nearCellIndices[c];
      let idx = head[cellIdx];

      while (idx >= 0) {
        if (visited[idx] !== stamp) {
          visited[idx] = stamp;

          const p = particles[idx];
          const dx = p.x - px;
          const dy = p.y - py;
          const dist2 = dx * dx + dy * dy;

          if (dist2 < r2 && dist2 >= 0.25) {
            const dist = Math.sqrt(dist2);
            const falloff = easeOutFalloff(dist, radius);
            const depthFactor = 0.5 + p.depth * 0.5;
            const impulse = strength * falloff * depthFactor;
            const invDist = 1 / dist;
            const nx = dx * invDist;
            const ny = dy * invDist;

            p.vx += nx * impulse;
            p.vy += ny * impulse;

            // Alternating by index — same visual result as random, zero RNG overhead.
            const spinSign = (idx & 1) ? 1 : -1;
            p.va += spinSign * torque * falloff * depthFactor * torqueScale;
          }
        }

        idx = next[idx];
      }
    }
  }

  // ─── Intro sequence ──────────────────────────────────────────────────────────

  /**
   * Place all particles at radially scattered positions outside the canvas bounds.
   * Each particle's home position determines its incoming direction, so the
   * ASSEMBLE phase looks like threads converging from all edges.
   */
  private scatterParticlesForIntro() {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const pos = computeScatterPosition(
        p.homeX,
        p.homeY,
        this.width,
        this.height,
        Math.random,
      );
      p.x = pos.x;
      p.y = pos.y;
      p.vx = 0;
      p.vy = 0;
      // Alternate spin direction by index for visual variety without RNG per particle.
      p.va = (i & 1 ? 1 : -1) * INTRO_INITIAL_SPIN * (0.5 + Math.random() * 0.5);
      p.sprite.x = p.x;
      p.sprite.y = p.y;
    }
  }

  // ─── Glow sweep ──────────────────────────────────────────────────────────────

  private clearGlowSweepTimer() {
    if (this.sweepTimer !== null) {
      clearTimeout(this.sweepTimer);
      this.sweepTimer = null;
    }
  }

  /**
   * Schedule a glow sweep after `delayMs`. Always reschedules itself at
   * SWEEP_INTERVAL_MS so the beam repeats indefinitely.
   */
  private scheduleGlowSweep(delayMs: number) {
    this.clearGlowSweepTimer();
    this.sweepTimer = setTimeout(() => {
      this.sweepTimer = null;
      if (this.introPhase === 'interactive' && !this.destroyed && !this.sweepActive) {
        this.sweepActive = true;
        this.sweepElapsedMs = 0;
        this.ensureTickerRunning();
      }
      if (!this.destroyed) {
        this.scheduleGlowSweep(SWEEP_INTERVAL_MS);
      }
    }, delayMs);
  }

  /**
   * Per-tick glow update. Moves a diagonal additive beam from left to right.
   * Threads in the beam path are brightened via their own colour — additive
   * blending adds light to bright pixels (threads) and barely touches dark ones
   * (background), so the glow feels intrinsic to the threads themselves.
   */
  private tickGlowSweep(deltaMS: number) {
    this.sweepElapsedMs += deltaMS;

    const t = Math.min(this.sweepElapsedMs / SWEEP_DURATION_MS, 1);
    const beamHW = this.width * SWEEP_BEAM_FRACTION;
    // Total travel accounts for canvas width + diagonal offset so beam fully exits.
    const sweepTotalRange = this.width + this.height * SWEEP_SKEW + 2 * beamHW;
    const sweepX = -beamHW + sweepTotalRange * t;

    // ── Per-particle alpha lift (secondary — supports the Graphics glow) ──────
    const particles = this.particles;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const beamCenterAtY = sweepX + p.y * SWEEP_SKEW;
      const dist = Math.abs(p.x - beamCenterAtY);
      const raw = Math.max(0, 1 - dist / beamHW);
      const illumination = raw * raw * (3 - 2 * raw); // smoothstep
      p.sprite.alpha = illumination > 0.001
        ? p.baseAlpha + (1.0 - p.baseAlpha) * illumination * 0.7
        : p.baseAlpha;
    }

    // ── Additive Graphics beam (primary — makes threads visibly glow) ─────────
    if (this.glowBeamGfx) {
      this.glowBeamGfx.clear();
      if (t < 1) {
        const h = this.height;
        const sk = SWEEP_SKEW;
        // Three concentric parallelograms: outer feather → inner core.
        // Additive alpha values sum at the centre, creating a natural hotspot.
        const layers: Array<{ hw: number; alpha: number }> = [
          { hw: beamHW * 1.8, alpha: 0.09 },
          { hw: beamHW * 1.0, alpha: 0.14 },
          { hw: beamHW * 0.4, alpha: 0.18 },
        ];
        for (const layer of layers) {
          const lx = sweepX;
          this.glowBeamGfx.poly([
            lx - layer.hw,            0,
            lx + layer.hw,            0,
            lx + layer.hw + h * sk,   h,
            lx - layer.hw + h * sk,   h,
          ]);
          this.glowBeamGfx.fill({ color: 0xFFD060, alpha: layer.alpha });
        }
      }
    }

    if (t >= 1) {
      // Restore all particles and clear the beam graphic.
      for (let i = 0; i < particles.length; i++) {
        particles[i].sprite.alpha = particles[i].baseAlpha;
      }
      this.glowBeamGfx?.clear();
      this.sweepActive = false;
    }
  }

  /** Snap every particle exactly to its home position and zero all velocity. */
  private snapParticlesToHome() {
    for (const p of this.particles) {
      p.x = p.homeX;
      p.y = p.homeY;
      p.vx = 0;
      p.vy = 0;
      p.va = 0;
      p.sprite.x = p.x;
      p.sprite.y = p.y;
    }
  }

  /**
   * User-initiated skip: snap formation, enter interactive mode, fire both
   * onRevealComplete and onFirstTouch so copy appears and hint is pre-dismissed.
   */
  private skipIntroToInteractive() {
    if (this.introPhase === 'interactive') return;
    this.snapParticlesToHome();
    this.introPhase = 'interactive';
    this.introElapsedMs = 0;
    this.rebuildSpatialGrid();
    this.onRevealComplete?.();
    this.onFirstTouch?.();
    this.scheduleGlowSweep(SWEEP_FIRST_DELAY_MS);
  }

  /**
   * Called each tick while introPhase !== 'interactive'.
   * Advances the ASSEMBLE → HOLD → INTERACTIVE state machine.
   */
  private tickIntro(deltaMS: number) {
    this.introElapsedMs += deltaMS;

    if (this.introPhase === 'assemble') {
      const assembleDuration = this.isCompactProfile
        ? INTRO_ASSEMBLE_DURATION_COMPACT_MS
        : INTRO_ASSEMBLE_DURATION_MS;

      if (this.introElapsedMs >= assembleDuration) {
        // Hard-snap remaining stragglers so the wordmark reads cleanly.
        this.snapParticlesToHome();
        this.introPhase = 'hold';
        this.introElapsedMs = 0;
        this.rebuildSpatialGrid();
      }
    } else if (this.introPhase === 'hold') {
      if (this.introElapsedMs >= INTRO_HOLD_DURATION_MS) {
        this.introPhase = 'interactive';
        this.introElapsedMs = 0;
        this.onRevealComplete?.();
        this.scheduleGlowSweep(SWEEP_FIRST_DELAY_MS);
      }
    }
  }
}
