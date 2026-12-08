// Service worker: permite instalar la app, abrirla sin conexión y recibir notificaciones.
const CACHE = "mis-decimos-v3";
const ARCHIVOS = ["./", "index.html", "config.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/badge.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Archivos propios: primero la red (para tener siempre la última versión) y, sin conexión, la copia guardada.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      const copia = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))),
  );
});

self.addEventListener("push", (e) => {
  let datos = {};
  try { datos = e.data ? e.data.json() : {}; } catch { datos = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(datos.title || "Mis décimos", {
    body: datos.body || "",
    tag: datos.tag,
    renotify: !!datos.tag,
    icon: "icons/icon-192.png",
    badge: "icons/badge.png",
    data: { url: self.registration.scope },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ventanas) => {
    for (const v of ventanas) if (v.url.startsWith(self.registration.scope) && "focus" in v) return v.focus();
    return self.clients.openWindow(e.notification.data?.url || "./");
  }));
});
