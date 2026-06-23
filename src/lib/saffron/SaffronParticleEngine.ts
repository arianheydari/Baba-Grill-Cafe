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
  gridKey: string;
}

type ParticleLayer = 'background' | 'text';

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
const REDUCED_MOTION_PARTICLE_COUNT = 2000;

function yieldToNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function cellKey(x: number, y: number, cell: number) {
  return `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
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
  private grid = new Map<string, number[]>();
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
  private lastPointerX = -9999;
  private lastPointerY = -9999;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchStartTime = 0;
  private touchIsDragging = false;
  private reducedMotion = false;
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
  private reducedMotionQuery: MediaQueryList | null = null;
  private onReducedMotionMediaChange: ((e: MediaQueryListEvent) => void) | null = null;
  private interactionListenersAttached = false;
  private mountEl: HTMLElement;
  private onPointerMove: (e: PointerEvent) => void;
  private onPointerDown: (e: PointerEvent) => void;
  private onPointerUp: () => void;
  private onTouchStart: (e: TouchEvent) => void;
  private onTouchMove: (e: TouchEvent) => void;
  private onTouchEnd: () => void;
  private onResize: () => void;
  private debouncedOnResize: (() => void) & { cancel: () => void };
  private tick: () => void;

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
    this.performanceTier = getStoredPerformanceTier();
    if (this.performanceTier === 'low') {
      this.velocityEpsilon = DEFAULTS.velocityEpsilon * LOW_TIER_VELOCITY_EPSILON_MULTIPLIER;
    }

    this.onPointerMove = (e) => {
      if (!this.interactive || this.reducedMotion || e.pointerType === 'touch') return;
      const { x, y } = this.clientToLocal(e.clientX, e.clientY);
      this.strokeTo(x, y);
    };

    this.onPointerDown = (e) => {
      if (!this.interactive || this.reducedMotion || e.pointerType === 'touch') return;
      this.isInteracting = true;
      this.mountEl.setPointerCapture(e.pointerId);
      const { x, y } = this.clientToLocal(e.clientX, e.clientY);
      this.lastPointerX = x;
      this.lastPointerY = y;
      this.shockwaveAt(x, y);
    };

    this.onPointerUp = () => {
      this.isInteracting = false;
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    };

    this.onTouchStart = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      e.preventDefault();
      this.onFirstTouch?.();
      this.isInteracting = true;
      const touch = e.touches[0];
      if (!touch) return;
      const { x, y } = this.clientToLocal(touch.clientX, touch.clientY);
      this.touchStartX = x;
      this.touchStartY = y;
      this.touchStartTime = Date.now();
      this.touchIsDragging = false;
      this.lastPointerX = x;
      this.lastPointerY = y;
    };

    this.onTouchMove = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const { x, y } = this.clientToLocal(touch.clientX, touch.clientY);

      if (!this.touchIsDragging) {
        const slop = Math.hypot(x - this.touchStartX, y - this.touchStartY);
        if (slop > TAP_SLOP_PX) {
          this.touchIsDragging = true;
        }
      }

      if (this.touchIsDragging) {
        this.strokeTo(x, y);
      }
    };

    this.onTouchEnd = () => {
      if (
        !this.touchIsDragging
        && Date.now() - this.touchStartTime < TAP_MAX_MS
      ) {
        this.shockwaveAt(this.touchStartX, this.touchStartY);
      }

      this.touchIsDragging = false;
      this.isInteracting = false;
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    };

    this.debouncedOnResize = debounce(() => {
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

    this.tick = () => {
      if (this.app) {
        this.sampleFps(this.app.ticker.deltaMS);
      }
      this.integratePhysics();
    };
  }

  async init() {
    try {
      const { Application, Assets, Container, Sprite } = await import('pixi.js');

      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.applyViewportProfile();

      this.app = new Application();
      await this.app.init({
        backgroundAlpha: 0,
        background: 0x000000,
        resizeTo: this.mountEl,
        antialias: !this.isCompactProfile,
        resolution: getCappedDevicePixelRatio(),
        autoDensity: true,
        preference: 'webgl',
      });

      this.mountEl.appendChild(this.app.canvas);
      this.app.canvas.style.touchAction = 'none';
      this.app.canvas.style.background = 'transparent';
      this.app.canvas.style.display = 'block';

      this.textures = await Promise.all(
        SAFFRON_THREAD_TEXTURES.map((url) => Assets.load<import('pixi.js').Texture>({
          src: url,
          parser: 'texture',
          data: { alphaMode: 'no-premultiply-alpha' },
        })),
      );

      for (const texture of this.textures) {
        if (texture.source) {
          texture.source.alphaMode = 'no-premultiply-alpha';
        }
      }

      this.root = new Container();
      this.ContainerClass = Container;
      this.app.stage.addChild(this.root);

      await this.rebuildField(Sprite, {
        staged: this.isCompactProfile && !this.reducedMotion,
      });
      this.lastResizeWidth = this.width;
      this.lastResizeHeight = this.height;
      this.markReady();

      this.app.ticker.add(this.tick);

      if (this.interactive && !this.reducedMotion) {
        this.attachInteractionListeners();
      }

      this.setupReducedMotionListener();
      window.addEventListener('resize', this.onResize);
    } catch (err) {
      this.onError?.(err);
      throw err;
    }
  }

  destroy() {
    this.debouncedOnResize.cancel();
    if (this.reducedMotionQuery && this.onReducedMotionMediaChange) {
      this.reducedMotionQuery.removeEventListener('change', this.onReducedMotionMediaChange);
    }
    window.removeEventListener('resize', this.onResize);
    this.detachInteractionListeners();

    this.app?.ticker.remove(this.tick);
    this.clearParticles();
    this.app?.destroy(true, { children: true });
    this.app = null;
  }

  private clearParticles() {
    for (const p of this.particles) {
      p.sprite.destroy();
    }
    this.particles = [];
    this.grid.clear();
    this.backgroundBuckets = [];
    this.textBuckets = [];
    this.backgroundLayer = null;
    this.textLayer = null;
    this.root?.removeChildren();
  }

  /** Texture-batched layers — one WebGL batch per texture per layer (Pixi v8 batching). */
  private initRenderLayers() {
    if (!this.root || !this.ContainerClass) return;

    const Container = this.ContainerClass;
    this.backgroundLayer = new Container();
    this.textLayer = new Container();
    this.backgroundBuckets = this.textures.map(() => new Container());
    this.textBuckets = this.textures.map(() => new Container());

    for (const bucket of this.backgroundBuckets) {
      this.backgroundLayer.addChild(bucket);
    }
    for (const bucket of this.textBuckets) {
      this.textLayer.addChild(bucket);
    }

    this.root.addChild(this.backgroundLayer, this.textLayer);
  }

  private attachInteractionListeners() {
    if (!this.interactive || this.reducedMotion || this.interactionListenersAttached) return;

    this.mountEl.addEventListener('pointermove', this.onPointerMove);
    this.mountEl.addEventListener('pointerdown', this.onPointerDown);
    this.mountEl.addEventListener('pointerup', this.onPointerUp);
    this.mountEl.addEventListener('pointercancel', this.onPointerUp);
    this.mountEl.addEventListener('pointerleave', this.onPointerUp);

    this.mountEl.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.mountEl.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.mountEl.addEventListener('touchend', this.onTouchEnd);
    this.mountEl.addEventListener('touchcancel', this.onTouchEnd);
    this.interactionListenersAttached = true;
  }

  private detachInteractionListeners() {
    if (!this.interactionListenersAttached) return;

    this.mountEl.removeEventListener('pointermove', this.onPointerMove);
    this.mountEl.removeEventListener('pointerdown', this.onPointerDown);
    this.mountEl.removeEventListener('pointerup', this.onPointerUp);
    this.mountEl.removeEventListener('pointercancel', this.onPointerUp);
    this.mountEl.removeEventListener('pointerleave', this.onPointerUp);
    this.mountEl.removeEventListener('touchstart', this.onTouchStart);
    this.mountEl.removeEventListener('touchmove', this.onTouchMove);
    this.mountEl.removeEventListener('touchend', this.onTouchEnd);
    this.mountEl.removeEventListener('touchcancel', this.onTouchEnd);
    this.interactionListenersAttached = false;
  }

  private setupReducedMotionListener() {
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onReducedMotionMediaChange = (event) => {
      void this.setReducedMotion(event.matches);
    };
    this.reducedMotionQuery.addEventListener('change', this.onReducedMotionMediaChange);
  }

  private async setReducedMotion(enabled: boolean) {
    if (this.reducedMotion === enabled) return;
    this.reducedMotion = enabled;

    if (enabled) {
      this.detachInteractionListeners();
      this.isInteracting = false;
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    } else {
      this.applyViewportProfile();
    }

    const { Sprite } = await import('pixi.js');
    await this.rebuildField(Sprite, {
      staged: !enabled && this.isCompactProfile,
    });

    if (!enabled && this.interactive) {
      this.attachInteractionListeners();
    }
  }

  private clientToLocal(clientX: number, clientY: number) {
    const rect = this.mountEl.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  /** Apply mobile/desktop particle budgets, touch radii, and text-map settings. */
  private applyViewportProfile() {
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
    this.enableBlendFeather = profile.enableBlendFeather && this.performanceTier !== 'low';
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
    this.enableBlendFeather = false;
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

    buckets[textureIndex]!.addChild(sprite);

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
      gridKey: cellKey(x, y, this.gridCell),
    };

    const idx = this.particles.length;
    this.particles.push(particle);
    this.addToGrid(idx, particle.gridKey);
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

    this.width = this.mountEl.clientWidth;
    this.height = this.mountEl.clientHeight;
    this.clearParticles();
    this.initRenderLayers();

    if (this.reducedMotion) {
      this.spawnBackgroundField(Sprite, REDUCED_MOTION_PARTICLE_COUNT);
      return;
    }

    if (this.isCompactProfile && this.backgroundParticleCount) {
      this.spawnBackgroundField(Sprite, this.backgroundParticleCount);

      if (options.staged) {
        await yieldToNextFrame();
      }

      await this.spawnCompactTextLayer(Sprite);
      return;
    }

    const textCandidates = await buildTextSpawnPoints(
      this.width,
      this.height,
      this.textMapOptions,
    );

    const totalCount = this.particleCountForArea(this.width * this.height);
    const textBudget = Math.floor(totalCount * this.textParticleBudgetRatio);
    const textPoints = fitTextPointsToBudget(textCandidates, textBudget);
    const backgroundCount = Math.max(0, totalCount - textPoints.length);

    this.spawnBackgroundField(Sprite, backgroundCount);
    this.spawnTextParticles(Sprite, textPoints);
  }

  private addToGrid(index: number, key: string) {
    const bucket = this.grid.get(key);
    if (bucket) bucket.push(index);
    else this.grid.set(key, [index]);
  }

  private removeFromGrid(index: number, key: string) {
    const bucket = this.grid.get(key);
    if (!bucket) return;
    const at = bucket.indexOf(index);
    if (at >= 0) bucket.splice(at, 1);
    if (bucket.length === 0) this.grid.delete(key);
  }

  private updateParticleGrid(index: number, particle: Particle) {
    const nextKey = cellKey(particle.x, particle.y, this.gridCell);
    if (nextKey === particle.gridKey) return;
    this.removeFromGrid(index, particle.gridKey);
    particle.gridKey = nextKey;
    this.addToGrid(index, nextKey);
  }

  private cellsNear(x: number, y: number, radius: number): string[] {
    const minCx = Math.floor((x - radius) / this.gridCell);
    const maxCx = Math.floor((x + radius) / this.gridCell);
    const minCy = Math.floor((y - radius) / this.gridCell);
    const maxCy = Math.floor((y + radius) / this.gridCell);
    const keys: string[] = [];

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        keys.push(`${cx},${cy}`);
      }
    }

    return keys;
  }

  /** Per-frame velocity integration with friction — threads glide to a natural stop. */
  private integratePhysics() {
    if (this.reducedMotion) return;

    const friction = this.linearFriction;
    const spinFriction = this.spinFriction;
    const velEps = this.velocityEpsilon;
    const spinEps = DEFAULTS.spinEpsilon;
    const minX = -BOUNDS_MARGIN_PX;
    const minY = -BOUNDS_MARGIN_PX;
    const maxX = this.width + BOUNDS_MARGIN_PX;
    const maxY = this.height + BOUNDS_MARGIN_PX;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      if (
        Math.abs(p.vx) < velEps
        && Math.abs(p.vy) < velEps
        && Math.abs(p.va) < spinEps
      ) {
        continue;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.sprite.rotation += p.va;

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

      this.updateParticleGrid(i, p);
    }
  }

  /** Interpolate along fast strokes so the cleared trail stays continuous. */
  private strokeTo(x: number, y: number) {
    if (this.lastPointerX < -9000) {
      this.sweepAt(x, y);
    } else {
      const dx = x - this.lastPointerX;
      const dy = y - this.lastPointerY;
      const dist = Math.hypot(dx, dy);
      const step = this.brushRadius * 0.3;
      const steps = Math.max(1, Math.ceil(dist / step));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        this.sweepAt(this.lastPointerX + dx * t, this.lastPointerY + dy * t);
      }
    }

    this.lastPointerX = x;
    this.lastPointerY = y;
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
    const keys = this.cellsNear(px, py, radius);
    const seen = new Set<number>();

    for (const key of keys) {
      const bucket = this.grid.get(key);
      if (!bucket) continue;

      for (const idx of bucket) {
        if (seen.has(idx)) continue;
        seen.add(idx);

        const p = this.particles[idx];
        const dx = p.x - px;
        const dy = p.y - py;
        const dist2 = dx * dx + dy * dy;
        if (dist2 >= r2 || dist2 < 0.25) continue;

        const dist = Math.sqrt(dist2);
        const falloff = easeOutFalloff(dist, radius);
        const depthFactor = 0.5 + p.depth * 0.5;
        const impulse = strength * falloff * depthFactor;
        const nx = dx / dist;
        const ny = dy / dist;

        p.vx += nx * impulse;
        p.vy += ny * impulse;

        const spinSign = Math.random() > 0.5 ? 1 : -1;
        p.va += spinSign * this.torqueStrength * falloff * depthFactor * torqueScale;

        this.updateParticleGrid(idx, p);
      }
    }
  }
}
