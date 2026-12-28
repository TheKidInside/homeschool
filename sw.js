// Opens with no internet. All files of one version are saved together and served together, so old and new never mix.
// V is made from the files' contents: run  node tests/stamp.mjs  before every push (the tests check it).
const V = 'homeschool-04b3b95312';
const FILES = ['./', 'css/app.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png', ...['app', 'render', 'store', 'core', 'data', 'plan', 'ui', 'day', 'week', 'dash', 'progress', 'settings'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^homeschool-[0-9a-f]+$/.test(k) && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  const path = u.href.slice(base.length).split(/[?#]/)[0], key = path === '' || path === 'index.html' ? './' : path;
  if (FILES.includes(key)) e.respondWith(caches.open(V).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
