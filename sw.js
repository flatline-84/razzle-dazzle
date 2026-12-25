// Lets the game open without a connection.
// The page always loads from a complete saved copy, so it is quick and never mixes old and new
// files. Once it is running it asks for a refresh: if anything on the site has changed, a whole
// new copy is saved and used the next time the game opens.
const FILES = [
  './', 'css/style.css', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/art.js', 'js/backup.js', 'js/board.js', 'js/cuts.js', 'js/gems.js', 'js/haptics.js', 'js/main.js',
  'js/paintings.js', 'js/pictures.js', 'js/stones.js', 'js/store.js', 'js/stories.js', 'js/tilt.js', 'js/variants.js',
];
const PREFIX = 'razzle-dazzle-';
const DONE = 'copy-complete';
let serving = null; // the copy this visit is using

async function copies() { // complete copies, newest first
  const names = (await caches.keys()).filter(n => n.startsWith(PREFIX)).sort().reverse(), good = [];
  for (const name of names) if (await (await caches.open(name)).match(DONE)) good.push(name);
  return good;
}

async function saveCopy() {
  const fresh = await Promise.all(FILES.map(async file => {
    const res = await fetch(file, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    return res;
  }));
  const [latest] = await copies();
  if (latest) {
    const old = await caches.open(latest);
    const same = await Promise.all(FILES.map(async (file, i) => {
      const had = await old.match(file);
      if (!had) return false;
      const [a, b] = await Promise.all([had.arrayBuffer(), fresh[i].clone().arrayBuffer()]), x = new Uint8Array(a), y = new Uint8Array(b);
      return x.length === y.length && x.every((v, k) => v === y[k]);
    }));
    if (same.every(Boolean)) return;
  }
  const cache = await caches.open(PREFIX + String(Date.now()).padStart(15, '0'));
  await Promise.all(FILES.map((file, i) => cache.put(file, fresh[i])));
  await cache.put(DONE, new Response('yes'));
}

async function answer(request) {
  if (request.mode === 'navigate') {
    const [latest] = await copies();
    serving = latest ?? null;
    for (const name of await caches.keys()) if (latest && name.startsWith(PREFIX) && name < latest) await caches.delete(name);
  }
  serving ??= (await copies())[0] ?? null;
  const hit = serving && await (await caches.open(serving)).match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true });
  return hit || fetch(request);
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(saveCopy()); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(saveCopy().catch(() => { /* offline; try next time */ })); });
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(answer(e.request));
});
