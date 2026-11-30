const PREFIX = 'dartsliga-dortmund-';
const CACHE = PREFIX + 'v1.9';
const ROOT = new URL('./', self.location.href);
const CORE = ['./', 'index.html', 'website.css?v=1.9', 'website.js?v=1.8', 'pwa.js?v=1.9', 'manifest.json', 'league-data.json', 'news.json', 'logo.jpg', 'images/dartsliga-title.webp?v=1.8', 'images/micha.webp?v=1.8', 'images/david.webp?v=1.8', 'images/rene.webp?v=1.8', 'images/carsten.webp?v=1.8', 'images/gia.webp?v=1.8', 'images/finale-2026.webp'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(path => new Request(new URL(path, ROOT), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const relative = url.pathname.slice(ROOT.pathname.length);
  const allowed = request.mode === 'navigate' || /^(index\.html|website\.(css|js)|pwa\.js|manifest\.json|league-data\.json|news\.json|logo\.jpg)$/.test(relative) || relative.startsWith('images/');
  if (!allowed) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Always revalidate online: new results and news must not be stuck in an old app cache.
      const response = await fetch(request, {cache:'no-cache'});
      if (response.status >= 500) throw new Error('Server unavailable');
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
        if (request.mode === 'navigate' && (relative === '' || relative === 'index.html')) await cache.put(new URL('index.html', ROOT), response.clone());
      }
      return response;
    } catch (error) {
      const client = await self.clients.get(event.clientId || event.resultingClientId);
      if (client) client.postMessage({type:'OFFLINE_FALLBACK'});
      const cached = await cache.match(request) || (request.mode === 'navigate' ? await cache.match(new URL('index.html', ROOT)) : undefined);
      return cached || new Response('Offline: Inhalt noch nicht gespeichert.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
