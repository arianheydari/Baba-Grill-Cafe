#!/usr/bin/env node
/**
 * Re-encode public/hero.mp4 for smooth web background playback.
 * Requires ffmpeg on PATH. Run: npm run optimize:hero
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const publicDir = join(process.cwd(), 'public');
const input = join(publicDir, 'hero.mp4');
const backup = join(publicDir, 'hero-original.mp4');
const temp = join(publicDir, 'hero-next.mp4');
const poster = join(publicDir, 'hero-poster.webp');

if (!existsSync(input)) {
  console.error('Missing public/hero.mp4');
  process.exit(1);
}

if (!existsSync(backup)) {
  copyFileSync(input, backup);
  console.log('Backed up original to hero-original.mp4');
}

const encode = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    input,
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '28',
    '-movflags',
    '+faststart',
    '-pix_fmt',
    'yuv420p',
    '-vf',
    'scale=1280:-2',
    '-g',
    '48',
    temp,
  ],
  { stdio: 'inherit' },
);

if (encode.status !== 0) {
  console.error('ffmpeg encode failed');
  process.exit(encode.status ?? 1);
}

const before = statSync(backup).size;
renameSync(temp, input);
const after = statSync(input).size;

console.log(
  `hero.mp4 optimized (${(before / 1024 / 1024).toFixed(2)} MB → ${(after / 1024 / 1024).toFixed(2)} MB)`,
);

const posterResult = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    input,
    '-ss',
    '00:00:00.5',
    '-vframes',
    '1',
    '-vf',
    'scale=1920:-2',
    '-c:v',
    'libwebp',
    '-quality',
    '82',
    poster,
  ],
  { stdio: 'inherit' },
);

if (posterResult.status === 0) {
  console.log(`hero-poster.webp created (${(statSync(poster).size / 1024).toFixed(0)} KB)`);
}
