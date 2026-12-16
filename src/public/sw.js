const VERSION = 'storyshare-pwa-v4';
const BASE_PATH = new URL(self.registration.scope).pathname;
const urlAtScope = (path = '') => new URL(path, self.registration.scope).toString();
const APP_SHELL_CACHE = `${VERSION}-shell`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const STORY_CACHE = `${VERSION}-stories`;
const APP_SHELL = [
  urlAtScope(),
  urlAtScope('index.html'),
  urlAtScope('manifest.webmanifest'),
  urlAtScope('favicon.png'),
  urlAtScope('icons/icon-192.png'),
  urlAtScope('icons/icon-512.png'),
  urlAtScope('images/logo.png'),
];

async function cacheAppShell() {
  const cache = await caches.open(APP_SHELL_CACHE);
  await cache.addAll(APP_SHELL);
  const indexResponse = await fetch(urlAtScope('index.html'));
  const html = await indexResponse.text();
  const buildAssets = [...html.matchAll(/(?:src|href)="([^"#?]+)"/g)]
    .map((match) => match[1])
    .filter((asset) => asset.includes('/assets/'))
    .map((asset) => new URL(asset, self.location.origin).toString());
  await cache.addAll(buildAssets);
}

self.addEventListener('install', (event) => {
  event.waitUntil(cacheAppShell());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('storyshare-') && !key.startsWith(VERSION))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw new Error('offline');
  }
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (response.ok) {
        const cache = await caches.open(RUNTIME_CACHE);
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);
  const response = await network;
  return cached || response || new Response('', { status: 503, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const isStoryList = request.method === 'GET' && url.pathname === '/v1/stories';

  if (isStoryList) {
    event.respondWith(
      networkFirst(request, STORY_CACHE).catch(
        () =>
          new Response(JSON.stringify({ error: true, message: 'Cerita belum tersimpan untuk offline.', listStory: [] }), {
            headers: { 'Content-Type': 'application/json' },
          })
      )
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      networkFirst(request, RUNTIME_CACHE).catch(async () => {
        return (await caches.match(urlAtScope('index.html'))) || (await caches.match(urlAtScope()));
      })
    );
    return;
  }

  if (request.method === 'GET' && url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(request));
  }
});

function readPushPayload(event) {
  if (!event.data) return {};
  try {
    return event.data.json();
  } catch {
    return { body: event.data.text() };
  }
}

self.addEventListener('push', (event) => {
  const payload = readPushPayload(event);
  const options = payload.options || {};
  const story = payload.story || payload.data?.story || payload;
  const storyId = payload.storyId || payload.id || payload.data?.storyId || story.id;
  const url = storyId ? `${BASE_PATH}#/story/${storyId}` : `${BASE_PATH}#/`;

  event.waitUntil(
    self.registration.showNotification(payload.title || options.title || 'Cerita baru di StoryShare', {
      body: options.body || payload.body || story.description || 'Ada cerita baru untuk kamu baca.',
      icon: options.icon || story.photoUrl || urlAtScope('icons/icon-192.png'),
      badge: urlAtScope('icons/icon-192.png'),
      image: options.image || story.photoUrl,
      data: { url, storyId },
      actions: [{ action: 'open-story', title: 'Buka cerita' }],
      tag: storyId || 'storyshare-story',
      renotify: Boolean(storyId),
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || `${BASE_PATH}#/`, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((client) => client.url.startsWith(self.location.origin));
      if (existing) {
        existing.postMessage({ type: 'NAVIGATE', url: targetUrl });
        return existing.focus();
      }
      return self.clients.openWindow(targetUrl);
    })
  );
});

function openStoryDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('storyshare-pwa', 1);
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });
}

async function syncQueuedStories() {
  const db = await openStoryDatabase();
  const pendingStories = await new Promise((resolve, reject) => {
    const request = db.transaction('pending-stories', 'readonly').objectStore('pending-stories').getAll();
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });
  let sent = 0;

  for (const story of pendingStories) {
    if (!story.token) continue;
    const body = new FormData();
    body.append('description', story.description);
    body.append('photo', story.photo, story.photoName || 'cerita-offline.jpg');
    body.append('lat', String(story.lat));
    body.append('lon', String(story.lon));

    try {
      const response = await fetch('https://story-api.dicoding.dev/v1/stories', {
        method: 'POST',
        headers: { Authorization: `Bearer ${story.token}` },
        body,
      });
      if (!response.ok) break;
      await new Promise((resolve, reject) => {
        const request = db.transaction('pending-stories', 'readwrite').objectStore('pending-stories').delete(story.id);
        request.addEventListener('success', resolve);
        request.addEventListener('error', () => reject(request.error));
      });
      sent += 1;
    } catch {
      break;
    }
  }
  db.close();

  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  clients.forEach((client) => client.postMessage({ type: 'BACKGROUND_SYNC_COMPLETE', sent }));
}

self.addEventListener('sync', (event) => {
  if (event.tag === 'storyshare-upload') event.waitUntil(syncQueuedStories());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
