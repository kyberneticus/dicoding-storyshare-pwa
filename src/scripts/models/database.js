const DB_NAME = 'storyshare-pwa';
const DB_VERSION = 1;
const SAVED_STORE = 'saved-stories';
const PENDING_STORE = 'pending-stories';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.addEventListener('upgradeneeded', () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SAVED_STORE)) {
        const saved = db.createObjectStore(SAVED_STORE, { keyPath: 'id' });
        saved.createIndex('savedAt', 'savedAt');
      }
      if (!db.objectStoreNames.contains(PENDING_STORE)) {
        const pending = db.createObjectStore(PENDING_STORE, { keyPath: 'id' });
        pending.createIndex('createdAt', 'createdAt');
      }
    });
    request.addEventListener('success', () => resolve(request.result));
    request.addEventListener('error', () => reject(request.error));
  });
}

async function withStore(storeName, mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = operation(store);
    request?.addEventListener('success', () => resolve(request.result));
    request?.addEventListener('error', () => reject(request.error));
    transaction.addEventListener('abort', () => reject(transaction.error));
    transaction.addEventListener('complete', () => db.close());
  });
}

async function downloadStoryPhoto(photoUrl) {
  if (!photoUrl) return null;
  try {
    const response = await fetch(photoUrl);
    return response.ok ? response.blob() : null;
  } catch {
    return null;
  }
}

export async function saveStory(story) {
  await withStore(SAVED_STORE, 'readwrite', (store) =>
    store.put({ ...story, savedAt: new Date().toISOString() })
  );

  if (!story.photoBlob) {
    downloadStoryPhoto(story.photoUrl)
      .then((photoBlob) => (photoBlob ? cacheSavedStoryPhoto(story.id, photoBlob) : null))
      .catch(() => {});
  }
}

export async function cacheSavedStoryPhoto(id, photoBlob) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SAVED_STORE, 'readwrite');
    const store = transaction.objectStore(SAVED_STORE);
    const request = store.get(id);

    request.addEventListener('success', () => {
      if (request.result) store.put({ ...request.result, photoBlob });
    });
    request.addEventListener('error', () => reject(request.error));
    transaction.addEventListener('abort', () => reject(transaction.error));
    transaction.addEventListener('complete', () => {
      db.close();
      resolve();
    });
  });
}

export async function getSavedStories() {
  const records = await withStore(SAVED_STORE, 'readonly', (store) => store.getAll());
  return records.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
}

export async function isStorySaved(id) {
  const story = await withStore(SAVED_STORE, 'readonly', (store) => store.get(id));
  return Boolean(story);
}

export async function deleteSavedStory(id) {
  return withStore(SAVED_STORE, 'readwrite', (store) => store.delete(id));
}

export async function queueStory({ description, photo, lat, lon, token }) {
  const id = crypto.randomUUID();
  await withStore(PENDING_STORE, 'readwrite', (store) =>
    store.put({
      id,
      description,
      photo,
      photoName: photo.name || 'cerita-offline.jpg',
      photoType: photo.type || 'image/jpeg',
      lat,
      lon,
      token,
      createdAt: new Date().toISOString(),
    })
  );
  return id;
}

export async function getPendingStories() {
  const records = await withStore(PENDING_STORE, 'readonly', (store) => store.getAll());
  return records.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export async function deletePendingStory(id) {
  return withStore(PENDING_STORE, 'readwrite', (store) => store.delete(id));
}

export async function getPendingStoryCount() {
  return withStore(PENDING_STORE, 'readonly', (store) => store.count());
}
