/**
 * Extracts isolated saffron-thread sprites from public/IMG_4868.PNG (true alpha).
 * Writes single_saffron.png plus thread-02…thread-06 for the particle pool.
 * Run: npm run extract:saffron
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE = path.join(ROOT, 'public', 'IMG_4868.PNG');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'saffron');

const ALPHA_THRESHOLD = 40;
const MIN_COMPONENT_PIXELS = 500;
const POOL_SIZE = 6;
const PAD = 10;

function findComponents(data, width, height) {
  const visited = new Uint8Array(width * height);
  const components = [];
  const alphaAt = (x, y) => data[(y * width + x) * 4 + 3];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const start = y * width + x;
      if (visited[start] || alphaAt(x, y) < ALPHA_THRESHOLD) continue;

      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      let pixels = 0;
      const stack = [start];
      visited[start] = 1;

      while (stack.length) {
        const idx = stack.pop();
        const px = idx % width;
        const py = (idx / width) | 0;
        pixels++;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;

        for (const ni of [idx - 1, idx + 1, idx - width, idx + width]) {
          if (ni < 0 || ni >= width * height || visited[ni]) continue;
          const nx = ni % width;
          const ny = (ni / width) | 0;
          if (Math.abs(nx - px) + Math.abs(ny - py) !== 1) continue;
          if (alphaAt(nx, ny) < ALPHA_THRESHOLD) continue;
          visited[ni] = 1;
          stack.push(ni);
        }
      }

      if (pixels >= MIN_COMPONENT_PIXELS) {
        components.push({ minX, maxX, minY, maxY, pixels });
      }
    }
  }

  return components.sort((a, b) => b.pixels - a.pixels);
}

async function exportComponent(comp, sourceWidth, sourceHeight, outPath) {
  const left = Math.max(0, comp.minX - PAD);
  const top = Math.max(0, comp.minY - PAD);
  const width = Math.min(sourceWidth - left, comp.maxX - comp.minX + 1 + PAD * 2);
  const height = Math.min(sourceHeight - top, comp.maxY - comp.minY + 1 + PAD * 2);

  const meta = await sharp(SOURCE)
    .extract({ left, top, width, height })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(outPath);

  return meta;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const { data, info } = await sharp(SOURCE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const components = findComponents(data, info.width, info.height);

  if (components.length < POOL_SIZE) {
    throw new Error(`Expected at least ${POOL_SIZE} threads, found ${components.length}`);
  }

  const selected = components.slice(0, POOL_SIZE);
  const names = [
    'single_saffron.png',
    'thread-02.png',
    'thread-03.png',
    'thread-04.png',
    'thread-05.png',
    'thread-06.png',
  ];

  for (let i = 0; i < POOL_SIZE; i++) {
    const outPath = path.join(OUT_DIR, names[i]);
    const meta = await exportComponent(selected[i], info.width, info.height, outPath);
    console.log(
      `Wrote ${path.relative(ROOT, outPath)} (${meta.width}x${meta.height}, ${selected[i].pixels}px)`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
