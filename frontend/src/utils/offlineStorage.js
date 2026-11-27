const DB_NAME = 'slims_tv_offline_db';
const DB_VERSION = 1;
const STORE_NAME = 'snapshots';
const LS_FALLBACK_KEY = 'slims_tv_last_snapshot_v1';

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveOfflineState(key, data) {
  const record = { key, data, savedAt: new Date().toISOString() };
  try {
    localStorage.setItem(`${LS_FALLBACK_KEY}:${key}`, JSON.stringify(record));
  } catch (_) {
    // Ignore storage quota errors
  }

  try {
    const db = await openOfflineDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {
    // localStorage fallback already succeeded
  }
}

export async function loadOfflineState(key) {
  try {
    const db = await openOfflineDb();
    const result = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result?.data) return result;
  } catch (_) {
    // Fall back to localStorage
  }

  try {
    const raw = localStorage.getItem(`${LS_FALLBACK_KEY}:${key}`);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}
