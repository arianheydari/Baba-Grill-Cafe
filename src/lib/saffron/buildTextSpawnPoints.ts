export interface TextSpawnPoint {
  x: number;
  y: number;
  rotation: number;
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
}

const DEFAULT_TEXT_OPTIONS = {
  text: 'Baba',
  fontFamily: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
  fontSizeRatio: 0.42,
  sampleStep: 3,
  alphaThreshold: 96,
} as const;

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
  isMobile: boolean,
): number {
  const maxCap = isMobile ? 168 : 320;
  let fontSize = Math.round(Math.min(Math.min(width, height) * fontSizeRatio, maxCap));
  const maxTextWidth = width * (isMobile ? 0.86 : 0.92);

  ctx.font = `700 italic ${fontSize}px ${fontFamily}`;
  while (fontSize > 28 && ctx.measureText(text).width > maxTextWidth) {
    fontSize -= 2;
    ctx.font = `700 italic ${fontSize}px ${fontFamily}`;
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

  const {
    text,
    fontFamily,
    fontSizeRatio,
    sampleStep,
    alphaThreshold,
    isMobile = false,
  } = { ...DEFAULT_TEXT_OPTIONS, ...options };

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const fontSize = computeResponsiveFontSize(
    ctx,
    text,
    width,
    height,
    fontFamily,
    fontSizeRatio,
    isMobile,
  );

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 italic ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);

  const { data } = ctx.getImageData(0, 0, width, height);
  const points: TextSpawnPoint[] = [];

  for (let y = 0; y < height; y += sampleStep) {
    for (let x = 0; x < width; x += sampleStep) {
      if (alphaAt(data, width, x, y) < alphaThreshold) continue;

      points.push({
        x: x + (Math.random() - 0.5) * sampleStep * 0.65,
        y: y + (Math.random() - 0.5) * sampleStep * 0.65,
        rotation: rotationFromTextField(data, width, height, x, y),
      });
    }
  }

  return points;
}

/** Evenly reduce a point list to fit a particle budget. */
export function fitTextPointsToBudget(
  points: TextSpawnPoint[],
  maxCount: number,
): TextSpawnPoint[] {
  if (maxCount <= 0 || points.length === 0) return [];
  return subsamplePoints(points, Math.min(maxCount, points.length));
}
