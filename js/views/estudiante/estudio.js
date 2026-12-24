/* =====================================================
   Centro de estudio del estudiante
   Rediseño: hub de aprendizaje + accesos + métricas + plan.
   Conserva compatibilidad con /estudio/practicas y /estudio/flashcards.
   ===================================================== */

import * as practicasView from './practicas.js';
import * as flashcardsView from './flashcards.js';
import * as casosView from './casos.js';
import * as simuladorView from './simulador.js';
import * as bibliotecaView from '../biblioteca.js';
import {
  currentUser, getFlashcards, updateFlashcard, addEstudio,
  getClinicalRecords, addClinicalRecord, updateClinicalRecord, deleteClinicalRecord,
  getPracticas, totalHoras, getEstudio, totalEstudioMs, getEvaluaciones,
} from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

let pomo = { userId: null, modo: 'trabajo', fin: null, restante: 25 * 60 * 1000, trabajo: 25, descanso: 5 };
let pomoInterval = null;
let studyQuery = '';

function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function pad(n) { return String(n).padStart(2, '0'); }
function reloj(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
function restantePomo() { return pomo.fin ? Math.max(0, pomo.fin - Date.now()) : pomo.restante; }
function fmtHoras(ms) {
  const totalMin = Math.round((Number(ms) || 0) / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h <= 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function render(container, params = {}) {
  const user = currentUser();
  if (pomo.userId !== user?.id) {
    pomo = { userId: user?.id || null, modo: 'trabajo', fin: null, restante: 25 * 60 * 1000, trabajo: 25, descanso: 5 };
    if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; }
  }

  const tab = params.tab || 'inicio';
  if (tab === 'practicas') return renderPracticas(container);
  if (tab === 'flashcards') return renderFlashcards(container);
  if (tab === 'casos' || tab === 'practica-clinica') return renderPracticaClinica(container, { subtab: 'casos' });
  if (tab === 'simulador') return renderPracticaClinica(container, { subtab: 'simulador' });
  if (tab === 'biblioteca') return renderBiblioteca(container);
  return renderHub(container);
}

function renderPracticas(container) {
  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <a class="btn btn--ghost btn--sm" href="#/estudio" style="margin-bottom:8px;display:inline-flex;">← Centro de estudio</a>
        <span class="eyebrow">Prácticas clínicas</span>
        <h1>Registro de prácticas</h1>
        <p>Registra tus prácticas y horas clínicas. Se guardan en este dispositivo.</p>
      </div>
    </div>
    <div id="study-practicas"></div>`;
  practicasView.render(container.querySelector('#study-practicas'));
  return () => {};
}

function renderFlashcards(container) {
  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <a class="btn btn--ghost btn--sm" href="#/estudio" style="margin-bottom:8px;display:inline-flex;">← Centro de estudio</a>
        <span class="eyebrow">Flashcards</span>
        <h1>Repaso con tarjetas</h1>
        <p>Crea tarjetas y repásalas en cualquier momento.</p>
      </div>
    </div>
    <div id="study-flashcards"></div>`;
  flashcardsView.render(container.querySelector('#study-flashcards'));
  return () => {};
}

function renderBiblioteca(container) {
  container.innerHTML = `
    <div style="margin-bottom:8px;"><a class="btn btn--ghost btn--sm" href="#/estudio" style="display:inline-flex;">← Centro de estudio</a></div>
    <div id="study-biblioteca"></div>`;
  return bibliotecaView.render(container.querySelector('#study-biblioteca'));
}

function renderPracticaClinica(container, { subtab = 'casos' } = {}) {
  let active = subtab;
  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <a class="btn btn--ghost btn--sm" href="#/estudio" style="margin-bottom:8px;display:inline-flex;">← Centro de estudio</a>
        <span class="eyebrow">Centro de estudio</span>
        <h1>Práctica Clínica</h1>
        <p>Casos clínicos y simulador de casos en un solo lugar para practicar razonamiento clínico.</p>
      </div>
    </div>
    <div class="stu-seg" role="tablist" aria-label="Práctica clínica" style="margin-bottom:14px;max-width:420px;">
      <button type="button" class="stu-seg__btn ${active === 'casos' ? 'is-active' : ''}" data-practica-tab="casos" role="tab">Casos clínicos</button>
      <button type="button" class="stu-seg__btn ${active === 'simulador' ? 'is-active' : ''}" data-practica-tab="simulador" role="tab">Simulador de casos</button>
    </div>
    <div id="study-practica-body"></div>`;

  let cleanup = null;
  const mount = () => {
    if (typeof cleanup === 'function') { try { cleanup(); } catch (_) {} cleanup = null; }
    const body = container.querySelector('#study-practica-body');
    if (!body) return;
    body.innerHTML = '';
    cleanup = active === 'simulador' ? simuladorView.render(body) : casosView.render(body);
  };
  container.querySelectorAll('[data-practica-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      active = btn.dataset.practicaTab;
      container.querySelectorAll('[data-practica-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      mount();
    });
  });
  mount();
  return () => { if (typeof cleanup === 'function') { try { cleanup(); } catch (_) {} } };
}

function renderHub(container) {
  const user = currentUser();
  const name = (user?.nombre || 'Estudiante').trim().split(/\s+/)[0];
  const practicas = getPracticas();
  const horasClinicas = totalHoras();
  const studyMs = totalEstudioMs();
  const evaluaciones = getEvaluaciones();
  const flashcards = getFlashcards();
  const estudiadas = flashcards.filter((c) => c.estudiada).length;
  const avgEval = evaluaciones.length
    ? (evaluaciones.reduce((s, e) => s + (Number(e.nota) || 0), 0) / evaluaciones.length).toFixed(1)
    : null;
  const plan = getClinicalRecords().filter((r) => r.tipo === 'plan-estudio');
  const recentSessions = getEstudio().slice(0, 5);
  const recentPracticas = practicas.slice(0, 4);

  container.innerHTML = `
    <div class="view-head study-hero">
      <div class="study-hero__copy">
        <span class="eyebrow">Centro de estudio</span>
        <h1>Porque nunca dejamos de aprender</h1>
        <p>Organiza tu estudio, practica y revisa tu avance en un solo lugar.</p>
      </div>
      <div class="study-hero__right">
        <label class="study-search" aria-label="Buscar en estudio">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" id="study-search" placeholder="Buscar tema o acceso..." value="${escapeHtml(studyQuery)}" />
        </label>
        <div class="tools-hero__badge" aria-label="Perfil estudiante">
          <span class="tools-hero__avatar">${escapeHtml((name[0] || 'E').toUpperCase())}</span>
          <div>
            <strong>Estudiante</strong>
            <small>${escapeHtml(name)}</small>
          </div>
        </div>
      </div>
    </div>

    <nav class="study-nav" aria-label="Accesos de estudio">
      <a class="study-nav__item" href="#/NurseCorum-ai" data-study-nav="nurse ia"><span class="study-nav__icon">IA</span><span>Nurse IA</span></a>
      <a class="study-nav__item" href="#/estudio/flashcards" data-study-nav="flashcard flashcards"><span class="study-nav__icon">F</span><span>Flashcard</span></a>
      <a class="study-nav__item" href="#/estudio/biblioteca" data-study-nav="biblioteca"><span class="study-nav__icon">B</span><span>Biblioteca</span></a>
      <button class="study-nav__item" type="button" data-study-go="quiz" data-study-nav="quizz quiz cuestionario"><span class="study-nav__icon">Q</span><span>Quizz</span></button>
      <a class="study-nav__item" href="#/estudio/practica-clinica" data-study-nav="practica clinica casos clinicos simulador simulacion cascli"><span class="study-nav__icon">PC</span><span>Práctica Clínica</span></a>
    </nav>

    <div class="study-metrics">
      <a class="study-metric" href="#/estudio/practicas">
        <span class="study-metric__label">Nº Prácticas</span>
        <strong class="study-metric__value">${practicas.length}</strong>
        <small>registradas</small>
      </a>
      <a class="study-metric" href="#/estudio/practicas">
        <span class="study-metric__label">Nº Horas Clínicas</span>
        <strong class="study-metric__value">${Number(horasClinicas || 0).toFixed(1)}</strong>
        <small>horas acumuladas</small>
      </a>
      <button class="study-metric" type="button" data-study-go="pomodoro">
        <span class="study-metric__label">Time study</span>
        <strong class="study-metric__value">${escapeHtml(fmtHoras(studyMs))}</strong>
        <small>enfoque acumulado</small>
      </button>
      <a class="study-metric" href="#/estudio/practicas">
        <span class="study-metric__label">Historial</span>
        <strong class="study-metric__value">${practicas.length + getEstudio().length}</strong>
        <small>registros de estudio</small>
      </a>
    </div>

    <div class="study-main">
      <section class="stu-panel study-plan">
        <div class="stu-panel__head">
          <div>
            <span class="eyebrow">Estudios</span>
            <h2 class="h2-inline">¿Qué estudiarás hoy?</h2>
            <p class="stu-hint">Agrega temas o ítems y empieza una sesión con método de intervalo.</p>
          </div>
        </div>

        <form class="study-plan__add" data-plan-form>
          <label class="field" style="margin:0;flex:1;">
            <span class="sr-only">Nuevo tema</span>
            <input type="text" name="tema" placeholder="Agregar tema o ítem (ej. Balance hídrico, PAE...)" maxlength="120" />
          </label>
          <button class="btn btn--ghost" type="submit">+ Agregar</button>
        </form>

        <div class="study-plan__list" data-plan-list>
          ${renderPlanItems(plan, studyQuery)}
        </div>

        <div class="study-plan__controls">
          <label class="field" style="margin:0;">
            <span>Método / intervalo</span>
            <select id="study-method">
              <option value="30:20">30:20 (30 min estudio / 20 descanso)</option>
              <option value="25:5" selected>25:5 Pomodoro</option>
              <option value="45:10">45:10 Enfoque largo</option>
              <option value="50:10">50:10</option>
              <option value="libre">Libre (sin temporizador automático)</option>
            </select>
          </label>
          <div class="study-plan__start">
            <p class="stu-hint" data-plan-selected>Selecciona un tema o inicia una sesión libre.</p>
            <button class="btn btn--primary" type="button" data-start-study>Iniciar</button>
          </div>
        </div>
      </section>

      <section class="stu-panel study-results">
        <div class="stu-panel__head">
          <div>
            <span class="eyebrow">Tus resultados</span>
            <h2 class="h2-inline">Avance y evaluaciones</h2>
            <p class="stu-hint">Resumen de tu progreso de estudio.</p>
          </div>
        </div>

        <div class="study-results__grid">
          <div class="study-result">
            <span class="study-result__label">Promedio evaluaciones</span>
            <strong class="study-result__value">${avgEval !== null ? escapeHtml(avgEval) : '—'}</strong>
            <small>${evaluaciones.length} evaluación(es)</small>
          </div>
          <div class="study-result">
            <span class="study-result__label">Flashcards</span>
            <strong class="study-result__value">${estudiadas}/${flashcards.length}</strong>
            <small>estudiadas</small>
          </div>
          <div class="study-result">
            <span class="study-result__label">Sesiones de estudio</span>
            <strong class="study-result__value">${getEstudio().length}</strong>
            <small>${escapeHtml(fmtHoras(studyMs))} acumuladas</small>
          </div>
          <div class="study-result">
            <span class="study-result__label">Prácticas clínicas</span>
            <strong class="study-result__value">${practicas.length}</strong>
            <small>${Number(horasClinicas || 0).toFixed(1)} horas</small>
          </div>
        </div>

        <div class="study-results__block">
          <h3 class="h2-inline" style="font-size:0.98rem;margin:0 0 8px;">Evaluaciones recientes</h3>
          ${evaluaciones.length ? `
            <ul class="study-list">
              ${evaluaciones.slice(0, 4).map((ev) => `
                <li class="study-list__item">
                  <div><strong>${escapeHtml(ev.nombre || 'Evaluación')}</strong><small>${escapeHtml(ev.fecha || '')}</small></div>
                  <span class="pill">${escapeHtml(String(ev.nota ?? '—'))}</span>
                </li>`).join('')}
            </ul>` : '<p class="stu-hint">Aún no registras evaluaciones. Puedes agregarlas desde tu perfil/avance cuando corresponda.</p>'}
        </div>

        <div class="study-results__block">
          <h3 class="h2-inline" style="font-size:0.98rem;margin:0 0 8px;">Historial reciente</h3>
          ${recentPracticas.length || recentSessions.length ? `
            <ul class="study-list">
              ${recentPracticas.slice(0, 3).map((p) => `
                <li class="study-list__item">
                  <div><strong>${escapeHtml(p.area || 'Práctica')}</strong><small>${escapeHtml(p.lugar || 'Sin lugar')} · ${escapeHtml(p.fecha || '')}</small></div>
                  <span class="pill">${Number(p.horas || 0).toFixed(1)} h</span>
                </li>`).join('')}
              ${recentSessions.slice(0, 2).map((s) => `
                <li class="study-list__item">
                  <div><strong>Sesión de estudio</strong><small>${escapeHtml(s.fecha || '')}${s.nota ? ` · ${escapeHtml(s.nota)}` : ''}</small></div>
                  <span class="pill">${escapeHtml(fmtHoras(s.ms || 0))}</span>
                </li>`).join('')}
            </ul>` : '<p class="stu-hint">Tu historial aparecerá aquí cuando registres prácticas o sesiones de estudio.</p>'}
          <a class="btn btn--ghost btn--sm" href="#/estudio/practicas">Ver prácticas e historial</a>
        </div>
      </section>
    </div>

    <section class="stu-panel study-space" id="study-space">
      <div class="stu-panel__head">
        <div>
          <span class="eyebrow">Espacio de estudio</span>
          <h2 class="h2-inline">Sesión activa</h2>
          <p class="stu-hint" data-space-topic>Listo para empezar. Elige un tema y presiona Iniciar.</p>
        </div>
        <span class="pill" data-space-method>25:5</span>
      </div>

      <div class="study-space__grid">
        <article class="study-space__card">
          <h3 class="h2-inline" style="font-size:1rem;margin:0 0 8px;">Temporizador</h3>
          <div class="pomo-display" data-pomo-display>25:00</div>
          <p class="stu-hint" data-pomo-state>Listo para iniciar.</p>
          <div class="form-grid" style="margin:10px 0;">
            <label class="field" style="margin:0;"><span>Trabajo (min)</span><input type="number" min="1" max="180" value="25" data-pomo-work /></label>
            <label class="field" style="margin:0;"><span>Descanso (min)</span><input type="number" min="1" max="60" value="5" data-pomo-rest /></label>
          </div>
          <div class="stu-form__actions">
            <button type="button" class="btn btn--primary" data-pomo-toggle>Iniciar</button>
            <button type="button" class="btn btn--ghost" data-pomo-reset>Reiniciar</button>
            <button type="button" class="btn btn--ghost" data-pomo-switch>Cambiar a descanso</button>
          </div>
        </article>

        <article class="study-space__card">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;">
            <h3 class="h2-inline" style="font-size:1rem;margin:0;">Quizz rápido</h3>
            <small class="muted" data-quiz-status>Flashcards</small>
          </div>
          <p class="stu-hint">Genera preguntas de opción múltiple usando tus flashcards.</p>
          <div data-quiz-area><p class="stu-hint">Crea al menos 2 flashcards y luego inicia un cuestionario de hasta 5 preguntas.</p></div>
          <button type="button" class="btn btn--ghost" data-quiz-start>Iniciar quizz</button>
        </article>
      </div>
    </section>

    <section class="stu-panel">
      <div class="stu-panel__head">
        <div>
          <h2 class="h2-inline">Apuntes y resúmenes</h2>
          <p class="stu-hint">Guarda resúmenes para repasar más tarde (local/offline).</p>
        </div>
      </div>
      <form class="stu-form" data-summary-form style="margin-bottom:12px;">
        <div class="form-grid">
          <label class="field"><span>Título</span><input name="titulo" type="text" required placeholder="Ej. Hipertensión - resumen" /></label>
          <label class="field"><span>Fecha</span><input name="fecha" type="date" value="${escapeHtml(localDate())}" /></label>
        </div>
        <label class="field"><span>Resumen</span><textarea name="contenido" rows="4" required placeholder="Escribe lo importante con tus palabras"></textarea></label>
        <div class="stu-form__actions"><button type="submit" class="btn btn--primary">Guardar resumen</button></div>
      </form>
      <div data-summary-list></div>
    </section>
  `;

  bindHub(container);
  return () => { if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; } };
}

function renderPlanItems(plan, query) {
  const q = String(query || '').trim().toLowerCase();
  const items = q ? plan.filter((p) => String(p.titulo || '').toLowerCase().includes(q)) : plan;
  if (!items.length) {
    return `<p class="stu-hint">${q ? 'No hay temas que coincidan con la búsqueda.' : 'Aún no agregas temas. Escribe uno arriba y presiona “Agregar”.'}</p>`;
  }
  return `
    <ul class="study-plan__items">
      ${items.map((item) => `
        <li class="study-plan__item ${item.datos?.done ? 'is-done' : ''}">
          <label class="study-plan__check">
            <input type="checkbox" data-plan-toggle="${escapeHtml(item.id)}" ${item.datos?.done ? 'checked' : ''} />
            <span>${escapeHtml(item.titulo || 'Tema')}</span>
          </label>
          <div class="study-plan__item-actions">
            <button type="button" class="btn btn--ghost btn--sm" data-plan-study="${escapeHtml(item.id)}">Estudiar</button>
            <button type="button" class="stu-event__del" data-plan-del="${escapeHtml(item.id)}" aria-label="Eliminar">×</button>
          </div>
        </li>`).join('')}
    </ul>`;
}

function bindHub(container) {
  const search = container.querySelector('#study-search');
  search?.addEventListener('input', () => {
    studyQuery = search.value || '';
    const list = container.querySelector('[data-plan-list]');
    if (list) list.innerHTML = renderPlanItems(getClinicalRecords().filter((r) => r.tipo === 'plan-estudio'), studyQuery);
    bindPlanActions(container);
    filterNav(container, studyQuery);
  });
  filterNav(container, studyQuery);

  container.querySelector('[data-plan-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const titulo = String(fd.get('tema') || '').trim();
    if (!titulo) return;
    addClinicalRecord({ tipo: 'plan-estudio', titulo, fecha: localDate(), datos: { done: false } });
    e.currentTarget.reset();
    refreshPlan(container);
    notify('Tema agregado.', 'ok');
  });

  bindPlanActions(container);

  container.querySelectorAll('[data-study-go="quiz"]').forEach((btn) => btn.addEventListener('click', () => {
    container.querySelector('[data-quiz-start]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    container.querySelector('[data-quiz-start]')?.click();
  }));
  container.querySelectorAll('[data-study-go="pomodoro"]').forEach((btn) => btn.addEventListener('click', () => {
    container.querySelector('#study-space')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  container.querySelector('[data-start-study]')?.addEventListener('click', () => {
    const method = String(container.querySelector('#study-method')?.value || '25:5');
    applyMethod(container, method);
    const topic = container.querySelector('[data-plan-selected]')?.dataset.topic || '';
    container.querySelector('[data-space-topic]').textContent = topic ? `Estudiando: ${topic}` : 'Sesión de estudio libre.';
    container.querySelector('[data-space-method]').textContent = method;
    container.querySelector('#study-space')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // start timer
    const toggle = container.querySelector('[data-pomo-toggle]');
    if (toggle && !pomo.fin) toggle.click();
  });

  bindPomodoro(container);
  bindQuiz(container);
  bindSummaries(container);
}

function filterNav(container, query) {
  const q = String(query || '').trim().toLowerCase();
  container.querySelectorAll('[data-study-nav]').forEach((el) => {
    const hay = String(el.getAttribute('data-study-nav') || '').toLowerCase();
    el.style.display = !q || hay.includes(q) ? '' : 'none';
  });
}

function refreshPlan(container) {
  const list = container.querySelector('[data-plan-list]');
  if (list) list.innerHTML = renderPlanItems(getClinicalRecords().filter((r) => r.tipo === 'plan-estudio'), studyQuery);
  bindPlanActions(container);
}

function bindPlanActions(container) {
  container.querySelectorAll('[data-plan-del]').forEach((btn) => btn.addEventListener('click', () => {
    deleteClinicalRecord(btn.getAttribute('data-plan-del'));
    refreshPlan(container);
  }));
  container.querySelectorAll('[data-plan-toggle]').forEach((cb) => cb.addEventListener('change', () => {
    const id = cb.getAttribute('data-plan-toggle');
    const item = getClinicalRecords().find((r) => r.id === id);
    if (!item) return;
    updateClinicalRecord(id, { datos: { ...(item.datos || {}), done: cb.checked } });
    refreshPlan(container);
  }));
  container.querySelectorAll('[data-plan-study]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-plan-study');
    const item = getClinicalRecords().find((r) => r.id === id);
    const topic = item?.titulo || '';
    const label = container.querySelector('[data-plan-selected]');
    if (label) { label.textContent = topic ? `Tema seleccionado: ${topic}` : 'Sesión libre.'; label.dataset.topic = topic; }
    container.querySelector('#study-space')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function applyMethod(container, method) {
  const work = container.querySelector('[data-pomo-work]');
  const rest = container.querySelector('[data-pomo-rest]');
  if (!clock || !state || !toggle || !work || !rest) return;
  if (method === 'libre') {
    if (work) work.value = 30;
    if (rest) rest.value = 5;
    return;
  }
  const [w, r] = method.split(':').map((n) => Number(n));
  if (work && Number.isFinite(w)) work.value = w;
  if (rest && Number.isFinite(r)) rest.value = r;
  pomo.trabajo = Math.min(180, Math.max(1, Number(work?.value) || 25));
  pomo.descanso = Math.min(60, Math.max(1, Number(rest?.value) || 5));
  if (!pomo.fin) {
    pomo.modo = 'trabajo';
    pomo.restante = pomo.trabajo * 60000;
    const display = container.querySelector('[data-pomo-display]');
    if (display) display.textContent = reloj(pomo.restante);
  }
}function bindPomodoro(container) {
  const clock = container.querySelector('[data-pomo-display]');
  const state = container.querySelector('[data-pomo-state]');
  const toggle = container.querySelector('[data-pomo-toggle]');
  const work = container.querySelector('[data-pomo-work]');
  const rest = container.querySelector('[data-pomo-rest]');

  const paint = () => {
    const remaining = restantePomo();
    clock.textContent = reloj(remaining);
    state.textContent = pomo.modo === 'trabajo' ? 'Enfoque' : 'Descanso';
    toggle.textContent = pomo.fin ? 'Pausar' : 'Iniciar';
  };
  const stopTicker = () => { if (pomoInterval) clearInterval(pomoInterval); pomoInterval = null; };
  const updateTicker = () => {
    stopTicker();
    if (!pomo.fin) return;
    pomoInterval = setInterval(() => {
      if (!clock.isConnected) { stopTicker(); return; }
      const left = restantePomo();
      clock.textContent = reloj(left);
      if (left <= 0) {
        const ended = pomo.modo;
        pomo.fin = null;
        if (ended === 'trabajo') {
          addEstudio({ ms: pomo.trabajo * 60000, nota: 'Pomodoro · sesión de enfoque', fecha: localDate() });
          notify('Ciclo Pomodoro completado. Tu sesión quedó registrada.', 'ok');
          pomo.modo = 'descanso';
          pomo.restante = pomo.descanso * 60000;
        } else {
          notify('Pausa completada. Puedes iniciar otro ciclo.', 'info');
          pomo.modo = 'trabajo';
          pomo.restante = pomo.trabajo * 60000;
        }
        stopTicker();
        paint();
      }
    }, 250);
  };

  toggle.addEventListener('click', () => {
    if (pomo.fin) {
      pomo.restante = restantePomo();
      pomo.fin = null;
      stopTicker();
    } else {
      pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
      pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
      if (pomo.restante <= 0) pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
      pomo.fin = Date.now() + pomo.restante;
      updateTicker();
    }
    paint();
  });
  container.querySelector('[data-pomo-reset]').addEventListener('click', () => {
    stopTicker(); pomo.fin = null; pomo.modo = 'trabajo';
    pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
    pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
    pomo.restante = pomo.trabajo * 60000; paint();
  });
  container.querySelector('[data-pomo-switch]').addEventListener('click', () => {
    stopTicker(); pomo.fin = null;
    pomo.modo = pomo.modo === 'trabajo' ? 'descanso' : 'trabajo';
    pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
    paint();
  });
  [work, rest].forEach((input) => input.addEventListener('change', () => {
    pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
    pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
    if (!pomo.fin) {
      pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
      paint();
    }
  }));
  if (pomo.fin) updateTicker(); else paint();
}

function bindQuiz(container) {
  const area = container.querySelector('[data-quiz-area]');
  const status = container.querySelector('[data-quiz-status]');
  let questions = [];
  let index = 0;
  let score = 0;
  const cards = () => getFlashcards().filter((card) => card.pregunta?.trim() && card.respuesta?.trim());

  function renderQuestion() {
    if (!questions.length) {
      area.innerHTML = '<p class="stu-hint">No hay suficientes tarjetas válidas. Crea al menos dos desde la pestaña Flashcards.</p>';
      return;
    }
    if (index >= questions.length) {
      area.innerHTML = `<div class="quiz-feedback"><strong>Cuestionario finalizado</strong><p>Resultado: ${score} de ${questions.length} respuestas correctas.</p><button type="button" class="btn btn--ghost btn--sm" data-quiz-again>Intentar otro</button></div>`;
      area.querySelector('[data-quiz-again]').addEventListener('click', start);
      return;
    }
    const q = questions[index];
    area.innerHTML = `
      <div class="quiz-progress">Pregunta ${index + 1} de ${questions.length}</div>
      <h3>${escapeHtml(q.pregunta)}</h3>
      <div class="quiz-options">${q.opciones.map((opt, i) => `<button type="button" class="quiz-option" data-answer="${i}">${escapeHtml(opt.texto)}</button>`).join('')}</div>
      <div data-quiz-feedback aria-live="polite"></div>
    `;
    area.querySelectorAll('[data-answer]').forEach((btn) => btn.addEventListener('click', () => {
      if (area.dataset.answered) return;
      area.dataset.answered = '1';
      const choice = q.opciones[Number(btn.dataset.answer)];
      const correct = choice.id === q.id;
      if (correct) {
        score += 1;
        updateFlashcard(q.id, { estudiada: true, repasos: (getFlashcards().find((c) => c.id === q.id)?.repasos || 0) + 1 });
      }
      btn.classList.add(correct ? 'is-correct' : 'is-wrong');
      const feedback = area.querySelector('[data-quiz-feedback]');
      feedback.innerHTML = `<p class="quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}">${correct ? 'Correcto.' : 'No es correcto.'} Respuesta: ${escapeHtml(q.respuesta)}</p><button type="button" class="btn btn--primary btn--sm" data-quiz-next>${index + 1 === questions.length ? 'Ver resultado' : 'Siguiente'}</button>`;
      feedback.querySelector('[data-quiz-next]').addEventListener('click', () => { index += 1; area.dataset.answered = ''; renderQuestion(); });
    }));
  }
  function start() {
    const available = cards();
    if (available.length < 2) { status.textContent = `${available.length} tarjeta(s) válida(s)`; area.innerHTML = '<p class="stu-hint">Para generar un cuestionario necesitas al menos 2 flashcards con pregunta y respuesta. Ve a <a href="#/estudio/flashcards">Flashcards</a>, crea tus tarjetas y vuelve a intentarlo.</p>'; return; }
    const pool = [...available].sort(() => Math.random() - 0.5).slice(0, Math.min(5, available.length));
    questions = pool.map((card) => {
      const distractors = available.filter((other) => other.id !== card.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [{ id: card.id, texto: card.respuesta }, ...distractors.map((other) => ({ id: other.id, texto: other.respuesta }))].sort(() => Math.random() - 0.5);
      return { id: card.id, pregunta: card.pregunta, respuesta: card.respuesta, opciones: options };
    });
    index = 0; score = 0; status.textContent = `${questions.length} preguntas`; area.dataset.answered = ''; renderQuestion();
  }
  container.querySelector('[data-quiz-start]').addEventListener('click', start);
}

function bindSummaries(container) {
  const list = container.querySelector('[data-summary-list]');
  const renderList = () => {
    const rows = getClinicalRecords().filter((r) => r.tipo === 'resumen-estudio');
    list.innerHTML = rows.length ? rows.map((r) => `
      <article class="study-summary-card"><div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div>
      <p>${escapeHtml(r.datos?.contenido || '')}</p><button type="button" class="btn btn--danger-text btn--sm" data-summary-delete="${r.id}">Eliminar</button></article>`).join('') : '<p class="stu-hint">Todavía no guardaste resúmenes.</p>';
    list.querySelectorAll('[data-summary-delete]').forEach((btn) => btn.addEventListener('click', () => { deleteClinicalRecord(btn.dataset.summaryDelete); renderList(); notify('Resumen eliminado.', 'info'); }));
  };
  container.querySelector('[data-summary-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    addClinicalRecord({ tipo: 'resumen-estudio', titulo: String(data.get('titulo') || '').trim(), fecha: localDate(), datos: { contenido: String(data.get('contenido') || '').trim() } });
    e.currentTarget.reset(); renderList(); notify('Resumen guardado.', 'ok');
  });
  renderList();
}



