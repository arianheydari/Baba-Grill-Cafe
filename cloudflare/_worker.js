// Baba Cafe & Grill on Cloudflare Pages (advanced mode).
// Static files come from the build output (env.ASSETS). This worker only adds
// the redirects Vercel used to do, blocks the old server routes and sets
// security headers. Heavy static files are excluded in _routes.json, so they
// are served straight from the Pages asset server (with Range/206 support).
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=31536000',
};
const CANONICAL = 'www.babacafegrill.co.uk';
const APEX = 'babacafegrill.co.uk';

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ours = url.hostname === CANONICAL || url.hostname === APEX;

    // Same as on Vercel: http -> https and bare domain -> www (308).
    if (ours && (url.protocol === 'http:' || url.hostname === APEX)) {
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

    return withHeaders(await env.ASSETS.fetch(request));
  },
};
