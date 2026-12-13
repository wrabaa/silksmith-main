// Bump CACHE_NAME on every release so phones pick up the new version.
const CACHE_NAME = 'silksmith-v22';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './data.js',
  './icons.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon-180.png',
  './icons/favicon-32.png',
  './img/bg-pour.jpg',
  './img/gold_alloys.jpg',
  './img/silver_alloys.jpg',
  './img/solders.jpg',
  './img/casting_fluxes.jpg',
  './img/metal_properties.jpg',
  './img/costume_alloys.jpg',
  './img/tool_calc.jpg',
  './img/tool_karat.jpg',
  './img/tool_wire.jpg',
  './img/banner_calc.jpg',
  './img/banner_karat.jpg',
  './img/banner_wire.jpg',
  './img/banner_rolling.jpg',
  './img/banner_gold_alloys.jpg',
  './img/banner_silver_alloys.jpg',
  './img/banner_solders.jpg',
  './img/banner_casting_fluxes.jpg',
  './img/banner_metal_properties.jpg',
  './img/banner_costume_alloys.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k.indexOf('silksmith-') === 0 && k !== CACHE_NAME; })   /* 2026-12-13: only SilkSmith's OWN old copies; RISEN, QIYAM and Green Eye share this address (wrabaa.github.io) */.map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // The page itself: network first (get updates when online), cached copy when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () { return caches.match('./index.html'); })
    );
    return;
  }
  // Everything else: cache first.
  event.respondWith(
    caches.match(req).then(function (cached) {
      return cached || fetch(req);
    })
  );
});
