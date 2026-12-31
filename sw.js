/* Offline reading: always tries the internet first, so students get the latest notes; the saved copy is used only without a network.
   Never saved: PDFs (too big), the ISA exam (isa/, isa.js) and other websites. */
const NAME = 'cpt-v2', CORE = ['./', 'index.html', 'config.js', 'study.js', 'modern.css', 'study.json', 'guide.json', 'read/unit-1.html', 'read/unit-2.html', 'read/unit-3.html', 'pdf.js', 'pdf/notes/files.js', 'beyond-extras.js', 'widgets.js', 'unit3-sims.js', 'manifest.webmanifest'];
const pad = n => String(n).padStart(2, '0'), LESSONS = [...Array(30)].map((_, i) => `lessons/u${i < 10 ? 1 : i < 18 ? 2 : 3}-${pad(i + 1)}.html`);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => Promise.all([...CORE, ...LESSONS].map(u => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('cpt-') && x != NAME).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method != 'GET' || u.origin != location.origin || !u.href.startsWith(self.registration.scope) || r.headers.has('range') || /\.(pdf|mp4)$|\/isa(\.js|\/)/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(x => { if (x.ok && x.status == 200) { const y = x.clone(); u.search = ''; e.waitUntil(caches.open(NAME).then(c => c.put(u.href, y)).catch(() => {})); } return x; })
    .catch(async err => (await caches.match(r, { ignoreSearch: true })) || (r.mode == 'navigate' && await caches.match('index.html')) || Promise.reject(err)));
});
