#!/usr/bin/env node
/**
 * Static build for Cloudflare Pages (project baba-grill-cafe-web).
 *
 * 1. /admin, /api and src/middleware.ts can't be statically exported, so they
 *    are moved aside for `next build` and always restored afterwards. Booking
 *    is phone-only (RESTORE_ONLINE_BOOKING.md), so guests lose nothing.
 * 2. The hero videos in public/ are masters (31 MB / 10 MB). Pages rejects
 *    files over 25 MiB and they were the main bandwidth cost, so the copies in
 *    out/ are re-encoded with ffmpeg-static (~8 MB / ~5 MB).
 * 3. cloudflare/_worker.js (with the video sizes filled in), _routes.json and
 *    _headers are copied into out/.
 *
 * Run: npm run build:static   (output: out/)
 */
import { existsSync, renameSync, mkdirSync, copyFileSync, statSync, readdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const MAX_FILE = 25 * 1024 * 1024;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} ${args.slice(0, 3).join(' ')} failed (${r.status})`);
}

// 1. next build with server-only routes set aside
const aside = '.static-aside';
const paths = ['src/app/admin', 'src/app/api', 'src/middleware.ts'];
mkdirSync(aside, { recursive: true });
const moved = [];
try {
  for (const p of paths) {
    if (existsSync(p)) {
      const dest = `${aside}/${p.replaceAll('/', '__')}`;
      renameSync(p, dest);
      moved.push([p, dest]);
    }
  }
  run('npx', ['next', 'build'], { env: { ...process.env, STATIC_EXPORT: '1' } });
} finally {
  for (const [p, dest] of moved) renameSync(dest, p);
}

// 2. re-encode hero videos
let ffmpeg = require('ffmpeg-static');
if (!ffmpeg || !existsSync(ffmpeg)) {
  run('node', [require.resolve('ffmpeg-static/install.js')]);
  ffmpeg = require('ffmpeg-static');
}
const videos = [
  ['hero.mp4', ['-crf', '27', '-maxrate', '750k', '-bufsize', '1500k']],
  ['hero-mobile.mp4', ['-crf', '30', '-maxrate', '700k', '-bufsize', '1400k']],
];
for (const [name, quality] of videos) {
  const src = join('public', name);
  const dest = join('out', name);
  if (!existsSync(src)) continue;
  const tmp = join('out', `.tmp-${name}`);
  run(ffmpeg, ['-y', '-v', 'error', '-i', src, '-an', '-c:v', 'libx264', '-preset', 'slow',
    ...quality, '-r', '30', '-g', '60', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp]);
  renameSync(tmp, dest);
  console.log(`${name}: ${(statSync(src).size / 1e6).toFixed(1)} MB -> ${(statSync(dest).size / 1e6).toFixed(1)} MB`);
}

// 3. Cloudflare Pages config files. The worker needs each video's size to
// answer Range requests while streaming.
const sizes = {};
for (const [name] of videos) {
  const p = join('out', name);
  if (existsSync(p)) sizes[`/${name}`] = statSync(p).size;
}
const worker = readFileSync(join('cloudflare', '_worker.js'), 'utf8');
if (!worker.includes('__VIDEO_SIZES__')) throw new Error('_worker.js is missing the __VIDEO_SIZES__ placeholder');
writeFileSync(join('out', '_worker.js'), worker.replace('__VIDEO_SIZES__', JSON.stringify(sizes)));
for (const f of ['_routes.json', '_headers']) copyFileSync(join('cloudflare', f), join('out', f));

// Pages rejects files over 25 MiB: fail the build here rather than at upload.
const tooBig = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (statSync(p).size > MAX_FILE) tooBig.push(p);
  }
})('out');
if (tooBig.length) {
  console.error('Files over 25 MiB:', tooBig);
  process.exit(1);
}
rmSync(aside, { recursive: true, force: true });
console.log('Static build ready in out/');
