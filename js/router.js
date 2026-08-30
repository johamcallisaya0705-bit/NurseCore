/* ============================================
   router.js
   App shell (sidebar + topbar), navegación por
   hash y montaje de vistas. Gestiona la guardia
   de sesión, el menú según rol (Estudiante /
   Profesional), el tema y la búsqueda rápida.
   ============================================ */

import { currentUser, logout, rolLabel } from './store.js';
import { searchLibrary, getEntry } from './library.js';
import { notify } from './toast.js';
import { applyPrefs, toggleTheme } from './theme.js';
import { staggerCards, animateCounters } from './anim.js';

import * as loginView from './views/login.js';
import * as dashboardView from './views/dashboard.js';
import * as bibliotecaView from './views/biblioteca.js';
import * as signosVitalesView from './views/signos-vitales.js';
import * as sobreNosotrosView from './views/sobre-nosotros.js';

import * as estDashboardView from './views/estudiante/dashboard.js';
import * as estBibliotecaView from './views/estudiante/biblioteca.js';
import * as estGuiasView from './views/estudiante/guias.js';
import * as estFarmacologiaView from './views/estudiante/farmacologia.js';
import * as estAnatomiaView from './views/estudiante/anatomia.js';
import * as estCalculadoraView from './views/estudiante/calculadora.js';
import * as estCasosView from './views/estudiante/casos.js';
import * as estFlashcardsView from './views/estudiante/flashcards.js';
import * as estEstadoView from './views/estudiante/estado.js';
import * as estPerfilView from './views/estudiante/perfil.js';
import * as estConfigView from './views/estudiante/configuracion.js';

const STUDENT_ROUTES = new Set([
  '/inicio', '/biblioteca', '/biblioteca/ver',
  '/guias', '/farmacologia', '/anatomia', '/calculadora',
  '/casos', '/flashcards', '/estado-animo', '/perfil', '/configuracion',
  '/sobre-nosotros',
]);

const PROFESSIONAL_ROUTES = new Set([
  '/inicio', '/biblioteca', '/biblioteca/ver', '/signos-vitales', '/sobre-nosotros',
]);

function allowedRoutes(user) {
  return user && user.rol === 'estudiante' ? STUDENT_ROUTES : PROFESSIONAL_ROUTES;
}

const TITLES = {
  '/inicio': 'Inicio',
  '/biblioteca': 'Mi biblioteca',
  '/guias': 'Guías',
  '/farmacologia': 'Farmacología',
  '/anatomia': 'Anatomía',
  '/calculadora': 'Calculadora',
  '/casos': 'Casos clínicos',
  '/flashcards': 'Flashcards',
  '/estado-animo': 'State of mind',
  '/perfil': 'Mi perfil',
  '/configuracion': 'Ajustar colores',
  '/signos-vitales': 'Signos vitales',
  '/sobre-nosotros': 'Sobre nosotros',
};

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

function resolveView(route, user) {
  if (user && user.rol === 'estudiante') {
    const studentMap = {
      '/inicio': estDashboardView,
      '/biblioteca': estBibliotecaView,
      '/biblioteca/ver': estBibliotecaView,
      '/guias': estGuiasView,
      '/farmacologia': estFarmacologiaView,
      '/anatomia': estAnatomiaView,
      '/calculadora': estCalculadoraView,
      '/casos': estCasosView,
      '/flashcards': estFlashcardsView,
      '/estado-animo': estEstadoView,
      '/perfil': estPerfilView,
      '/configuracion': estConfigView,
    };
    if (studentMap[route.path]) return studentMap[route.path];
  }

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
  applyPrefs();
  const { path, params } = parseHash();
  const user = currentUser();
  const routes = allowedRoutes(user);
  const view = resolveView({ path }, user);

  /* Guardia de sesión */
  if ((STUDENT_ROUTES.has(path) || PROFESSIONAL_ROUTES.has(path)) && !user) {
    window.location.hash = '/login';
    return;
  }
  if (path === '/login' && user) {
    window.location.hash = '/inicio';
    return;
  }
  if (user && !routes.has(path)) {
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

  /* Pantalla completa para "Sobre nosotros" y login */
  if (path === '/sobre-nosotros' && user) {
    app.className = 'app app--fullscreen';
    app.innerHTML = '';
    const container = document.createElement('div');
    container.id = 'fs-view';
    app.appendChild(container);
    currentShell = false;
    currentCleanup = view.render(container);
    container.classList.add('route-in');
  } else if ((path === '/login' || path === '/sobre-nosotros') && !user) {
    app.className = 'app';
    app.innerHTML = '';
    const container = document.createElement('div');
    container.id = 'fs-view';
    app.appendChild(container);
    currentShell = false;
    currentCleanup = view.render(container);
    container.classList.add('route-in');
  } else {
    app.className = 'app';
    if (!currentShell) renderShell(user);
    const viewEl = document.getElementById('view');
    currentShell = true;
    currentCleanup = view.render(viewEl, params);
    staggerCards(viewEl);
    animateCounters(viewEl);
    viewEl.classList.remove('route-in');
    void viewEl.offsetWidth;
    viewEl.classList.add('route-in');
    window.scrollTo(0, 0);
  }

  currentRoute = { path, params };
  const activePath = path === '/biblioteca/ver' ? '/biblioteca' : path;
  document.querySelectorAll('.app-nav__link').forEach((link) => {
    link.classList.toggle('active', (link.getAttribute('data-route') || '') === activePath);
  });

  const titleEl = document.getElementById('topbar-title');
  if (titleEl && TITLES[activePath]) titleEl.textContent = TITLES[activePath];
}

/* ---------- Menús según rol ---------- */

function icon(name) {
  const ICONS = {
    inicio:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    biblioteca:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    signos:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
    nosotros:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18a4.6 4.6 0 0 1 9 0"/></svg>',
    guias:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    farmaco:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 22h3a1.5 1.5 0 0 0 1.4-1l4.6-11a2 2 0 0 0-1.9-2.7h-9.2A2 2 0 0 0 6.5 10l4.6 11a1.5 1.5 0 0 0 1.4 1Z"/><path d="M12 2v6M9 6h6"/></svg>',
    anatomia:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V20"/><path d="M12 9c-2.5 0-4.5.8-6 2.4"/><path d="M12 9c2.5 0 4.5.8 6 2.4"/><path d="M12 15c-3 0-5.5.8-7 2.4"/><path d="M12 15c3 0 5.5.8 7 2.4"/></svg>',
    calculadora:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/></svg>',
    casos:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.5 3.5-2.3-2.3Z"/><path d="m9.5 14.5 4-4"/></svg>',
    flashcards:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M9 3v18"/></svg>',
    estado:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1"/><circle cx="15.5" cy="10" r="1"/><path d="M8.5 15a4.2 4.2 0 0 0 7 0"/></svg>',
    perfil:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    config:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a1.5 1.5 0 0 1 3 .1 9 9 0 0 1 4 2.3A1.5 1.5 0 0 1 19.6 8 9 9 0 0 1 21 12a9 9 0 0 1-1.4 4A1.5 1.5 0 0 1 19 19.6a9 9 0 0 1-4 2.3 1.5 1.5 0 0 1-3-3V3Z" opacity="0"/><circle cx="12" cy="12" r="3"/><path d="M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M2 12h2M20 12h2M4.9 19.1 3.5 20.5M20.5 3.5l-1.4 1.4"/></svg>',
  };
  return ICONS[name] || ICONS.inicio;
}

function menuFor(user) {
  if (user && user.rol === 'estudiante') {
    return [
      { route: '/inicio', label: 'Dashboard', icon: icon('inicio') },
      { route: '/biblioteca', label: 'Mi biblioteca', icon: icon('biblioteca') },
      { route: '/guias', label: 'Guías', icon: icon('guias') },
      { route: '/farmacologia', label: 'Farmacología', icon: icon('farmaco') },
      { route: '/anatomia', label: 'Anatomía', icon: icon('anatomia') },
      { route: '/calculadora', label: 'Calculadora', icon: icon('calculadora') },
      { route: '/casos', label: 'Casos clínicos', icon: icon('casos') },
      { route: '/flashcards', label: 'Flashcards', icon: icon('flashcards') },
      { route: '/estado-animo', label: 'State of mind', icon: icon('estado') },
      { route: '/perfil', label: 'Mi perfil académico', icon: icon('perfil') },
      { route: '/configuracion', label: 'Ajustar colores', icon: icon('config') },
      { route: '/sobre-nosotros', label: 'Sobre nosotros', icon: icon('nosotros') },
    ];
  }
  return [
    { route: '/inicio', label: 'Inicio', icon: icon('inicio') },
    { route: '/biblioteca', label: 'Mi biblioteca', icon: icon('biblioteca'), em: 'EN10' },
    { route: '/signos-vitales', label: 'Signos vitales', icon: icon('signos'), em: 'EN11' },
    { route: '/sobre-nosotros', label: 'Sobre nosotros', icon: icon('nosotros') },
  ];
}

function navHtml(menu) {
  return menu
    .map(
      (item) => `
      <a href="#${item.route}" class="app-nav__link" data-route="${item.route}">
        ${item.icon}
        <span>${item.label}</span>
        ${item.em ? `<em>${item.em}</em>` : ''}
      </a>`
    )
    .join('');
}

function renderShell(user) {
  const app = document.getElementById('app');
  const menu = menuFor(user);

  app.innerHTML = `
    <div class="app-shell">
      <aside class="app-sidebar">
        <a href="#/inicio" class="app-brand">
          <img src="assets/nursecore-icon.png" alt="" />
          <span>NurseCore</span>
        </a>

        <nav class="app-nav">
          ${navHtml(menu)}
        </nav>

        <div class="app-sidebar__foot">
          <button class="app-logout" data-tool="ajustar" title="Ajustar colores">
            ${icon('config')}
            <span>Tema: ${rolLabel(user.rol) === 'Profesional' ? 'Oscuro/Claro' : 'Ajustar colores'}</span>
          </button>
          <button class="app-logout" data-action="logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div class="app-main">
        <header class="app-topbar">
          <span class="app-topbar__title" id="topbar-title">${TITLES['/inicio']}</span>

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

  const themeBtn = app.querySelector('[data-tool="ajustar"]');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      if (user && user.rol === 'estudiante') {
        window.location.hash = '/configuracion';
      } else {
        toggleTheme();
        notify('Tema actualizado.', 'ok');
      }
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
      <span>Buscar en Google: " ${escapeHtml(q)} "</span>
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