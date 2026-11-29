# Cloudflare Pages hosting (since Nov 2026)

The Vercel Hobby team was paused on 24 Nov 2026 (bandwidth over 100 GB). The
site now runs on Cloudflare Pages project **`baba-grill-cafe-web`**, connected
to this repo. Custom domains: `www.babacafegrill.co.uk` (canonical) and
`babacafegrill.co.uk` (308 to www).

## Deploying
Push to the **`cloudflare-static`** branch and Cloudflare builds and deploys
it to production automatically (pushes to other branches get preview URLs).

- Build command: `npm run build:static`
- Output directory: `out`
- Node: 20 (`.node-version` and the `NODE_VERSION` env var)

## What the build does (`scripts/build-static.mjs`)
1. `next build` as a static export (`STATIC_EXPORT=1`). `/admin`, `/api` and
   `src/middleware.ts` are moved aside during the build and restored after.
   Booking is phone-only (see RESTORE_ONLINE_BOOKING.md), so guests lose
   nothing, but the client's `/admin` dashboard doesn't run on Cloudflare.
2. Re-encodes the hero videos with `ffmpeg-static`: `public/hero.mp4` (31 MB
   master) becomes ~8 MB, `hero-mobile.mp4` (10 MB) ~5 MB. Pages rejects files
   over 25 MiB, and the 31 MB video was the main Vercel bandwidth cost.
3. Copies `cloudflare/_worker.js`, `_routes.json` and `_headers` into `out/`.

## Runtime
- `_worker.js` (Pages advanced mode) serves pages from the static assets
  (`env.ASSETS`), redirects http -> https and the bare domain -> www (308),
  returns the 404 page for `/admin*` and `/api*`, and adds security headers.
- The hero videos go through the worker because the Pages asset server ignores
  Range requests (Safari needs 206 replies). The build bakes each video's size
  into the worker so it can stream just the requested bytes.
- `_routes.json` keeps images and `/_next/static` off the worker, so they are
  served straight from the Pages asset server and don't count towards the
  free plan's 100k worker requests a day.
- `_headers` sets security headers and cache lifetimes for those files.

## Going back to Vercel / online booking
`master` is unchanged and still builds on Vercel. To re-enable online booking
the app needs its server routes again (Vercel, or a Workers/OpenNext setup).
