import {
  buildTextSpawnPoints,
  fitTextPointsToBudget,
  getTextBounds,
  randomPointInTextHalo,
  type TextMapOptions,
} from './buildTextSpawnPoints';
import { SAFFRON_THREAD_TEXTURES } from './threadTextures';
import { getCappedDevicePixelRatio, getViewportProfile } from './viewportProfile';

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
}

interface Particle {
  sprite: import('pixi.js').Sprite;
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
  private interactive: boolean;
  private textMapOptions: TextMapOptions = {};
  private isMobileProfile = false;
  private textParticleBudgetRatio: number = DEFAULTS.textParticleBudgetRatio;
  private textHaloBackgroundRatio = 0;
  private textHaloPaddingRatio = 0;
  private lastPointerX = -9999;
  private lastPointerY = -9999;
  private reducedMotion = false;
  private mountEl: HTMLElement;
  private onPointerMove: (e: PointerEvent) => void;
  private onPointerDown: (e: PointerEvent) => void;
  private onPointerUp: () => void;
  private onTouchStart: (e: TouchEvent) => void;
  private onTouchMove: (e: TouchEvent) => void;
  private onTouchEnd: () => void;
  private onResize: () => void;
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
    this.interactive = options.interactive ?? true;

    this.onPointerMove = (e) => {
      if (!this.interactive || this.reducedMotion || e.pointerType === 'touch') return;
      const { x, y } = this.clientToLocal(e.clientX, e.clientY);
      this.strokeTo(x, y);
    };

    this.onPointerDown = (e) => {
      if (!this.interactive || this.reducedMotion || e.pointerType === 'touch') return;
      this.mountEl.setPointerCapture(e.pointerId);
      const { x, y } = this.clientToLocal(e.clientX, e.clientY);
      this.lastPointerX = x;
      this.lastPointerY = y;
      this.shockwaveAt(x, y);
    };

    this.onPointerUp = () => {
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    };

    this.onTouchStart = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const { x, y } = this.clientToLocal(touch.clientX, touch.clientY);
      this.lastPointerX = x;
      this.lastPointerY = y;
      this.shockwaveAt(x, y);
    };

    this.onTouchMove = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const { x, y } = this.clientToLocal(touch.clientX, touch.clientY);
      this.strokeTo(x, y);
    };

    this.onTouchEnd = () => {
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    };

    this.onResize = () => {
      this.applyViewportProfile();
      void this.rebuildFieldFromApp();
    };

    this.tick = () => {
      this.integratePhysics();
    };
  }

  async init() {
    const { Application, Assets, Container, Sprite } = await import('pixi.js');

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.applyViewportProfile();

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
    this.root.sortableChildren = true;
    this.app.stage.addChild(this.root);

    await this.rebuildField(Sprite);

    this.app.ticker.add(this.tick);

    if (this.interactive && !this.reducedMotion) {
      this.mountEl.addEventListener('pointermove', this.onPointerMove);
      this.mountEl.addEventListener('pointerdown', this.onPointerDown);
      this.mountEl.addEventListener('pointerup', this.onPointerUp);
      this.mountEl.addEventListener('pointercancel', this.onPointerUp);
      this.mountEl.addEventListener('pointerleave', this.onPointerUp);

      this.mountEl.addEventListener('touchstart', this.onTouchStart, { passive: false });
      this.mountEl.addEventListener('touchmove', this.onTouchMove, { passive: false });
      this.mountEl.addEventListener('touchend', this.onTouchEnd);
      this.mountEl.addEventListener('touchcancel', this.onTouchEnd);
    }

    window.addEventListener('resize', this.onResize);
  }

  destroy() {
    window.removeEventListener('resize', this.onResize);
    this.mountEl.removeEventListener('pointermove', this.onPointerMove);
    this.mountEl.removeEventListener('pointerdown', this.onPointerDown);
    this.mountEl.removeEventListener('pointerup', this.onPointerUp);
    this.mountEl.removeEventListener('pointercancel', this.onPointerUp);
    this.mountEl.removeEventListener('pointerleave', this.onPointerUp);
    this.mountEl.removeEventListener('touchstart', this.onTouchStart);
    this.mountEl.removeEventListener('touchmove', this.onTouchMove);
    this.mountEl.removeEventListener('touchend', this.onTouchEnd);
    this.mountEl.removeEventListener('touchcancel', this.onTouchEnd);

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
    this.root?.removeChildren();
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
    this.shockwaveRadius = profile.shockwaveRadius;
    this.targetThreadSizePx = profile.targetThreadSizePx;
    this.textMapOptions = profile.textMapOptions;
    this.isMobileProfile = profile.isMobile;
    this.textParticleBudgetRatio = profile.textParticleBudgetRatio;
    this.textHaloBackgroundRatio = profile.textHaloBackgroundRatio;
    this.textHaloPaddingRatio = profile.textHaloPaddingRatio;
  }

  private particleCountForArea(area: number) {
    const raw = Math.floor(area * this.particleDensity);
    return Math.min(this.maxParticles, Math.max(this.minParticles, raw));
  }

  private async rebuildFieldFromApp() {
    const { Sprite } = await import('pixi.js');
    await this.rebuildField(Sprite);
  }

  private threadScale(texture: import('pixi.js').Texture, depth: number) {
    const maxDim = Math.max(texture.width, texture.height);
    const sizeJitter = 0.82 + Math.random() * 0.36;
    const depthBoost = 0.75 + depth * 0.45;
    return (this.targetThreadSizePx / maxDim) * sizeJitter * depthBoost;
  }

  private spawnParticleAt(
    Sprite: typeof import('pixi.js').Sprite,
    x: number,
    y: number,
    rotation: number,
    depthOverride?: number,
  ) {
    if (!this.root) return;

    const texture = this.textures[Math.floor(Math.random() * this.textures.length)];
    const depth = depthOverride ?? Math.random();
    const scale = this.threadScale(texture, depth);

    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.x = x;
    sprite.y = y;
    sprite.rotation = rotation;
    sprite.scale.set(scale);
    sprite.alpha = 0.82 + depth * 0.18;
    sprite.roundPixels = false;
    sprite.zIndex = Math.floor(depth * 1000);

    this.root.addChild(sprite);

    const particle: Particle = {
      sprite,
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

  private async rebuildField(Sprite: typeof import('pixi.js').Sprite) {
    if (!this.app || !this.root) return;

    this.width = this.mountEl.clientWidth;
    this.height = this.mountEl.clientHeight;
    this.clearParticles();

    const totalCount = this.particleCountForArea(this.width * this.height);

    const textCandidates = await buildTextSpawnPoints(
      this.width,
      this.height,
      this.textMapOptions,
    );
    const textBudget = Math.floor(totalCount * this.textParticleBudgetRatio);
    const textPoints = fitTextPointsToBudget(textCandidates, textBudget);
    const backgroundCount = Math.max(0, totalCount - textPoints.length);

    for (const point of textPoints) {
      const depth = 0.55 + Math.random() * 0.45;
      this.spawnParticleAt(Sprite, point.x, point.y, point.rotation, depth);
    }

    if (this.isMobileProfile && this.textHaloBackgroundRatio > 0 && textCandidates.length > 0) {
      const bounds = getTextBounds(
        textCandidates,
        this.width,
        this.height,
        this.textHaloPaddingRatio,
      );
      const haloCount = Math.floor(backgroundCount * this.textHaloBackgroundRatio);
      const scatterCount = backgroundCount - haloCount;

      for (let i = 0; i < haloCount; i++) {
        const { x, y } = randomPointInTextHalo(bounds);
        const clampedX = Math.min(this.width, Math.max(0, x));
        const clampedY = Math.min(this.height, Math.max(0, y));
        const rotation = Math.random() * Math.PI * 2;
        this.spawnParticleAt(Sprite, clampedX, clampedY, rotation);
      }

      for (let i = 0; i < scatterCount; i++) {
        const homeX = Math.random() * this.width;
        const homeY = Math.random() * this.height;
        const rotation = Math.random() * Math.PI * 2;
        this.spawnParticleAt(Sprite, homeX, homeY, rotation);
      }
    } else {
      for (let i = 0; i < backgroundCount; i++) {
        const homeX = Math.random() * this.width;
        const homeY = Math.random() * this.height;
        const rotation = Math.random() * Math.PI * 2;
        this.spawnParticleAt(Sprite, homeX, homeY, rotation);
      }
    }

    this.root.sortableChildren = true;
    this.root.sortChildren();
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
    const friction = this.linearFriction;
    const spinFriction = this.spinFriction;
    const velEps = DEFAULTS.velocityEpsilon;
    const spinEps = DEFAULTS.spinEpsilon;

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
      torqueScale: 1.35,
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
