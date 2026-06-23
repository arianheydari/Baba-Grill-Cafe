#!/usr/bin/env node
/**
 * Re-encode public/Hero.mp4 for smooth web background playback:
 * - strips audio
 * - H.264 + faststart (moov atom at front)
 * - sensible CRF for smaller decode cost
 *
 * Requires ffmpeg on PATH. Run: npm run optimize:hero
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const publicDir = join(process.cwd(), 'public');
const input = join(publicDir, 'Hero.mp4');
const backup = join(publicDir, 'Hero-original.mp4');
const temp = join(publicDir, 'Hero-next.mp4');

if (!existsSync(input)) {
  console.error('Missing public/Hero.mp4');
  process.exit(1);
}

if (!existsSync(backup)) {
  copyFileSync(input, backup);
  console.log('Backed up original to Hero-original.mp4');
}

const args = [
  '-y',
  '-i',
  input,
  '-an',
  '-c:v',
  'libx264',
  '-preset',
  'medium',
  '-crf',
  '26',
  '-movflags',
  '+faststart',
  '-pix_fmt',
  'yuv420p',
  '-g',
  '30',
  temp,
];

const result = spawnSync('ffmpeg', args, { stdio: 'inherit' });

if (result.status !== 0) {
  console.error('ffmpeg failed — install ffmpeg and retry.');
  process.exit(result.status ?? 1);
}

const before = statSync(backup).size;
renameSync(temp, input);
const after = statSync(input).size;

console.log(
  `Hero.mp4 optimized (${(before / 1024 / 1024).toFixed(2)} MB → ${(after / 1024 / 1024).toFixed(2)} MB)`,
);
