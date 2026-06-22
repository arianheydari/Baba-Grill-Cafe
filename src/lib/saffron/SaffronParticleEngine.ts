import { SAFFRON_THREAD_TEXTURES } from './threadTextures';

export interface SaffronEngineOptions {
  brushRadius?: number;
  pushStrength?: number;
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
  depth: number;
  gridKey: string;
}

const DEFAULTS = {
  brushRadius: 60,
  pushStrength: 22,
  particleDensity: 0.000017,
  minParticles: 6000,
  maxParticles: 12000,
  gridCell: 64,
  /** Target longest edge of each thread on screen (px). */
  targetThreadSizePx: 11,
} as const;

function cellKey(x: number, y: number, cell: number) {
  return `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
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
  private particleDensity: number;
  private minParticles: number;
  private maxParticles: number;
  private gridCell: number;
  private targetThreadSizePx: number;
  private interactive: boolean;
  private lastPointerX = -9999;
  private lastPointerY = -9999;
  private reducedMotion = false;
  private mountEl: HTMLElement;
  private onPointerMove: (e: PointerEvent) => void;
  private onPointerDown: (e: PointerEvent) => void;
  private onPointerUp: () => void;
  private onResize: () => void;

  constructor(mountEl: HTMLElement, options: SaffronEngineOptions = {}) {
    this.mountEl = mountEl;
    this.brushRadius = options.brushRadius ?? DEFAULTS.brushRadius;
    this.pushStrength = options.pushStrength ?? DEFAULTS.pushStrength;
    this.particleDensity = options.particleDensity ?? DEFAULTS.particleDensity;
    this.minParticles = options.minParticles ?? DEFAULTS.minParticles;
    this.maxParticles = options.maxParticles ?? DEFAULTS.maxParticles;
    this.gridCell = DEFAULTS.gridCell;
    this.targetThreadSizePx = DEFAULTS.targetThreadSizePx;
    this.interactive = options.interactive ?? true;

    this.onPointerMove = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      const rect = this.mountEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.strokeTo(x, y);
    };

    this.onPointerDown = (e) => {
      if (!this.interactive || this.reducedMotion) return;
      this.mountEl.setPointerCapture(e.pointerId);
      const rect = this.mountEl.getBoundingClientRect();
      this.lastPointerX = e.clientX - rect.left;
      this.lastPointerY = e.clientY - rect.top;
      this.displaceAt(this.lastPointerX, this.lastPointerY);
    };

    this.onPointerUp = () => {
      this.lastPointerX = -9999;
      this.lastPointerY = -9999;
    };

    this.onResize = () => {
      void this.rebuildFieldFromApp();
    };
  }

  async init() {
    const { Application, Assets, Container, Sprite } = await import('pixi.js');

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.app = new Application();
    await this.app.init({
      backgroundAlpha: 0,
      background: 0x000000,
      resizeTo: this.mountEl,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio, 2),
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

    if (this.interactive && !this.reducedMotion) {
      this.mountEl.addEventListener('pointermove', this.onPointerMove);
      this.mountEl.addEventListener('pointerdown', this.onPointerDown);
      this.mountEl.addEventListener('pointerup', this.onPointerUp);
      this.mountEl.addEventListener('pointercancel', this.onPointerUp);
      this.mountEl.addEventListener('pointerleave', this.onPointerUp);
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

  private async rebuildField(Sprite: typeof import('pixi.js').Sprite) {
    if (!this.app || !this.root) return;

    this.width = this.mountEl.clientWidth;
    this.height = this.mountEl.clientHeight;
    this.clearParticles();

    const count = this.particleCountForArea(this.width * this.height);

    for (let i = 0; i < count; i++) {
      const texture = this.textures[Math.floor(Math.random() * this.textures.length)];
      const depth = Math.random();
      const scale = this.threadScale(texture, depth);
      const homeX = Math.random() * this.width;
      const homeY = Math.random() * this.height;
      const rotation = Math.random() * Math.PI * 2;

      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      sprite.x = homeX;
      sprite.y = homeY;
      sprite.rotation = rotation;
      sprite.scale.set(scale);
      sprite.alpha = 0.82 + depth * 0.18;
      sprite.roundPixels = false;
      sprite.zIndex = Math.floor(depth * 1000);

      this.root.addChild(sprite);

      const particle: Particle = {
        sprite,
        homeX,
        homeY,
        x: homeX,
        y: homeY,
        depth,
        gridKey: cellKey(homeX, homeY, this.gridCell),
      };

      const idx = this.particles.length;
      this.particles.push(particle);
      this.addToGrid(idx, particle.gridKey);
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

  /** Interpolate along fast strokes so the cleared trail stays continuous. */
  private strokeTo(x: number, y: number) {
    if (this.lastPointerX < -9000) {
      this.displaceAt(x, y);
    } else {
      const dx = x - this.lastPointerX;
      const dy = y - this.lastPointerY;
      const dist = Math.hypot(dx, dy);
      const step = this.brushRadius * 0.3;
      const steps = Math.max(1, Math.ceil(dist / step));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        this.displaceAt(this.lastPointerX + dx * t, this.lastPointerY + dy * t);
      }
    }

    this.lastPointerX = x;
    this.lastPointerY = y;
  }

  private displaceAt(px: number, py: number) {
    const r = this.brushRadius;
    const r2 = r * r;
    const keys = this.cellsNear(px, py, r);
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
        const t = 1 - dist / r;
        const falloff = t * t * (3 - 2 * t);
        const depthFactor = 0.5 + p.depth * 0.5;
        const push = this.pushStrength * falloff * depthFactor;

        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
        p.sprite.x = p.x;
        p.sprite.y = p.y;

        this.updateParticleGrid(idx, p);
      }
    }
  }
}
