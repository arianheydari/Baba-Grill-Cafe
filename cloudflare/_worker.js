// Baba Cafe & Grill static site served from Workers KV (binding: SITE).
// Built from Next.js static export of master e9a618b, Nov 2026.
const TYPES = {
  html: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8', js: 'application/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json',
  xml: 'application/xml; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', avif: 'image/avif', svg: 'image/svg+xml', ico: 'image/x-icon', gif: 'image/gif',
  mp4: 'video/mp4', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
};
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=31536000',
};
let PARTS = null;

function typeOf(key) {
  const ext = key.split('.').pop().toLowerCase();
  return TYPES[ext] || 'application/octet-stream';
}
function cacheFor(key) {
  if (key.startsWith('/_next/static/')) return 'public, max-age=31536000, immutable';
  if (/\.(html|txt)$/.test(key) || key === '/sitemap.xml' || key === '/robots.txt') return 'public, max-age=0, must-revalidate';
  return 'public, max-age=86400';
}
async function parts(env) {
  if (!PARTS) PARTS = (await env.SITE.get('__parts', { type: 'json', cacheTtl: 3600 })) || {};
  return PARTS;
}
async function exists(env, key) {
  const p = await parts(env);
  if (p[key]) return { size: p[key].size, parts: p[key] };
  const buf = await env.SITE.get(key, { type: 'arrayBuffer', cacheTtl: 3600 });
  return buf ? { size: buf.byteLength, buf } : null;
}
function readRange(env, key, info, start, end) {
  if (info.buf) return new Uint8Array(info.buf, start, end - start + 1);
  const { part } = info.parts;
  const first = Math.floor(start / part), last = Math.floor(end / part);
  let idx = first;
  // Stream part by part: no big concatenation, low CPU and memory.
  return new ReadableStream({
    async pull(controller) {
      if (idx > last) { controller.close(); return; }
      const b = await env.SITE.get(`${key}::part${idx}`, { type: 'arrayBuffer', cacheTtl: 86400 });
      const pStart = idx * part;
      const s = Math.max(start - pStart, 0);
      const e = Math.min(end - pStart, b.byteLength - 1);
      controller.enqueue(new Uint8Array(b, s, e - s + 1));
      idx += 1;
    },
  });
}

export default {
  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const url = new URL(request.url);
    // Same as on Vercel: http -> https, bare domain 308 -> www.
    if (url.protocol === 'http:' && url.hostname.endsWith('babacafegrill.co.uk')) {
      return Response.redirect(`https://www.babacafegrill.co.uk${url.pathname}${url.search}`, 308);
    }
    if (url.hostname === 'babacafegrill.co.uk') {
      return Response.redirect(`https://www.babacafegrill.co.uk${url.pathname}${url.search}`, 308);
    }
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
    if (path.includes('::') || path === '/__parts') path = '/__nope';

    // Old Vercel-only routes are not part of the static build.
    const blocked = /^\/(api|admin)(\/|$)/.test(path);
    const candidates = blocked ? [] : path.endsWith('/')
      ? [path + 'index.html']
      : [path, path + '.html', path + '/index.html'];
    if (path.endsWith('.html') && path !== '/index.html' && path !== '/404.html') {
      // Pretty URLs: /about.html -> /about
      const clean = path.replace(/\.html$/, '');
      return Response.redirect(url.origin + clean + url.search, 308);
    }

    let key = null, info = null;
    for (const c of candidates) {
      info = await exists(env, c);
      if (info) { key = c; break; }
    }
    let status = 200;
    if (!info) {
      key = '/404.html'; info = await exists(env, key); status = 404;
      if (!info) return new Response('Not found', { status: 404 });
    }

    const headers = new Headers(SEC);
    headers.set('Content-Type', typeOf(key));
    headers.set('Cache-Control', status === 404 ? 'no-store' : cacheFor(key));
    headers.set('Accept-Ranges', 'bytes');

    const size = info.size;
    const range = request.headers.get('Range');
    let start = 0, end = size - 1;
    if (range && status === 200) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (m) {
        if (m[1] === '' && m[2] !== '') { start = Math.max(size - parseInt(m[2], 10), 0); }
        else { start = parseInt(m[1] || '0', 10); if (m[2] !== '') end = Math.min(parseInt(m[2], 10), size - 1); }
        if (start > end || start >= size) {
          headers.set('Content-Range', `bytes */${size}`);
          return new Response(null, { status: 416, headers });
        }
        status = 206;
        headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
      }
    }
    headers.set('Content-Length', String(end - start + 1));
    if (request.method === 'HEAD') return new Response(null, { status, headers });
    const body = readRange(env, key, info, start, end);
    if (body instanceof ReadableStream && typeof FixedLengthStream !== 'undefined') {
      // Keep Content-Length on streamed responses so the CDN cache can serve Range requests (206).
      const { readable, writable } = new FixedLengthStream(end - start + 1);
      body.pipeTo(writable);
      return new Response(readable, { status, headers });
    }
    return new Response(body, { status, headers });
  },
};
