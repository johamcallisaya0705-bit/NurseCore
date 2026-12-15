/* ============================================
   views/dashboard.js
   Inicio: acceso rápido a los módulos y
   consulta rápida.
   ============================================ */

import { currentUser, rolLabel, getPatients, getVitals, getRecents, getClinicalRecords } from '../store.js';
import { getEntry, allEntries } from '../library.js';
import { escapeHtml } from '../router.js';
import { academicAgendaMarkup, mountAcademicAgenda } from '../components/academic-agenda.js';

export function render(container) {
  const user = currentUser();
  if (!user) return;

  const patients = getPatients();
  const vitals = getVitals();
  const entries = allEntries();
  const recents = getRecents().map(getEntry).filter(Boolean).slice(0, 5);
  const clinical = getClinicalRecords();

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Panel profesional</span>
      <h1>Hola, ${escapeHtml(user.nombre.split(' ')[0])}</h1>
      <p>Tu espacio de consulta, documentación y apoyo al cuidado.</p>
    </div>

    <div class="dash-quick">
      <h2 class="h2-inline">Consulta rápida</h2>
      <div class="app-consult app-consult--box">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="dash-search" type="search" placeholder="Busca NANDA, NIC, NOC, fármacos o procedimientos…" />
        <button id="dash-goog" type="button" class="btn btn--ghost btn--sm">Buscar en Google</button>
        <div id="dash-results" class="dash-results" hidden></div>
      </div>
    </div>

    ${academicAgendaMarkup({ title: 'Mi Agenda Académica', addLabel: '+ Agregar evento' })}

    <div class="clinical-grid clinical-grid--dashboard">
      <a href="#/guias" class="clinical-card clinical-card--link"><span class="eyebrow">Procedimientos</span><h2>Guías clínicas</h2><p>Consulta procedimientos organizados por etapa de vida.</p><span class="dash-card__cta">Abrir guías →</span></a>
      <a href="#/pae" class="clinical-card clinical-card--link"><span class="eyebrow">Planificación</span><h2>Proceso de Atención</h2><p>Relaciona valoración, diagnósticos NANDA, resultados NOC e intervenciones NIC.</p><span class="dash-card__cta">Crear PAE →</span></a>
      <a href="#/signos-etapas" class="clinical-card clinical-card--link"><span class="eyebrow">Valoración</span><h2>Signos por etapa</h2><p>Consulta criterios para documentar signos según etapa de vida.</p><span class="dash-card__cta">Ver referencia →</span></a>
      <a href="#/documentacion" class="clinical-card clinical-card--link"><span class="eyebrow">Registro</span><h2>Documentación</h2><p>SOAPIE, balance hídrico, notas, evoluciones y entrega de turno.</p><span class="dash-card__cta">Abrir formatos →</span></a>
      <a href="#/farmacologia" class="clinical-card clinical-card--link"><span class="eyebrow">Medicamentos</span><h2>Farmacología</h2><p>Clasificación por grupos terapéuticos y fichas disponibles.</p><span class="dash-card__cta">Consultar →</span></a>
      <a href="#/calculadoras-clinicas" class="clinical-card clinical-card--link"><span class="eyebrow">Herramientas</span><h2>Calculadoras clínicas</h2><p>Glucosa, presión, IMC, goteo, Glasgow y otras fórmulas.</p><span class="dash-card__cta">Calcular →</span></a>
      <a href="#/cred" class="clinical-card clinical-card--link"><span class="eyebrow">Pediatría</span><h2>Control CRED</h2><p>Registra medidas antropométricas y seguimiento del niño.</p><span class="dash-card__cta">Abrir CRED →</span></a>
      <a href="#/actualizacion" class="clinical-card clinical-card--link"><span class="eyebrow">Evidencia</span><h2>Actualización científica</h2><p>Accede a portales científicos y conserva tus resúmenes.</p><span class="dash-card__cta">Consultar fuentes →</span></a>
      <a href="#/preferencias" class="clinical-card clinical-card--link"><span class="eyebrow">Configuración</span><h2>Personalización</h2><p>Áreas de interés, favoritos, notas, historial y tema morado.</p><span class="dash-card__cta">Personalizar →</span></a>
      <a href="#/biblioteca" class="clinical-card clinical-card--link"><span class="eyebrow">Biblioteca</span><h2>Contenido completo</h2><p>Accede a las fichas disponibles de NANDA, NIC, NOC, vademécum y manuales.</p><span class="dash-card__cta">Abrir biblioteca →</span></a>
      <a href="#/signos-vitales" class="clinical-card clinical-card--link"><span class="eyebrow">Pacientes</span><h2>Signos vitales</h2><p>Continúa utilizando el registro de pacientes y controles existente.</p><span class="dash-card__cta">Abrir registros →</span></a>
      <a href="#/terminologia" class="clinical-card clinical-card--link"><span class="eyebrow">Consulta rápida</span><h2>Terminología</h2><p>Glosario de conceptos y abreviaturas comunes.</p><span class="dash-card__cta">Consultar términos →</span></a>
    </div>

    <div class="dash-stats">
      <div class="stat"><strong data-count="${patients.length}">0</strong><span>Pacientes registrados</span></div>
      <div class="stat"><strong data-count="${vitals.length}">0</strong><span>Controles de signos</span></div>
      <div class="stat"><strong data-count="${entries.length}">0</strong><span>Fichas en biblioteca</span></div>
      <div class="stat"><strong data-count="${clinical.length}">0</strong><span>Registros personales</span></div>
    </div>

    ${recents.length ? `<div class="dash-recents"><h2 class="h2-inline">Visto recientemente</h2><div class="chip-row">${recents.map((e) => `<a href="#/biblioteca/ver/${e.id}" class="chip chip--${e.type}"><span>${escapeHtml(e.code || e.type)}</span>${escapeHtml(e.title)}</a>`).join('')}</div></div>` : ''}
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

  mountAcademicAgenda(container);
}