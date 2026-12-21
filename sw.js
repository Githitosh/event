/* sw.js: the page with no connection.

   The app starts in flight mode because every file it needs is inside it. A web page is fetched each time
   it is opened; so that the page too opens with no connection, the browser is asked to keep a copy of the
   page's own files (this worker, which browsers call a service worker), and to answer with that copy
   when the site cannot be reached.

   - With a connection nothing changes: every file is asked of the site as before, and the answer is
     what the page gets. The copy is only renewed on the way. The copy is never preferred to the site.
   - With no connection, or when the site does not answer, the copy answers.
   - Only this site's own files are kept (the page, app/, lib/, the engine that reads pictures). What is
     asked of anybody else (the two readers of X, the picture host) is not touched here at all: it goes
     out as it always did, or fails as it always did. No address of any outside service is in this file.
   - The engine's Japanese data is not kept here: the engine keeps its own copy of it.

   What the page itself keeps (the favourites, the events) is not here: that is in the browser's storage
   for this site (app/native.mjs). */
const KEPT = 'eventx-page-v1';
const HOME = new URL('./', self.location).pathname;
const mine = url => url.origin === self.location.origin && url.pathname.startsWith(HOME) && !url.pathname.includes('/vendor/tesseract/lang/');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const name of await caches.keys()) if (/^(?:eventx|eventbook)-page-/.test(name) && name !== KEPT) await caches.delete(name);   // (eventbook-: its name before 2026-12-21)
  await self.clients.claim();
})()));

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (!mine(url)) return;
  ev.respondWith((async () => {
    try {
      const res = await fetch(req);
      /* The page is one page whatever stands after its "?" (a sample, a shared list): one copy of it is kept. */
      if (res.ok && res.type === 'basic') { const copy = res.clone(); ev.waitUntil(caches.open(KEPT).then(c => c.put(req.mode === 'navigate' ? url.origin + url.pathname : req, copy)).catch(() => {})); }
      return res;
    } catch (e) {
      const kept = await caches.match(req.mode === 'navigate' ? url.origin + url.pathname : req, { cacheName: KEPT });
      if (kept) return kept;
      throw e;
    }
  })());
});

/* The page tells which of its files it loaded before this worker stood in between (the first visit):
   they are kept too, so that the next opening needs no connection. */
self.addEventListener('message', ev => {
  const urls = ev.data && ev.data.type === 'keep' && Array.isArray(ev.data.urls) ? ev.data.urls : [];
  const own = urls.filter(u => { try { return mine(new URL(u)); } catch (e) { return false; } }).slice(0, 80);
  if (own.length) ev.waitUntil(caches.open(KEPT).then(c => Promise.all(own.map(u => c.add(u).catch(() => null)))).catch(() => {}));
});
