/* ============================================
   main.js
   Punto de entrada de la aplicación.
   Hidrata el almacenamiento (IndexedDB), baja la
   sesión y los datos desde el servidor si hay backend,
   y escucha los cambios de hash delegando en el router.
   ============================================ */

import { render } from './router.js';
import { seedUsers, initStorage, currentUser } from './store.js';
import { arrancarSincronia } from './sync.js';
import { applyPrefs } from './theme.js';

async function boot() {
  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('NurseCore offline: no se pudo registrar el Service Worker.', error);
    });
  }
  try {
    await initStorage();
  } catch (e) {
    console.warn('initStorage fallback:', e);
  }

  try {
    applyPrefs();
  } catch (e) {
    console.error('applyPrefs error:', e);
  }

  try {
    /* Con servidor, las cuentas y los datos viven en MySQL; las cuentas
       demo locales solo se siembran cuando la app va sin backend. */
    if (!(await arrancarSincronia())) seedUsers();
  } catch (e) {
    console.error('arranque de datos:', e);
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
