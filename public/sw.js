// Service worker: lets the post office open with no network.
// Online, every request goes to the network first and passes through unchanged (a 404 stays a 404).
// Offline, real pages come from the cache, and any unknown address gets the cached 404 page with status 404.

const CACHE = 'bolp-v4';
const ASSETS = [
  '/',
  '/sitemap',
  '/search',
  '/data/ledger.json',
  '/assets/css/base.css',
  '/assets/css/office.css',
  '/assets/css/site.css',
  '/assets/img/favicon.svg',
  '/assets/fonts/patrick-hand-latin-400.woff2',
  '/assets/fonts/courier-prime-latin-700.woff2',
  '/assets/img/counter.svg',
  ...['site', 'main', 'guesser', 'i18n', 'strings', 'mothball', 'letters', 'jar', 'postcards', 'api', 'sanitize', 'seed', 'memory', 'sound', 'voice', 'secret', 'album', 'search', 'live']
    .map((m) => `/assets/js/${m}.js`),
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(ASSETS.map((u) => cache.add(u)));
    // The 404 page answers with status 404 on purpose, so cache.add() would reject it: store it by hand.
    try {
      const res = await fetch('/__offline_404__', { cache: 'no-store' });
      await cache.put('/__404__', res);
    } catch {
      /* offline during install: try again next time */
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch {
      const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const page = await cache.match('/__404__');
        if (page) {
          return new Response(await page.text(), {
            status: 404,
            statusText: 'Not Found',
            headers: { 'content-type': 'text/html; charset=utf-8', 'x-bolp-offline': '1' },
          });
        }
      }
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
