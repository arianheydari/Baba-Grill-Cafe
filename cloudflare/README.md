# Cloudflare fallback hosting (Nov 2026)

The Vercel Hobby team was paused on 24 Nov 2026 (bandwidth over 100 GB), so the
site is served from Cloudflare Pages project `baba-grill-cafe`
(https://baba-grill-cafe.pages.dev).

## How it is built
`npm run build:static` → static `out/` folder. `/admin`, `/api` and
`src/middleware.ts` are moved aside during the build (they can't be exported)
and restored afterwards. Booking is phone-only, so guests lose nothing; the
client's `/admin` availability dashboard is offline while on Cloudflare.

## How it is served
The files in `out/` are stored in Workers KV namespace `baba-grill-cafe-site`
(binding `SITE`) and served by `cloudflare/_worker.js` (Pages advanced mode).
Files over 2.6 MB are stored as `<path>::partN` with an index in `__parts`;
the worker supports HTTP Range requests (needed for the hero video on Safari).
`/api/*` and `/admin/*` return the 404 page.

## Hero video
`public/hero.mp4` was 31.3 MB (likely the main bandwidth cost, preload=auto on
every desktop visit) and over Cloudflare's 25 MiB per-file limit. The deployed
copy is re-encoded to 8.1 MB (720p, 30 fps, H.264 CRF 27, max 750 kbps) and
`hero-mobile.mp4` from 10.3 MB to 4.7 MB. The re-encoded videos are NOT in this
branch (binary); re-create with:

    ffmpeg -i hero.mp4 -an -c:v libx264 -preset veryslow -crf 27 -r 30 -g 60 \
      -pix_fmt yuv420p -movflags +faststart -maxrate 750k -bufsize 1500k out.mp4
    ffmpeg -i hero-mobile.mp4 -an -c:v libx264 -preset slow -crf 30 -r 30 -g 60 \
      -pix_fmt yuv420p -movflags +faststart -maxrate 700k -bufsize 1400k out.mp4
