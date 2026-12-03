// Tiny IndexedDB wrapper. Everything lives on the device; nothing is uploaded.
import { currentProfile, dbNameFor } from './profiles.js';
// Each device profile has its own database.
const DB_NAME = dbNameFor(currentProfile().id);
const DB_VERSION = 2;
export const STORES = ['garages', 'vehicles', 'outfits', 'photos', 'wishlist'];

let dbPromise;
function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      for (const s of STORES) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function run(store, mode, fn) {
  return open().then(d => new Promise((resolve, reject) => {
    const tx = d.transaction(store, mode);
    const os = tx.objectStore(store);
    let result;
    const r = fn(os);
    if (r) r.onsuccess = () => { result = r.result; };
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }));
}

export const db = {
  all: store => run(store, 'readonly', os => os.getAll()),
  get: (store, id) => run(store, 'readonly', os => os.get(id)),
  put: (store, obj) => run(store, 'readwrite', os => os.put(obj)),
  del: (store, id) => run(store, 'readwrite', os => os.delete(id)),
  putMany: (store, list) => run(store, 'readwrite', os => { for (const o of list) os.put(o); }),
  delMany: (store, ids) => run(store, 'readwrite', os => { for (const id of ids) os.delete(id); }),
};

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
