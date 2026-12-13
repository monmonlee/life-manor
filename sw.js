// 讓手機每次都先問網站有沒有新版（不用等 GitHub Pages 的 10 分鐘暫存）；沒網路時才用上次存下的版本。
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open("manor");
    try {
      const res = await fetch(r, { cache: "no-cache" });
      if (res.ok) c.put(r, res.clone());
      return res;
    } catch (err) {
      return (await c.match(r)) || Response.error();
    }
  })());
});
