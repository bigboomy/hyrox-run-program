// Offline helper: checks GitHub for the latest version first (skipping the browser's 10-minute saved copy).
// With no signal, or a connection too slow to answer in 3 seconds, it opens the last saved copy instead.
// On every push: raise the number here AND in index.html (app.js?v=N), so a page never runs with an older app.js.
const CACHE = "hyrox-run-v17", WAIT = 3000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const saved = () => caches.match(req).then(hit => hit || (req.mode === "navigate" ? caches.match("./") : undefined));
  const fresh = fetch(req, { cache: "no-cache" }).then(async res => {
    if (res.ok) { const c = await caches.open(CACHE); await c.put(req, res.clone()); }   // an error page never replaces a good copy
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));   // a slow download still finishes and is ready for next time
  // app.js?v=N is made for this page, so its saved copy is safe to use almost at once
  const wait = new URL(req.url).searchParams.has("v") ? 500 : WAIT;
  const slow = new Promise(done => setTimeout(done, wait)).then(saved);
  e.respondWith(
    Promise.race([fresh.catch(() => null), slow.then(hit => hit || fresh)])
      .then(async res => res && res.ok ? res : (await saved()) || res || Response.error())
      .catch(async () => (await saved()) || Response.error())
  );
});
