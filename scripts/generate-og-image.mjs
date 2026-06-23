#!/usr/bin/env node
/**
 * Build Open Graph social preview images from the hero screenshot.
 * Run: npm run generate:og
 *
 * Source: scripts/source/og-hero-source.png (drop a new hero screenshot here after redesigns)
 */
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourcePath = join(root, 'scripts', 'source', 'og-hero-source.png');
const fallbackPath = join(root, 'public', 'hero-poster.webp');
const outDir = join(root, 'public', 'og');

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const SQUARE_SIZE = 1200;

mkdirSync(outDir, { recursive: true });

const inputPath = existsSync(sourcePath) ? sourcePath : fallbackPath;

if (!existsSync(inputPath)) {
  console.error(
    'No source image found. Add scripts/source/og-hero-source.png or public/hero-poster.webp',
  );
  process.exit(1);
}

console.log(`Using source: ${inputPath}`);

async function buildOgImage() {
  const pipeline = sharp(inputPath)
    .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover', position: 'centre' })
    .sharpen({ sigma: 0.4 });

  await pipeline.clone().webp({ quality: 85 }).toFile(join(outDir, 'og-default.webp'));
  await pipeline.clone().png({ compressionLevel: 9 }).toFile(join(outDir, 'og-default.png'));

  console.log(`wrote og-default.webp + og-default.png (${OG_WIDTH}x${OG_HEIGHT})`);
}

async function buildSquareImage() {
  await sharp(inputPath)
    .resize(SQUARE_SIZE, SQUARE_SIZE, { fit: 'cover', position: 'centre' })
    .sharpen({ sigma: 0.4 })
    .webp({ quality: 85 })
    .toFile(join(outDir, 'og-square.webp'));

  console.log(`wrote og-square.webp (${SQUARE_SIZE}x${SQUARE_SIZE})`);
}

await buildOgImage();
await buildSquareImage();
