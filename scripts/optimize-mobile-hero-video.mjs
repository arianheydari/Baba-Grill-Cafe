#!/usr/bin/env node
/**
 * Re-encode the mobile hero source for web background playback.
 * Source (gitignored): public/mobile hero/IMG_7552.MP4
 * Output (committed):   public/hero-mobile.mp4
 *
 * Requires ffmpeg on PATH. Run: npm run optimize:hero-mobile
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const publicDir = join(root, 'public');
const sourceDir = join(publicDir, 'mobile hero');
const sourceCandidates = [
  join(sourceDir, 'IMG_7552.MP4'),
  join(sourceDir, 'IMG_7552.mp4'),
];
const backup = join(sourceDir, 'IMG_7552-original.MP4');
const output = join(publicDir, 'hero-mobile.mp4');
const temp = join(publicDir, 'hero-mobile-next.mp4');
const poster = join(publicDir, 'hero-mobile-poster.webp');

const source = sourceCandidates.find((path) => existsSync(path));

if (!source) {
  console.error(
    'Missing mobile hero source. Add public/mobile hero/IMG_7552.MP4 then re-run.',
  );
  process.exit(1);
}

mkdirSync(sourceDir, { recursive: true });

if (!existsSync(backup)) {
  copyFileSync(source, backup);
  console.log('Backed up source to public/mobile hero/IMG_7552-original.MP4');
}

const before = statSync(source).size;

const encode = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    source,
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
    'scale=720:-2:flags=lanczos',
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

renameSync(temp, output);
const after = statSync(output).size;

console.log(
  `hero-mobile.mp4 ready (${(before / 1024 / 1024).toFixed(2)} MB source → ${(after / 1024 / 1024).toFixed(2)} MB)`,
);

if (after > 95 * 1024 * 1024) {
  console.warn(
    'Warning: output is still large for GitHub. Re-run with a higher -crf (e.g. 30) or shorter trim.',
  );
}

const posterResult = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-i',
    output,
    '-ss',
    '00:00:00.5',
    '-vframes',
    '1',
    '-vf',
    'scale=720:-2',
    '-c:v',
    'libwebp',
    '-quality',
    '82',
    poster,
  ],
  { stdio: 'inherit' },
);

if (posterResult.status === 0) {
  console.log(
    `hero-mobile-poster.webp created (${(statSync(poster).size / 1024).toFixed(0)} KB)`,
  );
}
