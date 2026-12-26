// Opens instantly and offline from the saved copy; refreshes that copy in the background for next time.
const CACHE = 'ns-invoice';
const FONTS = 'https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400;1,700&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(['./', 'header.png', 'icon-192.png', 'manifest.webmanifest', FONTS]);
  const css = await (await c.match(FONTS, { ignoreVary: true })).text();
  await c.addAll(css.match(/https:[^)'"]+/g));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  const fresh = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(e.request, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreVary: true, ignoreSearch: e.request.mode === 'navigate' }).then(hit => hit || fresh));
});
