// かいご手帳：電波がなくても開けるようにするための仕組み
const CACHE = "kaigo-techo-v3";
const CORE = ["./", "./index.html", "./app.js", "./analytics.js", "./privacy.html", "./changelog.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png",
  "./lib/html2canvas.min.js",
  "./lib/jspdf.umd.min.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isOwn = url.origin === location.origin;
  if (!isOwn) return; // このサイト以外（広告・文字フォント・計測）には一切かかわらない
  if (req.mode === "navigate" || url.pathname.endsWith("/app.js") || url.pathname.endsWith("/analytics.js")) {
    // ページ本体：新しい版を優先し、電波がなければ保存した版
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
