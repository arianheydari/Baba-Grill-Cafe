export interface TextSpawnPoint {
  x: number;
  y: number;
  rotation: number;
  /** Optional overrides for blend-feather particles. */
  alpha?: number;
  depth?: number;
}

export interface TextMapOptions {
  text?: string;
  fontFamily?: string;
  /** Fraction of the shorter viewport edge used as font size (capped). */
  fontSizeRatio?: number;
  /** Pixel stride when scanning the text mask — lower = denser threads. */
  sampleStep?: number;
  alphaThreshold?: number;
  isMobile?: boolean;
  isPortrait?: boolean;
  /** Canvas font weight — lighter weights yield finer letterforms on mobile. */
  fontWeight?: number;
}

const DEFAULT_TEXT_OPTIONS = {
  text: 'Baba',
  fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
  fontSizeRatio: 0.42,
  sampleStep: 3,
  alphaThreshold: 96,
  fontWeight: 600,
} as const;

const NARROW_VIEWPORT_WIDTH = 400;

interface TextMapCacheEntry {
  key: string;
  points: TextSpawnPoint[];
}

let textMapCache: TextMapCacheEntry | null = null;

function textMapCacheKey(
  width: number,
  height: number,
  options: TextMapOptions,
): string {
  const {
    text = DEFAULT_TEXT_OPTIONS.text,
    fontFamily = DEFAULT_TEXT_OPTIONS.fontFamily,
    fontSizeRatio = DEFAULT_TEXT_OPTIONS.fontSizeRatio,
    sampleStep = DEFAULT_TEXT_OPTIONS.sampleStep,
    alphaThreshold = DEFAULT_TEXT_OPTIONS.alphaThreshold,
    isMobile = false,
    isPortrait = false,
    fontWeight = DEFAULT_TEXT_OPTIONS.fontWeight,
  } = options;

  return [
    width,
    height,
    text,
    fontFamily,
    fontSizeRatio,
    sampleStep,
    alphaThreshold,
    isMobile,
    isPortrait,
    fontWeight,
  ].join('|');
}

/** Drop cached text-map points (e.g. after font load). */
export function clearTextSpawnCache(): void {
  textMapCache = null;
}

function fontCss(
  fontWeight: number,
  fontSize: number,
  fontFamily: string,
  italic = true,
): string {
  const style = italic ? 'italic ' : '';
  return `${style}${fontWeight} ${fontSize}px ${fontFamily}`;
}

function alphaAt(data: Uint8ClampedArray, width: number, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= width) return 0;
  const i = (y * width + x) * 4 + 3;
  return data[i] ?? 0;
}

/** Tangent to the text stroke — perpendicular to the alpha gradient. */
function rotationFromTextField(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
): number {
  const gx = alphaAt(data, width, x + 1, y) - alphaAt(data, width, x - 1, y);
  const gy = alphaAt(data, width, x, y + 1) - alphaAt(data, width, x, y - 1);

  if (Math.abs(gx) < 2 && Math.abs(gy) < 2) {
    return Math.random() * Math.PI * 2;
  }

  const tangent = Math.atan2(-gx, gy);
  return tangent + (Math.random() - 0.5) * 0.4;
}

function subsamplePoints<T>(points: T[], count: number): T[] {
  if (points.length <= count) return points;

  const result: T[] = [];
  const step = points.length / count;
  for (let i = 0; i < count; i++) {
    result.push(points[Math.floor(i * step)]!);
  }
  return result;
}

/** Scale "Baba" to fit inside the viewport — tighter margins on mobile portrait. */
function computeResponsiveFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  height: number,
  fontFamily: string,
  fontSizeRatio: number,
  fontWeight: number,
  isMobile: boolean,
): number {
  const maxCap = isMobile ? 168 : 320;
  let fontSize = Math.round(Math.min(Math.min(width, height) * fontSizeRatio, maxCap));
  const maxTextWidth = width * (isMobile ? 0.86 : 0.92);

  ctx.font = fontCss(fontWeight, fontSize, fontFamily);
  while (fontSize > 28 && ctx.measureText(text).width > maxTextWidth) {
    fontSize -= 2;
    ctx.font = fontCss(fontWeight, fontSize, fontFamily);
  }

  return fontSize;
}

/**
 * Renders text on an offscreen canvas and returns spawn coordinates on filled pixels.
 */
export async function buildTextSpawnPoints(
  width: number,
  height: number,
  options: TextMapOptions = {},
): Promise<TextSpawnPoint[]> {
  if (width <= 0 || height <= 0) return [];

  const cacheKey = textMapCacheKey(width, height, options);
  if (textMapCache?.key === cacheKey) {
    return textMapCache.points;
  }

  const {
    text,
    fontFamily,
    fontSizeRatio,
    sampleStep,
    alphaThreshold,
    isMobile = false,
    fontWeight,
  } = { ...DEFAULT_TEXT_OPTIONS, ...options };

  const resolvedWeight = fontWeight ?? DEFAULT_TEXT_OPTIONS.fontWeight;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  /** Downscaled mask on compact viewports — fewer pixels to scan, coords scaled back up. */
  const maskScale = isMobile ? 0.5 : 1;
  const maskWidth = Math.max(1, Math.round(width * maskScale));
  const maskHeight = Math.max(1, Math.round(height * maskScale));
  const effectiveSampleStep = width < NARROW_VIEWPORT_WIDTH && !isMobile
    ? Math.max(sampleStep, 2)
    : sampleStep;
  const coordScale = width / maskWidth;

  const canvas = document.createElement('canvas');
  canvas.width = maskWidth;
  canvas.height = maskHeight;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const fontSize = computeResponsiveFontSize(
    ctx,
    text,
    maskWidth,
    maskHeight,
    fontFamily,
    fontSizeRatio,
    resolvedWeight,
    isMobile,
  );

  ctx.clearRect(0, 0, maskWidth, maskHeight);
  ctx.fillStyle = '#ffffff';
  ctx.font = fontCss(resolvedWeight, fontSize, fontFamily);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, maskWidth / 2, maskHeight / 2);

  const { data } = ctx.getImageData(0, 0, maskWidth, maskHeight);
  const points: TextSpawnPoint[] = [];

  for (let y = 0; y < maskHeight; y += effectiveSampleStep) {
    for (let x = 0; x < maskWidth; x += effectiveSampleStep) {
      if (alphaAt(data, maskWidth, x, y) < alphaThreshold) continue;

      const worldX = (x + (Math.random() - 0.5) * effectiveSampleStep * 0.65) * coordScale;
      const worldY = (y + (Math.random() - 0.5) * effectiveSampleStep * 0.65) * coordScale;

      points.push({
        x: worldX,
        y: worldY,
        rotation: rotationFromTextField(data, maskWidth, maskHeight, x, y),
      });
    }
  }

  textMapCache = { key: cacheKey, points };
  return points;
}

export interface TextBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  cx: number;
  cy: number;
  width: number;
  height: number;
}

/** Bounding box of text spawn points, expanded by padding for halo placement. */
export function getTextBounds(
  points: TextSpawnPoint[],
  viewportWidth: number,
  viewportHeight: number,
  paddingRatio: number,
): TextBounds {
  if (points.length === 0) {
    const cx = viewportWidth / 2;
    const cy = viewportHeight / 2;
    const padX = viewportWidth * 0.22;
    const padY = viewportHeight * 0.12;
    return {
      minX: cx - padX,
      minY: cy - padY,
      maxX: cx + padX,
      maxY: cy + padY,
      cx,
      cy,
      width: padX * 2,
      height: padY * 2,
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const point of points) {
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }

  const width = maxX - minX;
  const height = maxY - minY;
  const padX = width * paddingRatio;
  const padY = height * paddingRatio;

  minX = Math.max(0, minX - padX);
  minY = Math.max(0, minY - padY);
  maxX = Math.min(viewportWidth, maxX + padX);
  maxY = Math.min(viewportHeight, maxY + padY);

  return {
    minX,
    minY,
    maxX,
    maxY,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/** Bias placement toward the halo center for a plush pile around the wordmark. */
export function randomPointInTextHalo(bounds: TextBounds): { x: number; y: number } {
  const bias = 0.42;
  const edgeX = bounds.minX + Math.random() * bounds.width;
  const edgeY = bounds.minY + Math.random() * bounds.height;

  return {
    x: edgeX * (1 - bias) + bounds.cx * bias + (Math.random() - 0.5) * 6,
    y: edgeY * (1 - bias) + bounds.cy * bias + (Math.random() - 0.5) * 6,
  };
}

/** Evenly reduce a point list to fit a particle budget. */
export function fitTextPointsToBudget(
  points: TextSpawnPoint[],
  maxCount: number,
): TextSpawnPoint[] {
  if (maxCount <= 0 || points.length === 0) return [];
  return subsamplePoints(points, Math.min(maxCount, points.length));
}

/** Stratified grid with jitter — fills the canvas evenly with no bare patches. */
export function evenBackgroundPoints(
  count: number,
  width: number,
  height: number,
): Array<{ x: number; y: number }> {
  if (count <= 0 || width <= 0 || height <= 0) return [];

  const aspect = width / height;
  const cols = Math.max(1, Math.round(Math.sqrt(count * aspect)));
  const rows = Math.max(1, Math.ceil(count / cols));
  const cellW = width / cols;
  const cellH = height / rows;
  const points: Array<{ x: number; y: number }> = [];

  for (let row = 0; row < rows && points.length < count; row++) {
    for (let col = 0; col < cols && points.length < count; col++) {
      points.push({
        x: col * cellW + Math.random() * cellW,
        y: row * cellH + Math.random() * cellH,
      });
    }
  }

  return points;
}

/** Soft feather particles radiating from text strokes for a natural edge blend. */
export function buildTextBlendPoints(
  textPoints: TextSpawnPoint[],
  count: number,
  maxRadius = 14,
): TextSpawnPoint[] {
  if (textPoints.length === 0 || count <= 0) return [];

  const blend: TextSpawnPoint[] = [];
  for (let i = 0; i < count; i++) {
    const source = textPoints[Math.floor(Math.random() * textPoints.length)]!;
    const angle = Math.random() * Math.PI * 2;
    const dist = 3 + Math.random() * maxRadius;
    const falloff = 1 - dist / maxRadius;

    blend.push({
      x: source.x + Math.cos(angle) * dist,
      y: source.y + Math.sin(angle) * dist,
      rotation: source.rotation + (Math.random() - 0.5) * 0.8,
      alpha: 0.72 + falloff * 0.18,
      depth: 0.48 + falloff * 0.18,
    });
  }

  return blend;
}
