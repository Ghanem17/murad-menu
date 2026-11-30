// christmas.murad-menu.pages.dev (the printed QR link): serves the menu from the public GitHub repo (main branch)
// and adds the Christmas effects to the page. After the holidays, redeploy without XMAS_TAG and the same link
// shows the plain menu.
const REPO = 'https://raw.githubusercontent.com/Ghanem17/murad-menu/main';
const XMAS_TAG = '<script src="js/xmas.js"></script>';
const TYPES = {html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', ico: 'image/x-icon'};
export default {
  async fetch(req) {
    const url = new URL(req.url);
    let p = url.pathname;
    if (p.endsWith('/')) p += 'index.html';
    const ext = (p.split('/').pop().split('.')[1] || '').toLowerCase();
    if (!ext) return Response.redirect(url.origin + p + '/' + url.search, 301);
    if (!TYPES[ext] || p.includes('..') || p.startsWith('/.')) return new Response('Not found', {status: 404});
    const short = ['html', 'json', 'js', 'css'].includes(ext);
    const r = await fetch(REPO + p, {cf: {cacheTtl: short ? 60 : 86400, cacheEverything: true}, headers: req.headers.get('range') ? {range: req.headers.get('range')} : {}});
    if (r.status === 404) return new Response('Not found', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8'}});
    const h = new Headers({'content-type': TYPES[ext], 'cache-control': short ? 'public, max-age=60' : 'public, max-age=86400', 'x-content-type-options': 'nosniff'});
    if (p === '/index.html' && XMAS_TAG) {
      let html = await r.text();
      if (!html.includes(XMAS_TAG)) html = html.replace('</body>', XMAS_TAG + '\n</body>');
      return new Response(html, {status: 200, headers: h});
    }
    for (const k of ['content-length', 'content-range', 'accept-ranges', 'etag']) if (r.headers.get(k)) h.set(k, r.headers.get(k));
    return new Response(r.body, {status: r.status, headers: h});
  }
};
