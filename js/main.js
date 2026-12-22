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
import { NurseCorumLogoBlock, initNurseCorumLogo } from './components/nursecorum-logo.js';

function showSplash() {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div');
  el.className = 'nc-splash';
  el.setAttribute('aria-label', 'Cargando NurseCorum');
  el.innerHTML = `<div class="nc-splash__inner">${NurseCorumLogoBlock({ animate: !reduce, showWordmark: true, size: 'lg', showReplay: false })}</div>`;
  document.body.appendChild(el);
  initNurseCorumLogo(el);

  const duration = reduce ? 350 : 2400;
  return new Promise((resolve) => {
    window.setTimeout(() => {
      el.classList.add('is-hiding');
      window.setTimeout(() => {
        el.remove();
        resolve();
      }, 460);
    }, duration);
  });
}

async function boot() {
  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    const isViteDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
    if (isViteDev) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister().catch(() => {}));
      }).catch(() => {});
    } else {
      navigator.serviceWorker.register('/sw.js').catch((error) => {
        console.warn('NurseCorum offline: no se pudo registrar el Service Worker.', error);
      });
    }
  }
  const splash = showSplash();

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

  // Espera a que termine la animación de intro antes de mostrar la app.
  await splash;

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

