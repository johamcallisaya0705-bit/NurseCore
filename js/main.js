/* ============================================
   main.js
   Punto de entrada de la aplicación.
   Hidrata el almacenamiento (IndexedDB) antes de
   renderizar, y escucha los cambios de hash
   delegando en el router.
   ============================================ */

import { render } from './router.js';
import { seedUsers, initStorage, currentUser } from './store.js';
import { applyPrefs } from './theme.js';

async function boot() {
  try {
    await initStorage();
  } catch (e) {
    console.warn('initStorage fallback:', e);
  }

  try {
    seedUsers();
    applyPrefs();
  } catch (e) {
    console.error('seed/applyPrefs error:', e);
  }

  window.addEventListener('hashchange', render);

  if (!window.location.hash) {
    try {
      const session = currentUser();
      window.location.hash = session ? '/inicio' : '/login';
      return;
    } catch {
      window.location.hash = '/login';
      return;
    }
  }
  render();
}

boot();

if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const dataset = document.documentElement.dataset;
    if (dataset.themePreference === 'auto') {
      dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  });
}
