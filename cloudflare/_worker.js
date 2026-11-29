// Baba Cafe & Grill on Cloudflare Pages (advanced mode).
// Static files come from the build output (env.ASSETS). This worker only adds
// the redirects Vercel used to do, blocks the old server routes and sets
// security headers. Images and /_next/static are excluded in _routes.json, so
// they are served straight from the Pages asset server. The hero videos do go
// through here: the asset server ignores Range, and Safari needs 206 replies.
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=31536000',
};
const CANONICAL = 'www.babacafegrill.co.uk';
const APEX = 'babacafegrill.co.uk';
// Filled in by scripts/build-static.mjs: { "/hero.mp4": <bytes>, ... }
const VIDEO_SIZES = __VIDEO_SIZES__;

function withHeaders(res, status) {
  const out = new Response(res.body, {
    status: status ?? res.status,
    statusText: status ? '' : res.statusText,
    headers: res.headers,
  });
  for (const [k, v] of Object.entries(SEC)) out.headers.set(k, v);
  if (status === 404) out.headers.set('Cache-Control', 'no-store');
  return out;
}

// Serve a video with a known Content-Length (so the CDN cache can answer
// Range requests itself) and answer Range requests with 206, streaming only
// the requested bytes.
async function serveVideo(request, env, size) {
  const plain = new Request(request.url, { method: 'GET' });
  const res = await env.ASSETS.fetch(plain);
  if (res.status !== 200 || !res.body) return withHeaders(res);

  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SEC)) headers.set(k, v);
  headers.set('Accept-Ranges', 'bytes');

  let start = 0, end = size - 1, status = 200;
  const range = request.headers.get('Range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (m) {
    if (m[1] === '' && m[2] !== '') start = Math.max(size - Number(m[2]), 0);
    else {
      start = Number(m[1] || 0);
      if (m[2] !== '') end = Math.min(Number(m[2]), size - 1);
    }
    if (start > end || start >= size) {
      res.body.cancel();
      headers.set('Content-Range', `bytes */${size}`);
      headers.delete('Content-Length');
      return new Response(null, { status: 416, headers });
    }
    status = 206;
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  const len = end - start + 1;
  headers.set('Content-Length', String(len));
  if (request.method === 'HEAD') {
    res.body.cancel();
    return new Response(null, { status, headers });
  }

  let pos = 0;
  const slice = new TransformStream({
    transform(chunk, ctl) {
      const cs = pos;
      pos += chunk.byteLength;
      if (pos <= start || cs > end) return;
      ctl.enqueue(chunk.subarray(Math.max(start - cs, 0), Math.min(end - cs + 1, chunk.byteLength)));
    },
  });
  const { readable, writable } = new FixedLengthStream(len);
  res.body.pipeThrough(slice).pipeTo(writable).catch(() => {});
  return new Response(readable, { status, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ours = url.hostname === CANONICAL || url.hostname === APEX;

    // Same as on Vercel: http -> https and bare domain -> www (308).
    // (except ACME/.well-known, so Cloudflare can validate the domain certificate).
    if (ours && !url.pathname.startsWith('/.well-known/') && (url.protocol === 'http:' || url.hostname === APEX)) {
      return Response.redirect(`https://${CANONICAL}${url.pathname}${url.search}`, 308);
    }

    // /admin and /api were Vercel server routes; not part of the static site.
    if (/^\/(api|admin)(\/|$)/.test(url.pathname)) {
      const nf = await env.ASSETS.fetch(new Request(new URL('/__not-found__', url), { method: 'GET' }));
      return withHeaders(nf, 404);
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD', ...SEC } });
    }

    const size = VIDEO_SIZES[url.pathname];
    if (size) return serveVideo(request, env, size);

    return withHeaders(await env.ASSETS.fetch(request));
  },
};
