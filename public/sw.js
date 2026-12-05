// Offline support. Strategy: stale-while-revalidate for same-origin GET requests,
// so the game starts instantly (and offline) and picks up updates on the next visit.
// Bump VERSION to drop every old cache.
const PREFIX = 'cat-catch-'; // other apps may share the origin (GitHub Pages)
const VERSION = `${PREFIX}v1`;

// Paths are relative to this file, so the game also works from a sub-folder.
// Hashed build files (assets/*.js, *.css) are found in the HTML during install.
const SHELL = [
  './',
  './manifest.webmanifest',
  './assets/sprites/cat.png',
  './assets/sprites/items.png',
  './icons/icon-192.png',
  './icons/favicon-32.png',
];

// The page loads its hashed JS and CSS before this worker controls it, so read their
// names from the built HTML and cache them too: one visit is enough to play offline.
async function precache() {
  const cache = await caches.open(VERSION);
  await cache.addAll(SHELL);
  const html = await (await fetch('./')).text();
  await cache.addAll([...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((match) => match[1]));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== VERSION).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

async function fetchAndStore(request) {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(VERSION);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  // ignoreVary: module scripts send Origin, the precached copies did not (servers send Vary: Origin).
  const cached = caches.open(VERSION).then((cache) => cache.match(request, { ignoreVary: true }));
  const network = fetchAndStore(request);
  // Keep the worker alive while the cache refreshes; offline failures are expected.
  event.waitUntil(network.catch(() => {}));
  event.respondWith(cached.then((response) => response ?? network));
});
