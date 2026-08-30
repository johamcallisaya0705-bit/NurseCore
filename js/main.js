/* ============================================
   main.js
   Punto de entrada de la aplicación.
   Escucha los cambios de hash y delega en el
   router la renderización de cada vista.
   ============================================ */

import { render } from './router.js';
import { seedUsers } from './store.js';
import { applyPrefs } from './theme.js';

seedUsers();
applyPrefs();

window.addEventListener('hashchange', render);
render();

if (window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const dataset = document.documentElement.dataset;
    if (dataset.themePreference === 'auto') {
      dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  });
}