'use client';

// <SaffronThreads className="opacity-80" />
// Place inside a relative/fixed positioned parent,
// behind your page content

import { useEffect, useRef, useCallback } from 'react';

const MOBILE_BREAKPOINT = 768;
const DESKTOP_COUNTS = { back: 63, mid: 72, front: 45 } as const;
const MOBILE_COUNTS = { back: 32, mid: 36, front: 22 } as const;

const MAX_PHYSICS_DELTA = 0.05;
const IDLE_DAMPING = 0.978;
const REPULSION_DAMPING = 0.86;
const REPULSION_RADIUS = 160;
const CLICK_RADIUS = 220;
const BASE_REPULSION_FORCE = 9.5;
const CLICK_FORCE = 22;
const BOUNCE_FACTOR = -0.25;
const SPEED_ANGLE_THRESHOLD = 1.2;
const BASE_LENGTH_MIN = 28;
const BASE_LENGTH_MAX = 52;

const BACK_CANVAS_FILTER = 'blur(2.5px) brightness(0.55)';
const MID_CANVAS_FILTER = 'blur(0.8px) brightness(0.9)';

const BACK_STROKE = '#9B6B15';
const MID_STROKE = '#D4881A';

enum Layer {
  Back = 0,
  Mid = 1,
  Front = 2,
}

interface SaffronThreadsProps {
  className?: string;
  threadCount?: number;
}

interface LayerStyle {
  driftMultiplier: number;
  repulsionMultiplier: number;
  scaleMin: number;
  scaleMax: number;
  stigmaRx: number;
  stigmaRy: number;
  stigmaFill: string;
  glowShadowBlur: number;
  glowShadowColor: string;
  gradientStigma: string;
  gradientStyle: string;
  lineWidthMin: number;
  lineWidthMax: number;
}

interface Thread {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  length: number;
  scale: number;
  opacity: number;
  floatSpeed: number;
  phase: number;
  curlDirection: number;
  curlAmount: number;
  lineWidth: number;
  layer: Layer;

  endX: number;
  endY: number;
  cpX: number;
  cpY: number;

  cachedGradient: CanvasGradient | null;
  lastGradientAngle: number;
  lastGradientX: number;
  lastGradientY: number;
}

interface Pointer {
  x: number;
  y: number;
  active: boolean;
}

interface ThreadBuckets {
  back: Thread[];
  mid: Thread[];
  front: Thread[];
}

const LAYER_STYLES: Record<Layer, LayerStyle> = {
  [Layer.Back]: {
    driftMultiplier: 0.35,
    repulsionMultiplier: 0.4,
    scaleMin: 0.45,
    scaleMax: 0.6,
    stigmaRx: 1.2,
    stigmaRy: 0.6,
    stigmaFill: '#8B3A1A',
    glowShadowBlur: 0,
    glowShadowColor: 'transparent',
    gradientStigma: '#6B2A2A',
    gradientStyle: '#C4A020',
    lineWidthMin: 0.7,
    lineWidthMax: 1.1,
  },
  [Layer.Mid]: {
    driftMultiplier: 1.0,
    repulsionMultiplier: 1.0,
    scaleMin: 0.85,
    scaleMax: 1.1,
    stigmaRx: 1.8,
    stigmaRy: 0.9,
    stigmaFill: '#C41E3A',
    glowShadowBlur: 0,
    glowShadowColor: 'transparent',
    gradientStigma: '#C41E3A',
    gradientStyle: '#F5C518',
    lineWidthMin: 1.2,
    lineWidthMax: 1.8,
  },
  [Layer.Front]: {
    driftMultiplier: 1.6,
    repulsionMultiplier: 1.55,
    scaleMin: 1.15,
    scaleMax: 1.45,
    stigmaRx: 2.5,
    stigmaRy: 1.2,
    stigmaFill: '#FF1A3A',
    glowShadowBlur: 6,
    glowShadowColor: 'rgba(255, 200, 0, 0.55)',
    gradientStigma: '#FF1A3A',
    gradientStyle: '#FFE566',
    lineWidthMin: 1.8,
    lineWidthMax: 2.5,
  },
};

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function resolveCounts(explicit?: number, mobile = false): {
  back: number;
  mid: number;
  front: number;
} {
  if (explicit !== undefined) {
    return {
      back: Math.round(explicit * 0.35),
      mid: Math.round(explicit * 0.4),
      front: Math.round(explicit * 0.25),
    };
  }
  return mobile ? { ...MOBILE_COUNTS } : { ...DESKTOP_COUNTS };
}

function createThread(width: number, height: number, layer: Layer): Thread {
  const style = LAYER_STYLES[layer];
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    vx: 0,
    vy: 0,
    angle: Math.random() * Math.PI * 2,
    length: rand(BASE_LENGTH_MIN, BASE_LENGTH_MAX),
    scale: rand(style.scaleMin, style.scaleMax),
    opacity:
      layer === Layer.Back
        ? rand(0.18, 0.3)
        : layer === Layer.Mid
          ? rand(0.5, 0.72)
          : rand(0.8, 1.0),
    floatSpeed: rand(0.3, 0.8),
    phase: Math.random() * Math.PI * 2,
    curlDirection: Math.random() > 0.5 ? 1 : -1,
    curlAmount: rand(0.2, 0.35),
    lineWidth: rand(style.lineWidthMin, style.lineWidthMax),
    layer,

    endX: 0,
    endY: 0,
    cpX: 0,
    cpY: 0,

    cachedGradient: null,
    lastGradientAngle: Number.NaN,
    lastGradientX: Number.NaN,
    lastGradientY: Number.NaN,
  };
}

function createThreadBuckets(
  counts: { back: number; mid: number; front: number },
  width: number,
  height: number,
): ThreadBuckets {
  const back = Array.from({ length: counts.back }, () =>
    createThread(width, height, Layer.Back),
  );
  const mid = Array.from({ length: counts.mid }, () =>
    createThread(width, height, Layer.Mid),
  );
  const front = Array.from({ length: counts.front }, () =>
    createThread(width, height, Layer.Front),
  );
  return { back, mid, front };
}

function pointerFromClient(
  clientX: number,
  clientY: number,
  container: HTMLElement | null,
): Pointer {
  if (!container) return { x: clientX, y: clientY, active: true };
  const rect = container.getBoundingClientRect();
  const inBounds =
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom;
  if (!inBounds) return { x: -9999, y: -9999, active: false };
  return { x: clientX - rect.left, y: clientY - rect.top, active: true };
}

function applyBoundaryBounce(thread: Thread, width: number, height: number): void {
  if (thread.x < 0) {
    thread.x = 0;
    thread.vx *= BOUNCE_FACTOR;
  } else if (thread.x > width) {
    thread.x = width;
    thread.vx *= BOUNCE_FACTOR;
  }

  if (thread.y < 0) {
    thread.y = 0;
    thread.vy *= BOUNCE_FACTOR;
  } else if (thread.y > height) {
    thread.y = height;
    thread.vy *= BOUNCE_FACTOR;
  }
}

function updateThread(
  thread: Thread,
  time: number,
  pointer: Pointer,
  width: number,
  height: number,
): void {
  const style = LAYER_STYLES[thread.layer];
  let repulsionApplied = false;

  const drift = style.driftMultiplier;
  thread.vx += Math.sin(time * thread.floatSpeed + thread.phase) * 0.018 * drift;
  thread.vy +=
    Math.cos(time * thread.floatSpeed * 0.7 + thread.phase) * 0.018 * drift;

  if (pointer.active) {
    const dx = thread.x - pointer.x;
    const dy = thread.y - pointer.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < REPULSION_RADIUS && dist > 0.001) {
      repulsionApplied = true;
      const normalizedDist = dist / REPULSION_RADIUS;
      const force =
        Math.pow(1 - normalizedDist, 2.5) *
        BASE_REPULSION_FORCE *
        style.repulsionMultiplier;
      thread.vx += (dx / dist) * force;
      thread.vy += (dy / dist) * force;
    }
  }

  thread.x += thread.vx;
  thread.y += thread.vy;
  applyBoundaryBounce(thread, width, height);

  const damping = repulsionApplied ? REPULSION_DAMPING : IDLE_DAMPING;
  thread.vx *= damping;
  thread.vy *= damping;

  const speed = Math.hypot(thread.vx, thread.vy);
  if (speed > SPEED_ANGLE_THRESHOLD) {
    thread.angle = Math.atan2(thread.vy, thread.vx) + Math.PI / 2;
  }

  const len = thread.length * thread.scale;
  const cos = Math.cos(thread.angle);
  const sin = Math.sin(thread.angle);
  thread.endX = thread.x + cos * len;
  thread.endY = thread.y + sin * len;
  const midX = (thread.x + thread.endX) * 0.5;
  const midY = (thread.y + thread.endY) * 0.5;
  const curl = thread.curlAmount * len * thread.curlDirection;
  thread.cpX = midX - sin * curl;
  thread.cpY = midY + cos * curl;
}

function applyClickBurst(threads: Thread[], x: number, y: number): void {
  for (const thread of threads) {
    const dx = thread.x - x;
    const dy = thread.y - y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < CLICK_RADIUS && dist > 0.001) {
      const style = LAYER_STYLES[thread.layer];
      const normalizedDist = dist / CLICK_RADIUS;
      const force =
        Math.pow(1 - normalizedDist, 2.5) * CLICK_FORCE * style.repulsionMultiplier;
      thread.vx += (dx / dist) * force;
      thread.vy += (dy / dist) * force;
    }
  }
}

function drawStigma(ctx: CanvasRenderingContext2D, thread: Thread): void {
  const style = LAYER_STYLES[thread.layer];
  const cos = Math.cos(thread.angle);
  const sin = Math.sin(thread.angle);
  const tangentX = -sin;
  const tangentY = cos;

  ctx.globalAlpha = thread.opacity;
  ctx.fillStyle = style.stigmaFill;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(
    thread.x,
    thread.y,
    style.stigmaRx,
    style.stigmaRy,
    Math.atan2(tangentY, tangentX),
    0,
    Math.PI * 2,
  );
  ctx.fill();
}

function rebuildFrontGradient(
  ctx: CanvasRenderingContext2D,
  thread: Thread,
): CanvasGradient {
  const style = LAYER_STYLES[Layer.Front];
  const grd = ctx.createLinearGradient(thread.x, thread.y, thread.endX, thread.endY);
  grd.addColorStop(0, style.gradientStigma);
  grd.addColorStop(0.35, '#D4600A');
  grd.addColorStop(1, style.gradientStyle);
  return grd;
}

function drawBackOrMidLayer(
  ctx: CanvasRenderingContext2D,
  threads: Thread[],
  stroke: string,
): void {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = stroke;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const t of threads) {
    ctx.globalAlpha = t.opacity;
    ctx.lineWidth = t.lineWidth;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.quadraticCurveTo(t.cpX, t.cpY, t.endX, t.endY);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFrontLayer(ctx: CanvasRenderingContext2D, threads: Thread[]): void {
  const style = LAYER_STYLES[Layer.Front];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowBlur = style.glowShadowBlur;
  ctx.shadowColor = style.glowShadowColor;

  for (const t of threads) {
    ctx.globalAlpha = t.opacity;
    ctx.lineWidth = t.lineWidth;

    const angleDelta = Math.abs(t.angle - t.lastGradientAngle);
    const moved =
      Math.abs(t.x - t.lastGradientX) + Math.abs(t.y - t.lastGradientY) > 10;

    if (!t.cachedGradient || angleDelta > 0.05 || moved) {
      t.cachedGradient = rebuildFrontGradient(ctx, t);
      t.lastGradientAngle = t.angle;
      t.lastGradientX = t.x;
      t.lastGradientY = t.y;
    }

    ctx.strokeStyle = t.cachedGradient;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.quadraticCurveTo(t.cpX, t.cpY, t.endX, t.endY);
    ctx.stroke();
  }

  ctx.restore();
}

export default function SaffronThreads({ className = '', threadCount }: SaffronThreadsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const midRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  const bucketsRef = useRef<ThreadBuckets>({ back: [], mid: [], front: [] });
  const pointerRef = useRef<Pointer>({ x: -9999, y: -9999, active: false });
  const rafRef = useRef<number>(0);
  const dimensionsRef = useRef({ width: 0, height: 0, dpr: 1 });
  const lastTimestampRef = useRef<number>(0);

  const lastBackDrawRef = useRef(0);
  const frameCountRef = useRef(0);
  const pausedRef = useRef(false);

  const initThreads = useCallback(
    (width: number, height: number) => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT;
      const counts = resolveCounts(threadCount, mobile);
      bucketsRef.current = createThreadBuckets(counts, width, height);
    },
    [threadCount],
  );

  const resizeAll = useCallback(() => {
    const container = containerRef.current;
    const back = backRef.current;
    const mid = midRef.current;
    const front = frontRef.current;
    if (!container || !back || !mid || !front) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const first = dimensionsRef.current.width === 0;
    dimensionsRef.current = { width, height, dpr };

    for (const c of [back, mid, front]) {
      c.width = Math.floor(width * dpr);
      c.height = Math.floor(height * dpr);
      c.style.width = `${width}px`;
      c.style.height = `${height}px`;
      const ctx = c.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const total =
      bucketsRef.current.back.length +
      bucketsRef.current.mid.length +
      bucketsRef.current.front.length;
    if (first || total === 0) initThreads(width, height);
  }, [initThreads]);

  const triggerClick = useCallback((clientX: number, clientY: number) => {
    const pointer = pointerFromClient(clientX, clientY, containerRef.current);
    if (!pointer.active) return;
    const buckets = bucketsRef.current;
    applyClickBurst(buckets.back, pointer.x, pointer.y);
    applyClickBurst(buckets.mid, pointer.x, pointer.y);
    applyClickBurst(buckets.front, pointer.x, pointer.y);
  }, []);

  useEffect(() => {
    resizeAll();

    const onPointerMove = (clientX: number, clientY: number) => {
      pointerRef.current = pointerFromClient(clientX, clientY, containerRef.current);
    };

    const onMouseMove = (e: MouseEvent) => onPointerMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) onPointerMove(touch.clientX, touch.clientY);
    };
    const onClick = (e: MouseEvent) => triggerClick(e.clientX, e.clientY);
    const onTouchEnd = (e: TouchEvent) => {
      const touch = e.changedTouches[0];
      if (touch) triggerClick(touch.clientX, touch.clientY);
    };

    const loop = (timestamp: number) => {
      if (pausedRef.current) return;

      const backCtx = backRef.current?.getContext('2d');
      const midCtx = midRef.current?.getContext('2d');
      const frontCtx = frontRef.current?.getContext('2d');
      if (!backCtx || !midCtx || !frontCtx) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const { width, height } = dimensionsRef.current;
      if (width <= 0 || height <= 0) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const lastTime = lastTimestampRef.current;
      const delta = lastTime ? (timestamp - lastTime) / 1000 : 0;
      lastTimestampRef.current = timestamp;

      const skipPhysics = delta > MAX_PHYSICS_DELTA;
      const time = timestamp / 1000;

      const buckets = bucketsRef.current;
      const pointer = pointerRef.current;

      if (!skipPhysics) {
        for (const t of buckets.back) updateThread(t, time, pointer, width, height);
        for (const t of buckets.mid) updateThread(t, time, pointer, width, height);
        for (const t of buckets.front) updateThread(t, time, pointer, width, height);
      }

      const frameCount = (frameCountRef.current = frameCountRef.current + 1);

      if (timestamp - lastBackDrawRef.current > 50) {
        backCtx.clearRect(0, 0, width, height);
        drawBackOrMidLayer(backCtx, buckets.back, BACK_STROKE);
        lastBackDrawRef.current = timestamp;
      }

      if (frameCount % 2 === 0) {
        midCtx.clearRect(0, 0, width, height);
        drawBackOrMidLayer(midCtx, buckets.mid, MID_STROKE);
      }

      frontCtx.clearRect(0, 0, width, height);
      drawFrontLayer(frontCtx, buckets.front);
      for (const t of buckets.back) drawStigma(frontCtx, t);
      for (const t of buckets.mid) drawStigma(frontCtx, t);
      for (const t of buckets.front) drawStigma(frontCtx, t);

      rafRef.current = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      pausedRef.current = document.hidden;
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
      } else {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('click', onClick);
    document.addEventListener('touchend', onTouchEnd);
    document.addEventListener('visibilitychange', onVisibility);

    const ro = new ResizeObserver(() => resizeAll());
    if (containerRef.current) ro.observe(containerRef.current);

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('click', onClick);
      document.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
    };
  }, [resizeAll, triggerClick]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={backRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          filter: BACK_CANVAS_FILTER,
          willChange: 'transform',
        }}
      />
      <canvas
        ref={midRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          filter: MID_CANVAS_FILTER,
          willChange: 'transform',
        }}
      />
      <canvas
        ref={frontRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
