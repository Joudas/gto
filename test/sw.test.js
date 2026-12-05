// Runs public/sw.js against a fake service worker global, so its caching rules are tested
// without a browser.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const ORIGIN = 'https://example.github.io';
const SOURCE = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

function fakeCaches() {
  const stores = new Map();
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    return {
      addAll: async (urls) => urls.forEach((u) => store.set(new URL(u, `${ORIGIN}/cat-catch/`).href, `cached:${u}`)),
      put: async (req, res) => store.set(req.url ?? req, res),
      match: async (req, options) => (req.origin && !options?.ignoreVary ? undefined : store.get(req.url ?? req)),
    };
  };
  return {
    stores,
    open,
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    match: async (req) => {
      for (const store of stores.values()) if (store.has(req.url ?? req)) return store.get(req.url ?? req);
      return undefined;
    },
  };
}

async function loadWorker({ network }) {
  const listeners = {};
  const caches = fakeCaches();
  const self = {
    location: { href: `${ORIGIN}/cat-catch/sw.js`, origin: ORIGIN },
    addEventListener: (type, fn) => (listeners[type] = fn),
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
  };
  const worker = { listeners, caches, fetch: vi.fn(network) };
  // A classic worker script has no exports: run it with its globals passed in.
  new Function('self', 'caches', 'fetch', 'URL', SOURCE)(self, caches, (...args) => worker.fetch(...args), URL);
  return worker;
}

/** Dispatches an event the way a browser does: handlers call waitUntil / respondWith. */
async function dispatch(listener, data = {}) {
  const pending = [];
  let response;
  listener({
    ...data,
    waitUntil: (p) => pending.push(p),
    respondWith: (p) => (response = p),
  });
  await Promise.all(pending);
  return response === undefined ? undefined : await response;
}

const request = (path, method = 'GET') => ({ url: new URL(path, `${ORIGIN}/cat-catch/`).href, method });
const ok = (body) => ({ ok: true, body, clone: () => ok(body), text: async () => body });

describe('service worker', () => {
  let worker;

  beforeEach(async () => {
    worker = await loadWorker({ network: async (req) => ok(`network:${req.url ?? req}`) });
  });

  it('caches the app shell on install', async () => {
    await dispatch(worker.listeners.install);
    const [store] = worker.caches.stores.values();
    expect([...store.keys()]).toContain(`${ORIGIN}/cat-catch/`);
    expect([...store.keys()]).toContain(`${ORIGIN}/cat-catch/manifest.webmanifest`);
  });

  it('serves a cached response and refreshes it in the background', async () => {
    await dispatch(worker.listeners.install);
    const res = await dispatch(worker.listeners.fetch, { request: request('./') });
    expect(res).toBe('cached:./');
    await new Promise((r) => setTimeout(r, 0));
    expect(worker.fetch).toHaveBeenCalled();
  });

  it('fetches and caches files it has not seen yet', async () => {
    const res = await dispatch(worker.listeners.fetch, { request: request('assets/index-abc.js') });
    expect(res.body).toBe(`network:${ORIGIN}/cat-catch/assets/index-abc.js`);
    const again = await worker.caches.match(request('assets/index-abc.js'));
    expect(again).toBeDefined();
  });

  it('falls back to the cache when offline', async () => {
    await dispatch(worker.listeners.install);
    worker.fetch = vi.fn(async () => {
      throw new Error('offline');
    });
    const res = await dispatch(worker.listeners.fetch, { request: request('./') });
    expect(res).toBe('cached:./');
  });

  it('ignores non-GET and cross-origin requests', async () => {
    expect(await dispatch(worker.listeners.fetch, { request: request('./', 'POST') })).toBeUndefined();
    expect(await dispatch(worker.listeners.fetch, { request: { url: 'https://other.site/x.js', method: 'GET' } })).toBeUndefined();
  });

  it('deletes caches from older versions on activate', async () => {
    await worker.caches.open('cat-catch-old');
    await dispatch(worker.listeners.install);
    await dispatch(worker.listeners.activate);
    expect(await worker.caches.keys()).not.toContain('cat-catch-old');
    expect((await worker.caches.keys()).length).toBe(1);
  });

  it('leaves caches of other apps on the same origin alone', async () => {
    await worker.caches.open('other-app-v1');
    await dispatch(worker.listeners.activate);
    expect(await worker.caches.keys()).toContain('other-app-v1');
  });

  it('caches the hashed build files on install, so one visit is enough to play offline', async () => {
    const html = '<script type="module" src="./assets/index-abc.js"></script><link href="./assets/index-def.css">';
    worker = await loadWorker({ network: async () => ok(html) });
    await dispatch(worker.listeners.install);
    expect(await worker.caches.match(request('assets/index-abc.js'))).toBeDefined();
    expect(await worker.caches.match(request('assets/index-def.css'))).toBeDefined();
  });

  it('serves module scripts offline even when the server sends Vary: Origin', async () => {
    await dispatch(worker.listeners.install);
    worker.fetch = vi.fn(async () => {
      throw new Error('offline');
    });
    const res = await dispatch(worker.listeners.fetch, { request: { ...request('./'), origin: ORIGIN } });
    expect(res).toBe('cached:./');
  });
});
