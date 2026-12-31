/* ============================================
   router.js
   App shell (sidebar + topbar), navegación por
   hash y montaje de vistas. Gestiona la guardia
   de sesión, el menú según rol (Estudiante /
   Profesional), el tema y la búsqueda rápida.
   ============================================ */

import {
  currentUser, rolLabel, addSearchHistory, getProfile,
  getPatients, getEvents, getClinicalRecords,
} from './store.js';
import { cerrarSesion } from './sync.js';
import { searchLibrary } from './library.js';
import { notify } from './toast.js';
import { applyPrefs } from './theme.js';
import { staggerCards, animateCounters } from './anim.js';
import { NurseCorumLogoBlock } from './components/nursecorum-logo.js';

import * as loginView from './views/login.js';
import * as dashboardView from './views/dashboard.js';
import * as miAgendaView from './views/mi-agenda.js';
import * as bibliotecaView from './views/biblioteca.js';
import * as signosVitalesView from './views/signos-vitales.js';
import * as sobreNosotrosView from './views/sobre-nosotros.js';
import * as cuentaView from './views/cuenta.js';
import * as configView from './views/configuracion.js';

import * as estDashboardView from './views/estudiante/dashboard.js';
import * as estBibliotecaView from './views/estudiante/biblioteca.js';
import * as estAnatomiaView from './views/estudiante/anatomia.js';
import * as estCalculadorasView from './views/estudiante/calculadoras.js';
import * as estCasosView from './views/estudiante/casos.js';
import * as estSimuladorView from './views/estudiante/simulador.js';
import * as estEstadoView from './views/estudiante/estado.js';
import * as estEstudioView from './views/estudiante/estudio.js';
import * as estPerfilView from './views/estudiante/perfil.js';
import * as estHerramientasView from './views/estudiante/herramientas.js';
import * as profGuiasView from './views/profesional/guias.js';
import * as profPaeView from './views/profesional/pae.js';
import * as profSignosEtapasView from './views/profesional/signos-etapas.js';
import * as profDocumentacionView from './views/profesional/documentacion.js';
import * as profFarmacologiaView from './views/profesional/farmacologia.js';
import * as profTerminologiaView from './views/profesional/terminologia.js';
import * as profCalculadorasView from './views/profesional/calculadoras.js';
import * as profActualizacionView from './views/profesional/actualizacion.js';
import * as profCredView from './views/profesional/cred.js';
import * as profKardexView from './views/profesional/kardex.js';
import * as profVacunacionView from './views/profesional/vacunacion.js';
import * as profRecordatoriosView from './views/profesional/recordatorios.js';
import * as profAiView from './views/profesional/ai.js';
import * as profInventarioView from './views/profesional/inventario.js';
import * as profHerramientasView from './views/profesional/herramientas.js';

const STUDENT_ROUTES = new Set([
  '/inicio', '/mi-agenda', '/biblioteca', '/biblioteca/ver',
  '/anatomia', '/calculadora', '/calculadoras-clinicas',
  '/casos', '/simulador-casos', '/estudio', '/estado-animo', '/perfil', '/cuenta', '/configuracion',
  '/herramientas', '/sobre-nosotros', '/NurseCorum-ai',
]);

const PROFESSIONAL_ROUTES = new Set([
  '/inicio', '/mi-agenda', '/biblioteca', '/biblioteca/ver', '/guias', '/pae', '/signos-etapas',
  '/signos-vitales', '/documentacion', '/farmacologia', '/terminologia',
  '/calculadoras-clinicas', '/actualizacion', '/cred', '/cuenta', '/configuracion', '/preferencias', '/sobre-nosotros',
  '/kardex', '/vacunacion', '/recordatorios', '/NurseCorum-ai', '/inventario', '/herramientas', '/estado-animo',
]);

function allowedRoutes(user) {
  return user && user.rol === 'estudiante' ? STUDENT_ROUTES : PROFESSIONAL_ROUTES;
}

const TITLES = {
  '/inicio': 'Panel',
  '/mi-agenda': 'Mi Agenda',
  '/biblioteca': 'Biblioteca',
  '/anatomia': 'Anatomía',
  '/calculadora': 'Calculadoras',
  '/calculadoras': 'Calculadoras',
  '/casos': 'Casos clínicos',
  '/simulador-casos': 'Simulador de casos clínicos',
  '/estudio': 'Centro de estudio',
  '/herramientas': 'Herramientas',
  '/estado-animo': 'State of mind',

  '/perfil': 'Mi perfil',
  '/cuenta': 'Mi cuenta',
  '/configuracion': 'Configuración',
  '/signos-vitales': 'Signos vitales',
  '/guias': 'Guías de procedimientos',
  '/pae': 'Proceso de Atención de Enfermería',
  '/signos-etapas': 'Signos vitales por etapa',
  '/documentacion': 'Documentación de enfermería',
  '/farmacologia': 'Farmacología',
  '/terminologia': 'Terminología médica',
  '/calculadoras-clinicas': 'Calculadoras clínicas',
  '/actualizacion': 'Actualización científica',
  '/cred': 'Control CRED',
  '/kardex': 'Kardex de enfermería',
  '/vacunacion': 'Vacunación',
  '/recordatorios': 'Recordatorios',
  '/NurseCorum-ai': 'NurseCorum AI',
  '/inventario': 'Inventario de medicamentos',
  '/preferencias': 'Personalización',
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
  if (first === '/estudio') return { path: '/estudio', params: { tab: segs[1] || 'inicio' } };
  if (first === '/practicas') return { path: '/estudio', params: { tab: 'practicas' } };
  if (first === '/flashcards') return { path: '/estudio', params: { tab: 'flashcards' } };
  return { path: first, params: {} };
}

function resolveView(route, user) {
  if (user && user.rol === 'estudiante') {
    const studentMap = {
      '/inicio': estDashboardView,
      '/mi-agenda': miAgendaView,
      '/biblioteca': estBibliotecaView,
      '/biblioteca/ver': estBibliotecaView,
      '/anatomia': estAnatomiaView,
      '/calculadora': estCalculadorasView,
      '/calculadoras': estCalculadorasView,
      '/calculadoras-clinicas': estCalculadorasView,
      '/casos': estCasosView,
      '/simulador-casos': estSimuladorView,
      '/estudio': estEstudioView,
      '/estado-animo': estEstadoView,

      '/perfil': estPerfilView,
      '/configuracion': configView,
      '/cuenta': cuentaView,
      '/herramientas': estHerramientasView,
      '/NurseCorum-ai': profAiView,
    };
    if (studentMap[route.path]) return studentMap[route.path];
  }

  const map = {
    '/inicio': dashboardView,
    '/mi-agenda': miAgendaView,
    '/biblioteca': bibliotecaView,
    '/biblioteca/ver': bibliotecaView,
    '/signos-vitales': signosVitalesView,
    '/guias': profGuiasView,
    '/pae': profPaeView,
    '/signos-etapas': profSignosEtapasView,
    '/documentacion': profDocumentacionView,
    '/farmacologia': profFarmacologiaView,
    '/terminologia': profTerminologiaView,
    '/calculadoras-clinicas': profCalculadorasView,
    '/actualizacion': profActualizacionView,
    '/cred': profCredView,
    '/kardex': profKardexView,
    '/inventario': profInventarioView,
    '/vacunacion': profVacunacionView,
    '/recordatorios': profRecordatoriosView,
    '/NurseCorum-ai': profAiView,
    '/herramientas': profHerramientasView,
    '/cuenta': cuentaView,
    '/estado-animo': estEstadoView,
    '/configuracion': configView,
    '/preferencias': configView,
    '/sobre-nosotros': sobreNosotrosView,
    '/login': loginView,
  };
  return map[route.path] || null;
}

export function forceShellRefresh() {
  currentShell = false;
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
    if (!currentShell) { renderShell(user); bindUserMenu(); }
    else { refreshUserShell(user); }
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
  document.querySelectorAll('.app-nav__link, .app-nav__sublink').forEach((link) => {
    const isAction = link.hasAttribute('data-nav-action');
    link.classList.toggle('active', !isAction && (link.getAttribute('data-route') || '') === activePath);
  });
  document.querySelectorAll('[data-nav-group]').forEach((group) => {
    const hasActive = !!group.querySelector('.app-nav__sublink.active');
    if (hasActive) {
      group.classList.add('is-open');
      const toggle = group.querySelector('[data-nav-toggle]');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
  });
}

/* ---------- Menús según rol ---------- */

function icon(name) {
  const ICONS = {
    inicio:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    agenda:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h3v3H8z"/></svg>',
    biblioteca:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    signos:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
    nosotros:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18a4.6 4.6 0 0 1 9 0"/></svg>',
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
    practicas:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.6 2.6"/><path d="M9.5 2.5h5M12 2.5v3.5M18.6 5.9 20.4 4.1"/></svg>',
    config:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a1.5 1.5 0 0 1 3 .1 9 9 0 0 1 4 2.3A1.5 1.5 0 0 1 19.6 8 9 9 0 0 1 21 12a9 9 0 0 1-1.4 4A1.5 1.5 0 0 1 19 19.6a9 9 0 0 1-4 2.3 1.5 1.5 0 0 1-3-3V3Z" opacity="0"/><circle cx="12" cy="12" r="3"/><path d="M12 4V2M12 22v-2M4.9 4.9 3.5 3.5M20.5 20.5l-1.4-1.4M2 12h2M20 12h2M4.9 19.1 3.5 20.5M20.5 3.5l-1.4 1.4"/></svg>',
    ai:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 3.8L17.5 8l-3.9 1.6L12 13.5l-1.6-3.9L6.5 8l3.9-1.2L12 3Z"/><path d="M18.5 13l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"/><path d="M5 14l.8 1.8L7.6 16.6 5.8 17.4 5 19.2l-.8-1.8L2.4 16.6l1.8-.8L5 14Z"/></svg>',
    herramientas:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>',
    comunidad:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    kardex:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>',
    vacunas:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m18 2 4 4-2 2-4-4 2-2Z"/><path d="m15 5 4 4-8 8H7v-4l8-8Z"/><path d="m3 21 4-4"/></svg>',
    medicamentos:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
  };
  return ICONS[name] || ICONS.inicio;
}

function menuFor(user) {
  if (user && user.rol === 'estudiante') {
    return [
      { section: 'Aprendizaje' },
      { route: '/inicio', label: 'Panel', icon: icon('inicio') },
      { route: '/mi-agenda', label: 'Mi Agenda', icon: icon('agenda') },
      { route: '/estudio', label: 'Centro de Estudio', icon: icon('practicas') },
      { route: '/herramientas', label: 'Herramientas', icon: icon('calculadora') },
      { section: 'Exploración' },
      { route: '/anatomia', label: 'Anatomía 3D', icon: icon('anatomia') },
      { section: 'IA de enfermería' },
      { route: '/NurseCorum-ai', label: 'NurseCorum AI', icon: icon('ai') },
      { section: 'Estado de ánimo' },
      { route: '/estado-animo', label: 'State of mind', icon: icon('estado') },
      { section: 'Información' },
      { route: '/sobre-nosotros', label: 'Sobre nosotros', icon: icon('nosotros') },
    ];
  }
  return [
    { route: '/inicio', label: 'Panel', icon: icon('inicio') },
    { route: '/cuenta', label: 'Mi Perfil', icon: icon('perfil') },
    { route: '/mi-agenda', label: 'Mi Agenda', icon: icon('agenda') },
    {
      group: 'herramientas',
      label: 'Herramientas',
      icon: icon('herramientas'),
      defaultOpen: true,
      children: [
        { route: '/signos-vitales', label: 'Pacientes / Signos vitales', icon: icon('comunidad') },
        { route: '/kardex', label: 'Kardex de enfermería', icon: icon('kardex') },
        { route: '/vacunacion', label: 'Vacunas', icon: icon('vacunas') },
        { route: '/calculadoras-clinicas', label: 'Escalas y calculadoras', icon: icon('calculadora') },
        { route: '/farmacologia', label: 'Medicamentos', icon: icon('medicamentos') },
      ],
    },
    { route: '/biblioteca', label: 'Mi Biblioteca', icon: icon('biblioteca') },
    {
      group: 'nurse-ia',
      label: 'Nurse IA',
      icon: icon('ai'),
      defaultOpen: false,
      children: [
        { route: '/NurseCorum-ai', label: 'Asistente clínico', icon: icon('ai') },
        { route: '/pae', label: 'Apoyo PAE / NANDA', icon: icon('kardex') },
        { route: '/guias', label: 'Guías clínicas', icon: icon('biblioteca') },
      ],
    },
    { route: '/estado-animo', label: 'State of Mind', icon: icon('estado') },
    { route: '/comunidad', action: 'focus-community', label: 'Comunidad', icon: icon('comunidad') },
    { route: '/sobre-nosotros', label: 'Sobre Nosotros', icon: icon('nosotros') },
  ];
}

function navHtml(menu) {
  return menu
    .map((item) => {
      if (item.section) {
        return `<div class="app-nav__section">${escapeHtml(item.section)}</div>`;
      }
      if (item.group) {
        const openCls = item.defaultOpen ? ' is-open' : '';
        return `
        <div class="app-nav__group${openCls}" data-nav-group="${escapeHtml(item.group)}">
          <button type="button" class="app-nav__link app-nav__toggle" data-nav-toggle aria-expanded="${item.defaultOpen ? 'true' : 'false'}">
            ${item.icon}
            <span>${escapeHtml(item.label)}</span>
            <svg class="app-nav__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="app-nav__sublist">
            ${item.children.map((child) => `
              <a href="#${child.route}" class="app-nav__sublink" data-route="${child.route}">
                ${child.icon}
                <span>${escapeHtml(child.label)}</span>
              </a>`).join('')}
          </div>
        </div>`;
      }
      const actionAttr = item.action ? ` data-nav-action="${escapeHtml(item.action)}"` : '';
      return `
      <a href="#${item.route}" class="app-nav__link" data-route="${item.route}"${actionAttr}>
        ${item.icon}
        <span>${escapeHtml(item.label)}</span>
        ${item.em ? `<em>${item.em}</em>` : ''}
      </a>`;
    })
    .join('');
}

function getTodayNotifs() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const events = getEvents().filter((e) => e.fecha === today && !e.completado);
  const reminders = getClinicalRecords().filter((r) => r.tipo === 'recordatorio').slice(0, 4);
  const items = [];
  events.forEach((e) => {
    items.push({
      title: e.titulo || 'Actividad programada',
      sub: `${e.hora || 'Hoy'} · ${e.lugar || e.tipo || 'Agenda'}`,
      route: '/mi-agenda',
    });
  });
  reminders.forEach((r) => {
    items.push({
      title: r.titulo || 'Recordatorio clínico',
      sub: `${r.fecha || 'Hoy'} ${r.datos?.hora || ''}`.trim(),
      route: '/kardex',
    });
  });
  return items.slice(0, 6);
}

function renderShell(user) {
  const app = document.getElementById('app');
  const menu = menuFor(user);
  const isPro = !user || user.rol !== 'estudiante';
  const avatarHtml = (() => {
    const p = getProfile();
    const foto = p && p.foto;
    if (foto) return `<img src="${escapeHtml(foto)}" alt="" class="app-user__avatar-img" />`;
    return escapeHtml((user.nombre || '?').trim().charAt(0).toUpperCase());
  })();
  const notifs = isPro ? getTodayNotifs() : [];

  app.innerHTML = `
    <div class="app-shell${isPro ? ' app-shell--pro' : ''}">
      <aside class="app-sidebar">
        <a href="#/inicio" class="app-brand" aria-label="NurseCorum inicio">
          <span class="app-brand__mark" aria-hidden="true">${NurseCorumLogoBlock({ animate: false, showWordmark: false })}</span>
          <span class="app-brand__copy">
            <span class="app-brand__name">NurseCorum</span>
            ${isPro ? '<small class="app-brand__sub">Perfil Profesional de Enfermería</small>' : ''}
          </span>
        </a>

        <nav class="app-nav">
          ${navHtml(menu)}
        </nav>

        ${isPro ? `
        <div class="app-sidebar__decor" aria-hidden="true">
          <svg class="app-sidebar__ecg" viewBox="0 0 240 96" fill="none">
            <path d="M0 70h42l10-14 9 26 12-46 11 48 8-14h148" stroke="rgba(255,255,255,0.22)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            <g opacity="0.16" fill="#ffffff">
              <circle cx="122" cy="36" r="14"/>
              <path d="M96 92c0-17 11-28 26-28s26 11 26 28"/>
              <path d="M112 20h20l3 8h-26l3-8z"/>
              <path d="M120 22h4v4h-4z" fill="#073234"/>
            </g>
          </svg>
        </div>` : ''}
      </aside>

      <div class="app-main">
        <header class="app-topbar">
          ${isPro ? `
          <div class="app-consult app-consult--topbar">
            <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="quick-search" type="search" placeholder="Buscar paciente, medicamento, guía, protocolo..." autocomplete="off" />
            <kbd class="app-consult__kbd" aria-hidden="true">Ctrl + K</kbd>
            <div class="app-consult__results" hidden></div>
          </div>` : '<div class="app-topbar__spacer"></div>'}

          ${isPro ? `
          <div class="app-notif" id="notif-menu">
            <button type="button" class="app-notif__btn" id="notif-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="Notificaciones">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              ${notifs.length ? `<span class="app-notif__badge" id="notif-badge">${notifs.length}</span>` : ''}
            </button>
            <div class="app-notif__dropdown" id="notif-dropdown" hidden>
              <div class="app-notif__head">
                <strong>Notificaciones</strong>
                <small>${notifs.length ? `${notifs.length} pendientes` : 'Al día'}</small>
              </div>
              <div class="app-notif__list" id="notif-list">
                ${notifs.length ? notifs.map((n) => `
                  <a href="#${n.route}" class="app-notif__item">
                    <strong>${escapeHtml(n.title)}</strong>
                    <small>${escapeHtml(n.sub)}</small>
                  </a>`).join('') : '<p class="app-notif__empty">No tienes pendientes próximos para hoy.</p>'}
              </div>
            </div>
          </div>` : ''}

          <div class="app-user-menu" id="user-menu">
            <button type="button" class="app-user app-user--trigger" id="user-menu-trigger" aria-haspopup="menu" aria-expanded="false" aria-label="Abrir menú de cuenta">
              ${isPro ? `
                <span class="app-user__avatar" aria-hidden="true">${avatarHtml}</span>
                <span class="app-user__info">
                  <span class="app-user__name">${escapeHtml(user.nombre)}</span>
                  <span class="app-user__subtitle">Enfermero Profesional</span>
                </span>
                <svg class="app-user__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              ` : `
                <span class="app-user__rol">${rolLabel(user.rol)}</span>
                <span class="app-user__name">${escapeHtml(user.nombre)}</span>
                <span class="app-user__avatar" aria-hidden="true">${avatarHtml}</span>
              `}
            </button>
            <div class="app-user-menu__dropdown" id="user-menu-dropdown" role="menu" hidden>
              <button type="button" class="app-user-menu__item" role="menuitem" data-user-menu="cuenta">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
                <span>Mi cuenta</span>
              </button>
              <button type="button" class="app-user-menu__item" role="menuitem" data-user-menu="configuracion">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1 1 0 0 0 .2 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1 1 0 0 0-1.8.2 1 1 0 0 0-.2.6V21a2 2 0 0 1-4 0v-.1a1 1 0 0 0-1.8-.2 1 1 0 0 0-1.8-.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1 1 0 0 0-.2-1.8 1 1 0 0 0-.6-.2H3a2 2 0 0 1 0-4h.1a1 1 0 0 0 1-.6 1 1 0 0 0-.2-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1 1 0 0 0 1.8-.2 1 1 0 0 0 .2-.6V3a2 2 0 0 1 4 0v.1a1 1 0 0 0 1 1 1 1 0 0 0 1.8.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1 1 0 0 0 .2 1.8 1 1 0 0 0 .6.2H21a2 2 0 0 1 0 4h-.1a1 1 0 0 0-1 .6Z"/></svg>
                <span>Configuración</span>
              </button>
              <div class="app-user-menu__sep"></div>
              <button type="button" class="app-user-menu__item app-user-menu__item--danger" role="menuitem" data-user-menu="logout">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </header>

        <main id="view" class="view"></main>
      </div>
    </div>
  `;

  bindQuickSearch(app);
  bindSidebarInteractions(app);
  bindNotifMenu();
}

function bindSidebarInteractions(app) {
  app.querySelectorAll('[data-nav-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-nav-group]');
      if (!group) return;
      const isOpen = group.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  app.querySelectorAll('[data-nav-action="focus-community"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const scrollToCommunity = () => {
        const el = document.querySelector('[data-community-section]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      if (window.location.hash === '#/inicio') {
        scrollToCommunity();
      } else {
        window.location.hash = '/inicio';
        setTimeout(scrollToCommunity, 120);
      }
    });
  });
}

function bindNotifMenu() {
  const wrap = document.getElementById('notif-menu');
  const trigger = document.getElementById('notif-trigger');
  const dropdown = document.getElementById('notif-dropdown');
  if (!wrap || !trigger || !dropdown) return;

  const close = () => {
    dropdown.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  };
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const next = dropdown.hidden;
    dropdown.hidden = !next;
    trigger.setAttribute('aria-expanded', next ? 'true' : 'false');
  });
  dropdown.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
  });
  if (!window.__ncNotifBound) {
    window.__ncNotifBound = true;
    document.addEventListener('click', (e) => {
      const w = document.getElementById('notif-menu');
      const d = document.getElementById('notif-dropdown');
      const t = document.getElementById('notif-trigger');
      if (!w || !d || w.contains(e.target)) return;
      d.hidden = true;
      t?.setAttribute('aria-expanded', 'false');
    });
  }
}



export function refreshUserShell(user = currentUser()) {
  if (!user) return;
  const nameEl = document.querySelector('.app-user__name');
  const avatarEl = document.querySelector('.app-user__avatar');
  const rolEl = document.querySelector('.app-user__rol');
  if (nameEl) nameEl.textContent = user.nombre || '';
  if (rolEl) rolEl.textContent = rolLabel(user.rol);
  if (avatarEl) {
    const p = getProfile();
    if (p && p.foto) {
      avatarEl.innerHTML = '<img src="' + escapeHtml(p.foto) + '" alt="" class="app-user__avatar-img" />';
    } else {
      avatarEl.textContent = (user.nombre || '?').trim().charAt(0).toUpperCase();
    }
  }
}

function bindUserMenu() {
  const trigger = document.getElementById('user-menu-trigger');
  const dropdown = document.getElementById('user-menu-dropdown');
  const wrap = document.getElementById('user-menu');
  if (!trigger || !dropdown || !wrap) return;

  const close = () => {
    dropdown.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    wrap.classList.remove('is-open');
  };
  const open = () => {
    dropdown.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    wrap.classList.add('is-open');
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (dropdown.hidden) open(); else close();
  });

  dropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-user-menu]');
    if (!btn) return;
    const action = btn.getAttribute('data-user-menu');
    close();
    if (action === 'cuenta') { navigate('/cuenta'); return; }
    if (action === 'configuracion') { navigate('/configuracion'); return; }
    if (action === 'logout') {
      cerrarSesion();
      currentShell = false;
      notify('Sesión cerrada. ¡Hasta pronto!', 'info');
      window.location.hash = '/login';
    }
  });

  if (!window.__ncUserMenuBound) {
    window.__ncUserMenuBound = true;
    document.addEventListener('click', (e) => {
      const w = document.getElementById('user-menu');
      const d = document.getElementById('user-menu-dropdown');
      const t = document.getElementById('user-menu-trigger');
      if (!w || !d || !t) return;
      if (w.contains(e.target)) return;
      d.hidden = true;
      t.setAttribute('aria-expanded', 'false');
      w.classList.remove('is-open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const w = document.getElementById('user-menu');
      const d = document.getElementById('user-menu-dropdown');
      const t = document.getElementById('user-menu-trigger');
      if (!d || d.hidden) return;
      d.hidden = true;
      t?.setAttribute('aria-expanded', 'false');
      w?.classList.remove('is-open');
      t?.focus();
    });
  }
}

export function bindQuickSearch(app = document) {
  const input = app.querySelector('#quick-search');
  const results = app.querySelector('.app-consult__results');
  if (!input || !results) return;

  function closeResults() {
    results.hidden = true;
    results.innerHTML = '';
  }

  function renderResults(query) {
    const items = searchLibrary(query, 'all').slice(0, 6);
    const q = (query || '').trim();
    const ql = q.toLowerCase();
    const patients = q
      ? getPatients()
          .filter((p) => {
            const full = [p.nombres, p.apellidoPaterno, p.apellidoMaterno, p.hc, p.cama, p.diagnosticoMedico]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();
            return full.includes(ql);
          })
          .slice(0, 4)
      : [];
    if (!q) {
      closeResults();
      return;
    }

    results.innerHTML = '';

    patients.forEach((p) => {
      const fullName = [p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ').trim() || 'Paciente';
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'app-consult__item';
      row.innerHTML = `
        <span class="app-consult__badge app-consult__badge--patient">Paciente</span>
        <span class="app-consult__title">${escapeHtml(fullName)}${p.cama ? ` · ${escapeHtml(p.cama)}` : ''}</span>
      `;
      row.addEventListener('click', () => {
        addSearchHistory(q);
        input.value = '';
        closeResults();
        window.sessionStorage.setItem('nc_patient_focus', p.id);
        window.location.hash = '#/signos-vitales';
      });
      results.appendChild(row);
    });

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
          addSearchHistory(q);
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
    google.addEventListener('click', () => addSearchHistory(q));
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
    if (e.key === 'Enter' && input.value.trim()) addSearchHistory(input.value.trim());
  });

  if (!window.__ncCtrlKBound) {
    window.__ncCtrlKBound = true;
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const target = document.getElementById('quick-search');
        if (target) {
          e.preventDefault();
          target.focus();
          target.select();
        }
      }
    });
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


