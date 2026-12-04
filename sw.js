// Offline support: the app shell is cached so it opens with no signal.
const CACHE = 'stashbook-v29';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'db.js', 'manifest.webmanifest', 'catalog.json', 'icons/icon.svg', 'icons/icon-maskable.svg', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('stashbook-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Share target: photos shared to the installed app arrive as a POST; park them in a cache, then open the app.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'POST' || !new URL(req.url).pathname.endsWith('/share-target')) return;
  e.respondWith((async () => {
    let count = 0;
    try {
      const form = await req.formData();
      const files = form.getAll('photos').filter(f => f && typeof f !== 'string');
      const cache = await caches.open('stashbook-share-inbox');
      for (const k of await cache.keys()) await cache.delete(k);
      for (const f of files) {
        await cache.put('./share-inbox/' + count, new Response(f, { headers: { 'Content-Type': f.type || 'image/jpeg' } }));
        count++;
      }
    } catch (err) { count = 0; }
    return Response.redirect('./?share=' + count, 303);
  })());
});
// Network first (so updates show up), falling back to the cache when offline.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    // no-cache: always check the server for a newer file, so updates show the next time the app opens.
    fetch(req.url, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
