#!/usr/bin/env node
/**
 * Compress local PNGs/JPEGs to WebP for faster loads.
 * Run: node scripts/optimize-images.mjs
 */
import { existsSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import sharp from 'sharp';

const publicDir = join(process.cwd(), 'public');

/** [source relative to public/, max width] */
const TARGETS = [
  ['Bottom/IMG_7524.PNG', 800],
  ['Bottom/IMG_7541.PNG', 800],
  ['Bottom/IMG_7542.PNG', 900],
  ['Bottom/IMG_7543.PNG', 900],
  ['Bottom/IMG_7544.PNG', 1920],
  ['logo.PNG', 280],
  ['images/joojeh-kebab.png', 800],
  ['images/IMG_4881.PNG', 800],
  ['images/IMG_4883.PNG', 800],
  ['images/IMG_4885.PNG', 800],
  ['images/zereshk-polo-ba-morgh.png', 800],
];

let saved = 0;

for (const [rel, maxWidth] of TARGETS) {
  const input = join(publicDir, rel);
  if (!existsSync(input)) {
    console.warn(`skip (missing): ${rel}`);
    continue;
  }

  const stem = basename(input).replace(/\.(png|PNG|jpg|jpeg)$/i, '');
  const out = join(dirname(input), `${stem}.webp`);
  const before = statSync(input).size;

  await sharp(input)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toFile(out);

  const after = statSync(out).size;
  saved += before - after;
  console.log(
    `${rel} → ${basename(out)} (${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB)`,
  );
}

console.log(`Total source bytes saved vs originals: ${(saved / 1024 / 1024).toFixed(2)} MB`);
