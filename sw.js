// Delitto a Villa Corvo — service worker: rende il gioco installabile e giocabile anche senza internet.
// Cambia VERSIONE ogni volta che pubblichi modifiche, così telefoni e PC scaricano i file nuovi.
const VERSIONE = 'vc-v5';
const FILE = [
  './', './index.html', './manifest.webmanifest', './lib/peerjs.min.js', './lib/ponte.js',
  './fonts/limelight-latin.woff2', './fonts/limelight-latin-ext.woff2',
  './fonts/manrope-latin.woff2', './fonts/manrope-latin-ext.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('vc-') && k !== VERSIONE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Prima la rete (così vedi sempre l'ultima versione), la cache solo se sei offline.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSIONE).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
