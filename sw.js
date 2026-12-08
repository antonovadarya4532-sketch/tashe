/* Опциональный офлайн-кеш. Работает только на HTTPS или localhost. */
const VERSION = 'tashe-ideal-mask-v2';
const CORE = [
  './', './index.html', './css/styles.css', './js/data.js', './js/recommend.js', './js/app.js',
  './manifest.webmanifest', './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png',
  './assets/berry-brownie.webp', './assets/nutrition.webp', './assets/intense-recovery.webp',
  './assets/sultans-bliss.webp', './assets/wow-hair-mask.webp'
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then((found) => found || fetch(event.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(VERSION).then((cache) => cache.put(event.request, copy));
    }
    return response;
  })));
});
