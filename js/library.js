/* ============================================
   library.js
   Vista unificada del contenido de la biblioteca:
   dataset base + entradas extra + entradas
   personalizadas del usuario.
   ============================================ */

import { LIBRARY } from './data/library-data.js';
import { EXTRA } from './data/library-extra.js';
import { getCustomEntries } from './store.js';

export function allEntries() {
  return [...LIBRARY, ...EXTRA, ...getCustomEntries()];
}

export function getEntry(id) {
  return allEntries().find((e) => e.id === id) || null;
}

function textOf(entry) {
  const parts = [entry.title, entry.code];
  if (Array.isArray(entry.tags)) parts.push(...entry.tags);
  if (Array.isArray(entry.meta)) parts.push(...entry.meta.map((m) => m.join(' ')));
  if (Array.isArray(entry.sections)) {
    entry.sections.forEach((s) => parts.push(s.h, s.p));
  }
  return parts.join(' ').toLowerCase();
}

export function searchLibrary(query, type = 'all') {
  const q = (query || '').trim().toLowerCase();
  const pool = type === 'all' ? allEntries() : allEntries().filter((e) => e.type === type);
  if (!q) return pool;
  return pool.filter((e) => textOf(e).includes(q));
}

export function matchesQuery(entry, query) {
  const q = (query || '').trim().toLowerCase();
  return !q || textOf(entry).includes(q);
}
