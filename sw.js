// Opens with no internet. Network first, so a new version shows at once; the saved copy after 4 seconds or offline.
const V = 'homeschool-1';
const FILES = ['./', 'css/app.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', ...['app', 'render', 'store', 'core', 'data', 'plan', 'ui', 'day', 'week', 'dash', 'progress', 'settings'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('homeschool-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(V), key = e.request.mode === 'navigate' ? './' : e.request, saved = () => c.match(key, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    net.catch(() => {});
    try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]); if (r.ok) return r; return (await saved()) || r; } catch { return (await saved()) || net; }
  })());
});
