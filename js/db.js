/* ============================================
   db.js
   Capa de persistencia sobre IndexedDB.
   Mantiene un cache en memoria para que store.js
   siga siendo síncrono, y sincroniza las escrituras
   a IndexedDB de forma asíncrona.

   Estructura: una sola base con un object store
   "kv" (clave -> valor JSON) para simplificar la
   migración desde localStorage (mismas claves).
   ============================================ */

const DB_NAME = 'NurseCore'; // nombre interno (no cambiar: preserva IndexedDB local)
const DB_VERSION = 1;
const STORE = 'kv';

let dbPromise = null;
let db = null;
const cache = new Map();

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
    };
    req.onsuccess = () => {
      db = req.result;
      db.onversionchange = () => db && db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB bloqueada'));
  });
  return dbPromise;
}

function tx(mode, fn) {
  return open().then(
    (d) =>
      new Promise((resolve, reject) => {
        const t = d.transaction(STORE, mode);
        const store = t.objectStore(STORE);
        const out = fn(store);
        t.oncomplete = () => resolve(out);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      })
  );
}

export function isSupported() {
  return typeof indexedDB !== 'undefined';
}

/* ---------- Lectura ---------- */

export async function getAll() {
  if (!isSupported()) return {};
  return tx('readonly', (store) => {
    const out = {};
    return new Promise((resolve, reject) => {
      const req = store.openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (c) {
          out[c.key] = c.value;
          c.continue();
        } else {
          resolve(out);
        }
      };
      req.onerror = () => reject(req.error);
    });
  }).catch(() => ({}));
}

/* ---------- Escritura ---------- */

function setRaw(key, value) {
  cache.set(key, value);
  if (!isSupported()) return Promise.resolve();
  // fuego-y-olvido con manejo de errores
  return tx('readwrite', (store) => store.put(value, key)).catch(() => {});
}

function delRaw(key) {
  cache.delete(key);
  if (!isSupported()) return Promise.resolve();
  return tx('readwrite', (store) => store.delete(key)).catch(() => {});
}

export function clearAll() {
  cache.clear();
  if (!isSupported()) return Promise.resolve();
  return tx('readwrite', (store) => store.clear()).catch(() => {});
}

/* ---------- Cache (API síncrona compatible) ---------- */

export function getCache(key, fallback = null) {
  return cache.has(key) ? cache.get(key) : fallback;
}

export function setCache(key, value) {
  cache.set(key, value);
  return value;
}

/* ---------- Sincronización batch ---------- */

export async function hydrate() {
  if (!isSupported()) return;
  const data = await getAll();
  Object.entries(data).forEach(([k, v]) => cache.set(k, v));
}

export function setSync(key, value) {
  setRaw(key, value);
}

export function delSync(key) {
  delRaw(key);
}

/* ---------- Backup / restauración ---------- */

export function snapshot() {
  return Object.fromEntries(cache.entries());
}

export function restore(entries) {
  cache.clear();
  Object.entries(entries || {}).forEach(([k, v]) => cache.set(k, v));
  if (!isSupported()) return Promise.resolve();
  return tx('readwrite', (store) => {
    store.clear();
    Object.entries(entries || {}).forEach(([k, v]) => store.put(v, k));
  }).catch(() => {});
}


