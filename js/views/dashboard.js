/* ============================================
   views/dashboard.js
   Inicio: acceso rápido a los módulos y
   consulta rápida.
   ============================================ */

import { currentUser, rolLabel, getPatients, getVitals, getRecents } from '../store.js';
import { getEntry, allEntries } from '../library.js';
import { escapeHtml } from '../router.js';

export function render(container) {
  const user = currentUser();
  if (!user) return;

  const patients = getPatients();
  const vitals = getVitals();
  const entries = allEntries();
  const recents = getRecents().map(getEntry).filter(Boolean).slice(0, 5);

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Panel de la app</span>
      <h1>Hola, ${escapeHtml(user.nombre.split(' ')[0])}</h1>
      <p>Perfil: <strong>${rolLabel(user.rol)}</strong>. ¿Con qué vamos hoy?</p>
    </div>

    <div class="dash-quick">
      <h2 class="h2-inline">Consulta rápida</h2>
      <div class="app-consult app-consult--box">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="dash-search" type="search" placeholder="Busca en la biblioteca (NANDA, NIC, NOC, fármacos, manual)…" />
        <button id="dash-goog" type="button" class="btn btn--ghost btn--sm">Buscar en Google</button>
        <div id="dash-results" class="dash-results" hidden></div>
      </div>
    </div>

    <div class="dash-grid">
      <a href="#/biblioteca" class="dash-card">
        <span class="dash-card__tag">EN10</span>
        <h3>Mi biblioteca</h3>
        <p>Diagnósticos NANDA, intervenciones NIC, resultados NOC, vademécum y manual de procedimientos. Con favoritos, recientes y descargas.</p>
        <span class="dash-card__cta">Abrir biblioteca →</span>
      </a>

      <a href="#/signos-vitales" class="dash-card">
        <span class="dash-card__tag">EN11</span>
        <h3>Signos vitales</h3>
        <p>Registra pacientes por cama o historia clínica y lleva el control de temperatura, presión, frecuencia y saturación.</p>
        <span class="dash-card__cta">Abrir signos vitales →</span>
      </a>

      <a href="#/sobre-nosotros" class="dash-card dash-card--subtle">
        <span class="dash-card__tag">Acerca de</span>
        <h3>Sobre nosotros</h3>
        <p>Qué es NurseCore, sus objetivos, diferencias y el equipo que lo hace posible.</p>
        <span class="dash-card__cta">Conocer el proyecto →</span>
      </a>
    </div>

    <div class="dash-stats">
      <div class="stat"><strong data-count="${patients.length}">0</strong><span>Pacientes</span></div>
      <div class="stat"><strong data-count="${vitals.length}">0</strong><span>Controles de signos</span></div>
      <div class="stat"><strong data-count="${entries.length}">0</strong><span>Entradas en biblioteca</span></div>
    </div>

    ${
      recents.length
        ? `<div class="dash-recents">
             <h2 class="h2-inline">Visto recientemente</h2>
             <div class="chip-row">
               ${recents
                 .map(
                   (e) => `
                     <a href="#/biblioteca/ver/${e.id}" class="chip chip--${e.type}">
                       <span>${escapeHtml(e.code || e.type)}</span>
                       ${escapeHtml(e.title)}
                     </a>`
                 )
                 .join('')}
             </div>
           </div>`
        : ''
    }
  `;

  const input = container.querySelector('#dash-search');
  const results = container.querySelector('#dash-results');
  const goog = container.querySelector('#dash-goog');

  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    timer = setTimeout(() => {
      if (!q) {
        results.hidden = true;
        results.innerHTML = '';
        return;
      }
      const items = searchItems(q);
      results.innerHTML = `
        ${items
          .map(
            (e) => `
              <a class="dash-result" href="#/biblioteca/ver/${e.id}">
                <span class="app-consult__badge app-consult__badge--${e.type}">${escapeHtml(e.code || e.type)}</span>
                <span>${escapeHtml(e.title)}</span>
              </a>`
          )
          .join('')}
        ${!items.length ? '<p class="dash-result--empty">Sin resultados en la biblioteca.</p>' : ''}
      `;
      results.hidden = false;
    }, 120);
  });

  function searchItems(q) {
    const term = q.toLowerCase();
    return allEntries()
      .filter((e) => `${e.title} ${e.code} ${(e.tags || []).join(' ')}`.toLowerCase().includes(term))
      .slice(0, 6);
  }

  goog.addEventListener('click', () => {
    const q = input.value.trim();
    if (!q) {
      notifyEmpty();
      return;
    }
    window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener');
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const q = input.value.trim();
      if (q) window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank', 'noopener');
    }
  });

  if (!container.dataset.closeBound) {
    container.dataset.closeBound = '1';
    document.addEventListener('click', (e) => {
      container.querySelectorAll('.dash-results').forEach((r) => {
        if (!r.contains(e.target) && !r.previousElementSibling.contains(e.target)) {
          r.hidden = true;
        }
      });
    });
  }

  function notifyEmpty() {
    results.innerHTML = '<p class="dash-result--empty">Escribe algo para buscar.</p>';
    results.hidden = false;
  }
}