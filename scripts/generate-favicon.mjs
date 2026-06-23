#!/usr/bin/env node
/**
 * Build favicon + apple-touch icon from the white navbar logo on a dark green moody background.
 * Run: node scripts/generate-favicon.mjs
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const logoPath = join(root, 'public', 'logo.webp');
const outDir = join(root, 'src', 'app');

mkdirSync(outDir, { recursive: true });

function moodyGreenBackground(size) {
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ember" cx="50%" cy="38%" r="72%">
          <stop offset="0%" stop-color="#1e3428"/>
          <stop offset="55%" stop-color="#122018"/>
          <stop offset="100%" stop-color="#080f0b"/>
        </radialGradient>
        <radialGradient id="warmth" cx="72%" cy="78%" r="45%">
          <stop offset="0%" stop-color="#1a2a1c" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#080f0b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#ember)"/>
      <rect width="100%" height="100%" fill="url(#warmth)"/>
    </svg>
  `;

  return sharp(Buffer.from(svg)).resize(size, size).png();
}

async function buildIcon(size, logoScale, outName) {
  const padding = Math.round(size * 0.12);
  const logoMaxWidth = Math.round(size * logoScale);

  const logo = await sharp(logoPath)
    .trim({ threshold: 12 })
    .resize({ width: logoMaxWidth, withoutEnlargement: false })
    .png()
    .toBuffer();

  const logoMeta = await sharp(logo).metadata();
  const logoWidth = logoMeta.width ?? logoMaxWidth;
  const logoHeight = logoMeta.height ?? Math.round(logoMaxWidth * 0.4);

  const left = Math.round((size - logoWidth) / 2);
  const top = Math.round((size - logoHeight) / 2);

  const background = await moodyGreenBackground(size).png().toBuffer();

  await sharp(background)
    .composite([{ input: logo, left, top }])
    .png()
    .toFile(join(outDir, outName));

  console.log(`wrote ${outName} (${size}x${size})`);
}

await buildIcon(32, 0.88, 'icon.png');
await buildIcon(180, 0.82, 'apple-icon.png');
