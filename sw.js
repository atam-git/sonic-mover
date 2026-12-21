// Service worker. Makes the app installable and lets it open offline.
// Strategy: network first for our own files (a new deploy shows up on the next load, no stale code), cache as the fallback.
const CACHE = "sonic-mover-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./css/tokens.css", "./css/base.css", "./css/components.css", "./css/screens.css",
  "./assets/img/logo-white.png", "./assets/img/logo-color.png", "./assets/img/logo-dark.png", "./assets/img/mark-white.png", "./assets/img/mark-color.png", "./assets/img/sonic-logo.png", "./assets/img/avatar.svg",
  "./assets/icons/icon-192.png", "./assets/icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
