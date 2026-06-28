#!/usr/bin/env node
/**
 * Build favicon + apple-touch icon from the white navbar logo on a dark green moody background.
 * Run: npm run generate:favicon
 *
 * Outputs:
 *   src/app/icon.png       — 96×96 (Google recommends ≥48×48)
 *   src/app/apple-icon.png — 180×180
 *   src/app/favicon.ico    — multi-size ICO (16, 32, 48) for /favicon.ico crawlers
 */
import { mkdirSync, writeFileSync } from 'node:fs';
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

async function buildIconBuffer(size, logoScale) {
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

  return sharp(background)
    .composite([{ input: logo, left, top }])
    .png()
    .toBuffer();
}

async function buildIcon(size, logoScale, outName) {
  const buffer = await buildIconBuffer(size, logoScale);
  writeFileSync(join(outDir, outName), buffer);
  console.log(`wrote ${outName} (${size}x${size})`);
}

/** Pack PNG buffers into a single .ico (PNG-compressed entries — supported since Vista / modern crawlers). */
async function encodeIco(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const metas = await Promise.all(
    pngBuffers.map((png) => sharp(png).metadata()),
  );

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const parts = [header];
  let offset = headerSize + dirEntrySize * count;

  for (let i = 0; i < count; i++) {
    const png = pngBuffers[i];
    const w = metas[i].width ?? 48;
    const h = metas[i].height ?? 48;
    const entry = Buffer.alloc(dirEntrySize);
    entry[0] = w >= 256 ? 0 : w;
    entry[1] = h >= 256 ? 0 : h;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    parts.push(entry);
    offset += png.length;
  }

  for (const png of pngBuffers) {
    parts.push(png);
  }

  return Buffer.concat(parts);
}

const ICON_SIZE = 96;
const ICO_SIZES = [16, 32, 48];

await buildIcon(ICON_SIZE, 0.88, 'icon.png');
await buildIcon(180, 0.82, 'apple-icon.png');

const icoImages = await Promise.all(
  ICO_SIZES.map((size) => buildIconBuffer(size, 0.88)),
);
const icoBuffer = await encodeIco(icoImages);
writeFileSync(join(outDir, 'favicon.ico'), icoBuffer);
console.log(`wrote favicon.ico (${ICO_SIZES.join(', ')}px)`);
