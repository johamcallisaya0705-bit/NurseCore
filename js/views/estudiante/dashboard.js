/* ============================================
   views/estudiante/dashboard.js
   Panel académico del estudiante:
   - KPIs: casos clínicos, prácticas, guías, evaluaciones
   - Mi Agenda Académica (Mes / Semana / Hoy) compartida
   - Panel lateral: Simulaciones Clínicas + Info académica
   ============================================ */

import {
  currentUser,
  getCasos,
  getPracticas,
  totalHoras,
  getEvaluaciones,
  promedioNotas,
  getProfile,
} from '../../store.js';
import { allEntries } from '../../library.js';
import { escapeHtml } from '../../router.js';
import { academicAgendaMarkup, mountAcademicAgenda } from '../../components/academic-agenda.js';

export function render(container) {
  const user = currentUser();
  if (!user) return;

  const perfil = getProfile();
  const casos = getCasos();
  const practicas = getPracticas();
  const evaluaciones = getEvaluaciones();
  const guiasCount = allEntries().filter((e) => e.type === 'manual').length;
  const prom = promedioNotas();
  const horas = totalHoras();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Panel académico</span>
        <h1>Hola, ${escapeHtml(user.nombre.split(' ')[0])}</h1>
        <p>Tu progreso y agenda, en un vistazo.</p>
      </div>
      <a href="#/casos" class="btn btn--warm">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Nueva simulación
      </a>
    </div>

    <div class="stu-kpis">
      <a href="#/casos" class="stu-kpi">
        <strong data-count="${casos.length}">0</strong>
        <span>Casos clínicos</span>
      </a>
      <a href="#/practicas" class="stu-kpi">
        <strong data-count="${practicas.length}">0</strong>
        <span>Prácticas</span>
        <em>${horas} h</em>
      </a>
      <a href="#/biblioteca" class="stu-kpi">
        <strong data-count="${guiasCount}">0</strong>
        <span>Guías y biblioteca</span>
      </a>
      <a href="#/perfil" class="stu-kpi">
        <strong data-count="${evaluaciones.length}">0</strong>
        <span>Evaluaciones</span>
        <em>${prom == null ? 'Sin notas' : `Prom. ${prom.toFixed(1)}`}</em>
      </a>
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        ${academicAgendaMarkup({ title: 'Mi Agenda Académica', addLabel: '+ Agregar evento' })}
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Simulaciones Clínicas</h2></div>
          <p class="muted">Practica el razonamiento diagnóstico con tus casos o del repositorio.</p>
          <a href="#/casos" class="btn btn--warm btn--block">Nueva simulación</a>
          <p class="stu-hint">Próximamente: simulaciones en vivo con IA.</p>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Información Académica</h2></div>
          <dl class="stu-academic">
            <dt>Identificador</dt>
            <dd>${perfil.codigo ? escapeHtml(perfil.codigo) : '-'}</dd>
            <dt>Universidad</dt>
            <dd>${perfil.universidad ? escapeHtml(perfil.universidad) : '-'}</dd>
            <dt>Semestre</dt>
            <dd>${perfil.semestre ? escapeHtml(perfil.semestre) : '-'}</dd>
          </dl>
          <a href="#/perfil" class="stu-inline-link">Completar mi perfil →</a>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Accesos rápidos</h2></div>
          <div class="stu-links">
            <a href="#/calculadora">Calculadora de dosis e IMC</a>
            <a href="#/biblioteca">Biblioteca y farmacología</a>
            <a href="#/practicas">Prácticas y cronómetro de estudio</a>
            <a href="#/flashcards">Flashcards de estudio</a>
            <a href="#/estado-animo">State of mind</a>
          </div>
        </div>
      </aside>
    </div>
  `;

  mountAcademicAgenda(container);
}
