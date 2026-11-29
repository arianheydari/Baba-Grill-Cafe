#!/usr/bin/env node
/**
 * Static export for Cloudflare (Vercel team paused, Nov 2026).
 * /admin, /api and middleware can't be statically exported, so they are moved
 * aside for the build and always restored afterwards. Booking is phone-only
 * (RESTORE_ONLINE_BOOKING.md), so guests lose nothing. Output: out/
 * Run: npm run build:static
 */
import { existsSync, renameSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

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
  const r = spawnSync('npx', ['next', 'build'], {
    stdio: 'inherit',
    env: { ...process.env, STATIC_EXPORT: '1' },
  });
  process.exitCode = r.status ?? 1;
} finally {
  for (const [p, dest] of moved) renameSync(dest, p);
}
