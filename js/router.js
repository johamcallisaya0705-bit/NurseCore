/* ============================================
   router.js
   App shell (sidebar + topbar), navegación por
   hash y montaje de vistas. También gestiona la
   guardia de sesión y la búsqueda rápida global.
   ============================================ */

import { currentUser, logout, rolLabel } from './store.js';
import { searchLibrary, getEntry } from './library.js';
import { notify } from './toast.js';

import * as loginView from './views/login.js';
import * as dashboardView from './views/dashboard.js';
import * as bibliotecaView from './views/biblioteca.js';
import * as signosVitalesView from './views/signos-vitales.js';
import * as sobreNosotrosView from './views/sobre-nosotros.js';

const AUTH_ROUTES = new Set(['/inicio', '/biblioteca', '/biblioteca/ver', '/signos-vitales', '/sobre-nosotros']);

let currentRoute = null;
let currentCleanup = null;
let currentShell = false;

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#/, '') || '/inicio';
  const segs = raw.split('/').filter(Boolean);
  if (!segs.length) return { path: '/inicio', params: {} };
  const first = `/${segs[0]}`;
  if (first === '/biblioteca' && segs[1] === 'ver') {
    return { path: '/biblioteca/ver', params: { id: segs[2] || '' } };
  }
  return { path: first, params: {} };
}

function resolveView(route) {
  const map = {
    '/inicio': dashboardView,
    '/biblioteca': bibliotecaView,
    '/biblioteca/ver': bibliotecaView,
    '/signos-vitales': signosVitalesView,
    '/sobre-nosotros': sobreNosotrosView,
    '/login': loginView,
  };
  return map[route.path] || null;
}

export function navigate(hash) {
  if (window.location.hash === `#${hash}`) {
    render();
  } else {
    window.location.hash = hash;
  }
}

export function render() {
  const { path, params } = parseHash();
  const user = currentUser();
  const view = resolveView({ path });

  /* Guardia de sesión */
  if (AUTH_ROUTES.has(path) && !user) {
    window.location.hash = '/login';
    return;
  }
  if (path === '/login' && user) {
    window.location.hash = '/inicio';
    return;
  }
  if (!view) {
    window.location.hash = user ? '/inicio' : '/login';
    return;
  }

  if (currentCleanup) {
    try {
      currentCleanup();
    } catch (e) {
      console.error(e);
    }
    currentCleanup = null;
  }

  const app = document.getElementById('app');

  /* Shell completa para "Sobre nosotros", shell de app para el resto */
  if (path === '/sobre-nosotros' && user) {
    app.className = 'app app--fullscreen';
    app.innerHTML = '';
    const container = document.createElement('div');
    container.id = 'fs-view';
    app.appendChild(container);
    currentShell = false;
    currentCleanup = view.render(container);
  } else if (path === '/login' && !user) {
    app.className = 'app';
    app.innerHTML = '';
    const container = document.createElement('div');
    container.id = 'fs-view';
    app.appendChild(container);
    currentShell = false;
    currentCleanup = view.render(container);
  } else {
    app.className = 'app';
    if (!currentShell) renderShell(user);
    const viewEl = document.getElementById('view');
    currentShell = true;
    currentCleanup = view.render(viewEl, params);
    window.scrollTo(0, 0);
  }

  currentRoute = { path, params };
  const activePath = path === '/biblioteca/ver' ? '/biblioteca' : path;
  document.querySelectorAll('.app-nav__link').forEach((link) => {
    link.classList.toggle('active', (link.getAttribute('data-route') || '') === activePath);
  });
}

function renderShell(user) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="app-shell">
      <aside class="app-sidebar">
        <a href="#/inicio" class="app-brand">
          <img src="assets/nursecore-icon.png" alt="" />
          <span>NurseCore</span>
        </a>

        <nav class="app-nav">
          <a href="#/inicio" class="app-nav__link" data-route="/inicio">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
            <span>Inicio</span>
          </a>
          <a href="#/biblioteca" class="app-nav__link" data-route="/biblioteca">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>
            <span>Mi biblioteca</span>
            <em>EN10</em>
          </a>
          <a href="#/signos-vitales" class="app-nav__link" data-route="/signos-vitales">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>
            <span>Signos vitales</span>
            <em>EN11</em>
          </a>
          <a href="#/sobre-nosotros" class="app-nav__link" data-route="/sobre-nosotros">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18a4.6 4.6 0 0 1 9 0"/></svg>
            <span>Sobre nosotros</span>
          </a>
        </nav>

        <div class="app-sidebar__foot">
          <button class="app-logout" data-action="logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div class="app-main">
        <header class="app-topbar">
          <div class="app-consult">
            <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos…" autocomplete="off" />
            <div class="app-consult__results" hidden></div>
          </div>

          <div class="app-user">
            <span class="app-user__rol">${rolLabel(user.rol)}</span>
            <span class="app-user__name">${user.nombre}</span>
            <span class="app-user__avatar" aria-hidden="true">${(user.nombre || '?').trim().charAt(0).toUpperCase()}</span>
          </div>
        </header>

        <main id="view" class="view"></main>
      </div>
    </div>
  `;

  const logoutBtn = app.querySelector('[data-action="logout"]');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      logout();
      currentShell = false;
      notify('Sesión cerrada. ¡Hasta pronto!', 'info');
      window.location.hash = '/login';
    });
  }

  bindQuickSearch(app);
}

function bindQuickSearch(app) {
  const input = app.querySelector('#quick-search');
  const results = app.querySelector('.app-consult__results');
  if (!input || !results) return;

  function closeResults() {
    results.hidden = true;
    results.innerHTML = '';
  }

  function renderResults(query) {
    const items = searchLibrary(query, 'all').slice(0, 8);
    const q = (query || '').trim();
    if (!q) {
      closeResults();
      return;
    }

    results.innerHTML = '';

    if (items.length) {
      items.forEach((entry) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'app-consult__item';
        row.innerHTML = `
          <span class="app-consult__badge app-consult__badge--${entry.type}">${entry.code || entry.type}</span>
          <span class="app-consult__title">${escapeHtml(entry.title)}</span>
        `;
        row.addEventListener('click', () => {
          input.value = '';
          closeResults();
          window.location.hash = `#/biblioteca/ver/${entry.id}`;
        });
        results.appendChild(row);
      });
    }

    const google = document.createElement('a');
    google.className = 'app-consult__google';
    google.href = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    google.target = '_blank';
    google.rel = 'noopener';
    google.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.6 4.6c.8.5 1.5 1 2.1 1.6-.3.2-.5.4-.7.7-.8.8-1.8 1.9-2.2 2.9.6.5 1.4.7 2.2.5.4 1.1.7 2.3.8 3.6-.4.6-1 1-1.6 1.3-.2-.4-.4-.8-.5-1.3 0-.9.1-1.9.3-2.8-1.1 1.3-2.1 2.8-2.8 4.4-.6.1-1.2-.1-1.7-.4.3-.3.6-.6.8-.9.9-1.6 1.7-3.3 2.3-5-.6-.5-1.2-.9-1.9-.9-1.7-.1-3.5.3-5.1 1.2-.1-.3-.2-.6-.2-1 .7-.7 1.5-1.3 2.4-1.7 1.9-.9 4-1.2 6-.8Zm-6.9 8.2c.4 1.1.6 2.3.5 3.5-.2.4-.4.8-.7 1.2a6.6 6.6 0 0 1-1.9-4.7c0-.3 0-.7.1-1 .6.4 1.3.7 2 1Z"/></svg>
      <span>Buscar en Google: “${escapeHtml(q)}”</span>
    `;
    results.appendChild(google);

    results.hidden = false;
  }

  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => renderResults(input.value), 120);
  });

  input.addEventListener('focus', () => {
    if (input.value.trim()) renderResults(input.value);
  });

  document.addEventListener('click', (e) => {
    if (!results.contains(e.target) && e.target !== input) closeResults();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeResults();
  });
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}