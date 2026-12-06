// Offline cache for the guide. Version and asset list are filled in by scripts/build_site.py.
const VERSION = "5c18d2672a";
const CACHE = "seichi-" + VERSION;
const ASSETS = ["./", "index.html", "app.css", "app.js", "grade.js", "data.json", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "img/1.1-1.webp", "img/1.1-2.webp", "img/1.1-3.webp", "img/1.1-4.webp", "img/1.1-5.webp", "img/1.1-6.webp", "img/1.1-7.webp", "img/1.1-8.webp", "img/1.10-1.webp", "img/1.10-2.webp", "img/1.10-3.webp", "img/1.10-4.webp", "img/1.10-5.webp", "img/1.10-6.webp", "img/1.11-1.webp", "img/1.11-2.webp", "img/1.11-3.webp", "img/1.11-4.webp", "img/1.11-5.webp", "img/1.12-1.webp", "img/1.13-1.webp", "img/1.13-2.webp", "img/1.14-1.webp", "img/1.15-1.webp", "img/1.15-2.webp", "img/1.15-3.webp", "img/1.15-4.webp", "img/1.15-5.webp", "img/1.15-6.webp", "img/1.15-7.webp", "img/1.15-8.webp", "img/1.16-1.webp", "img/1.16-2.webp", "img/1.2-1.webp", "img/1.3-1.webp", "img/1.3-2.webp", "img/1.3-3.webp", "img/1.3-4.webp", "img/1.3-5.webp", "img/1.3-6.webp", "img/1.3-7.webp", "img/1.3-8.webp", "img/1.4-1.webp", "img/1.4-2.webp", "img/1.4-3.webp", "img/1.4-4.webp", "img/1.5-1.webp", "img/1.5-2.webp", "img/1.5-3.webp", "img/1.5-4.webp", "img/1.5-5.webp", "img/1.6-1.webp", "img/1.6-2.webp", "img/1.6-3.webp", "img/1.7-1.webp", "img/1.7-2.webp", "img/1.7-3.webp", "img/1.7-4.webp", "img/1.8-1.webp", "img/1.8-2.webp", "img/1.8-3.webp", "img/1.8-4.webp", "img/1.9-1.webp", "img/1.9-2.webp", "img/2.1-1.webp", "img/2.1-2.webp", "img/2.1-3.webp", "img/2.1-4.webp", "img/2.10-1.webp", "img/2.10-2.webp", "img/2.2-1.webp", "img/2.2-2.webp", "img/2.2-3.webp", "img/2.3-1.webp", "img/2.4-1.webp", "img/2.4-2.webp", "img/2.4-3.webp", "img/2.4-4.webp", "img/2.5-1.webp", "img/2.5-2.webp", "img/2.5-3.webp", "img/2.5-4.webp", "img/2.5-5.webp", "img/2.5-6.webp", "img/2.6-1.webp", "img/2.6-2.webp", "img/2.6-3.webp", "img/2.6-4.webp", "img/2.7-1.webp", "img/2.7-2.webp", "img/2.7-3.webp", "img/2.7-4.webp", "img/2.8-1.webp", "img/2.8-2.webp", "img/2.9-1.webp", "img/2.9-2.webp", "img/2.9-3.webp", "img/2.9-4.webp", "img/3.1-1.webp", "img/3.1-2.webp", "img/3.1-3.webp", "img/3.1-4.webp", "img/3.1-5.webp", "img/3.1-6.webp", "img/3.10-1.webp", "img/3.10-2.webp", "img/3.10-3.webp", "img/3.10-4.webp", "img/3.11-1.webp", "img/3.11-2.webp", "img/3.12-1.webp", "img/3.13-1.webp", "img/3.13-2.webp", "img/3.13-3.webp", "img/3.14-1.webp", "img/3.14-2.webp", "img/3.14-3.webp", "img/3.14-4.webp", "img/3.14-5.webp", "img/3.14-6.webp", "img/3.14-7.webp", "img/3.15-1.webp", "img/3.15-2.webp", "img/3.15-3.webp", "img/3.16-1.webp", "img/3.16-2.webp", "img/3.16-3.webp", "img/3.16-4.webp", "img/3.17-1.webp", "img/3.17-2.webp", "img/3.2-1.webp", "img/3.3-1.webp", "img/3.3-2.webp", "img/3.4-1.webp", "img/3.5-1.webp", "img/3.6-1.webp", "img/3.7-1.webp", "img/3.7-2.webp", "img/3.7-3.webp", "img/3.7-4.webp", "img/3.8-1.webp", "img/3.8-2.webp", "img/3.8-3.webp", "img/3.8-4.webp", "img/3.8-5.webp", "img/3.9-1.webp", "img/3.9-2.webp", "img/3.9-3.webp", "img/4.1-1.webp", "img/4.1-2.webp", "img/4.10-1.webp", "img/4.10-2.webp", "img/4.10-3.webp", "img/4.2-1.webp", "img/4.3-1.webp", "img/4.3-2.webp", "img/4.4-1.webp", "img/4.4-2.webp", "img/4.5-1.webp", "img/4.5-2.webp", "img/4.6-1.webp", "img/4.7-1.webp", "img/4.7-2.webp", "img/4.7-3.webp", "img/4.8-1.webp", "img/4.8-2.webp", "img/4.9-1.webp", "img/5.1-1.webp", "img/5.1-2.webp", "img/5.1-3.webp", "img/5.1-4.webp", "img/5.1-5.webp", "img/5.1-6.webp", "img/5.2-1.webp", "img/5.3-1.webp", "img/5.4-1.webp", "img/5.5-1.webp", "img/5.6-1.webp", "img/5.7-1.webp", "img/5.8-1.webp", "img/5.9-1.webp", "img/6.1-1.webp", "img/6.10-1.webp", "img/6.10-2.webp", "img/6.11-1.webp", "img/6.11-2.webp", "img/6.12-1.webp", "img/6.12-2.webp", "img/6.12-3.webp", "img/6.13-1.webp", "img/6.13-2.webp", "img/6.13-3.webp", "img/6.13-4.webp", "img/6.14-1.webp", "img/6.14-2.webp", "img/6.14-3.webp", "img/6.2-1.webp", "img/6.2-10.webp", "img/6.2-11.webp", "img/6.2-12.webp", "img/6.2-13.webp", "img/6.2-14.webp", "img/6.2-15.webp", "img/6.2-2.webp", "img/6.2-3.webp", "img/6.2-4.webp", "img/6.2-5.webp", "img/6.2-6.webp", "img/6.2-7.webp", "img/6.2-8.webp", "img/6.2-9.webp", "img/6.3-1.webp", "img/6.4-1.webp", "img/6.4-10.webp", "img/6.4-11.webp", "img/6.4-2.webp", "img/6.4-3.webp", "img/6.4-4.webp", "img/6.4-5.webp", "img/6.4-6.webp", "img/6.4-7.webp", "img/6.4-8.webp", "img/6.4-9.webp", "img/6.5-1.webp", "img/6.6-1.webp", "img/6.7-1.webp", "img/6.8-1.webp", "img/6.9-1.webp", "img/6.9-2.webp", "img/6.9-3.webp", "img/6.9-4.webp", "img/6.9-5.webp", "img/7.1-1.webp", "img/7.1-2.webp", "img/7.2-1.webp", "img/7.3-1.webp", "img/7.3-2.webp", "img/7.3-3.webp", "img/7.3-4.webp", "img/7.4-1.webp", "img/7.4-2.webp", "img/7.4-3.webp", "img/7.5-1.webp", "img/7.5-2.webp", "img/7.5-3.webp", "img/7.5-4.webp", "img/7.6-1.webp", "img/7.7-1.webp", "img/7.7-2.webp", "img/7.7-3.webp", "img/7.7-4.webp", "img/7.7-5.webp", "img/7.7-6.webp", "img/7.7-7.webp", "img/7.7-8.webp", "img/7.8-1.webp", "img/7.8-2.webp", "img/7.8-3.webp", "img/7.8-4.webp", "img/7.8-5.webp", "img/7.8-6.webp", "img/7.8-7.webp", "img/7.9-1.webp", "img/7.9-2.webp", "img/8.1-1.webp", "img/8.1-2.webp", "img/8.1-3.webp", "img/8.2-1.webp", "img/8.2-2.webp", "img/8.3-1.webp", "img/8.4-1.webp", "img/8.4-2.webp", "img/8.4-3.webp", "img/8.5-1.webp", "img/8.5-2.webp", "img/8.5-3.webp", "img/8.5-4.webp", "img/8.6-1.webp", "img/8.6-2.webp", "img/8.7-1.webp", "img/8.7-2.webp", "img/9.1-1.webp", "img/9.1-2.webp", "img/9.1-3.webp", "img/9.1-4.webp", "img/9.10-1.webp", "img/9.11-1.webp", "img/9.12-1.webp", "img/9.13-1.webp", "img/9.13-2.webp", "img/9.14-1.webp", "img/9.15-1.webp", "img/9.16-1.webp", "img/9.16-2.webp", "img/9.16-3.webp", "img/9.16-4.webp", "img/9.16-5.webp", "img/9.17-1.webp", "img/9.2-1.webp", "img/9.3-1.webp", "img/9.3-2.webp", "img/9.3-3.webp", "img/9.3-4.webp", "img/9.4-1.webp", "img/9.4-2.webp", "img/9.4-3.webp", "img/9.4-4.webp", "img/9.5-1.webp", "img/9.5-2.webp", "img/9.5-3.webp", "img/9.5-4.webp", "img/9.5-5.webp", "img/9.5-6.webp", "img/9.6-1.webp", "img/9.7-1.webp", "img/9.7-2.webp", "img/9.8-1.webp", "img/9.9-1.webp", "maps/r1.webp", "maps/r1_detail.webp", "maps/r2.webp", "maps/r3.webp", "maps/r4.webp", "maps/r5.webp", "maps/r6.webp", "maps/r7.webp", "maps/r7_detail.webp", "maps/r8.webp", "maps/r8_detail.webp", "maps/r9.webp", "thumb/1.1.webp", "thumb/1.10.webp", "thumb/1.11.webp", "thumb/1.12.webp", "thumb/1.13.webp", "thumb/1.14.webp", "thumb/1.15.webp", "thumb/1.16.webp", "thumb/1.2.webp", "thumb/1.3.webp", "thumb/1.4.webp", "thumb/1.5.webp", "thumb/1.6.webp", "thumb/1.7.webp", "thumb/1.8.webp", "thumb/1.9.webp", "thumb/2.1.webp", "thumb/2.10.webp", "thumb/2.2.webp", "thumb/2.3.webp", "thumb/2.4.webp", "thumb/2.5.webp", "thumb/2.6.webp", "thumb/2.7.webp", "thumb/2.8.webp", "thumb/2.9.webp", "thumb/3.1.webp", "thumb/3.10.webp", "thumb/3.11.webp", "thumb/3.12.webp", "thumb/3.13.webp", "thumb/3.14.webp", "thumb/3.15.webp", "thumb/3.16.webp", "thumb/3.17.webp", "thumb/3.2.webp", "thumb/3.3.webp", "thumb/3.4.webp", "thumb/3.5.webp", "thumb/3.6.webp", "thumb/3.7.webp", "thumb/3.8.webp", "thumb/3.9.webp", "thumb/4.1.webp", "thumb/4.10.webp", "thumb/4.2.webp", "thumb/4.3.webp", "thumb/4.4.webp", "thumb/4.5.webp", "thumb/4.6.webp", "thumb/4.7.webp", "thumb/4.8.webp", "thumb/4.9.webp", "thumb/5.1.webp", "thumb/5.2.webp", "thumb/5.3.webp", "thumb/5.4.webp", "thumb/5.5.webp", "thumb/5.6.webp", "thumb/5.7.webp", "thumb/5.8.webp", "thumb/5.9.webp", "thumb/6.1.webp", "thumb/6.10.webp", "thumb/6.11.webp", "thumb/6.12.webp", "thumb/6.13.webp", "thumb/6.14.webp", "thumb/6.2.webp", "thumb/6.3.webp", "thumb/6.4.webp", "thumb/6.5.webp", "thumb/6.6.webp", "thumb/6.7.webp", "thumb/6.8.webp", "thumb/6.9.webp", "thumb/7.1.webp", "thumb/7.2.webp", "thumb/7.3.webp", "thumb/7.4.webp", "thumb/7.5.webp", "thumb/7.6.webp", "thumb/7.7.webp", "thumb/7.8.webp", "thumb/7.9.webp", "thumb/8.1.webp", "thumb/8.2.webp", "thumb/8.3.webp", "thumb/8.4.webp", "thumb/8.5.webp", "thumb/8.6.webp", "thumb/8.7.webp", "thumb/9.1.webp", "thumb/9.10.webp", "thumb/9.11.webp", "thumb/9.12.webp", "thumb/9.13.webp", "thumb/9.14.webp", "thumb/9.15.webp", "thumb/9.16.webp", "thumb/9.17.webp", "thumb/9.2.webp", "thumb/9.3.webp", "thumb/9.4.webp", "thumb/9.5.webp", "thumb/9.6.webp", "thumb/9.7.webp", "thumb/9.8.webp", "thumb/9.9.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // file names are reused across versions (e.g. img/2.6-1.webp after renumbering), so always refetch
    const todo = [...ASSETS];
    const worker = async () => {
      while (todo.length) {
        const a = todo.shift();
        if (await c.match(a)) continue;
        try {
          const r = await fetch(a, { cache: "no-cache" });
          if (r.ok) await c.put(a, r);
        } catch (err) { /* retried lazily on first use */ }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("seichi-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true }) ||
      (req.mode === "navigate" ? await c.match("./") || await c.match("index.html") : null);
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      return new Response("offline", { status: 503 });
    }
  })());
});

self.addEventListener("message", async (e) => {
  if (e.data && e.data.type === "status") {
    const c = await caches.open(CACHE);
    const keys = await c.keys();
    e.source.postMessage({ type: "status", version: VERSION, total: ASSETS.length, cached: Math.min(keys.length, ASSETS.length) });
  }
});
