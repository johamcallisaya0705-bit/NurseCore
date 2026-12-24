/* ============================================
   views/estudiante/casos.js
   Práctica Clínica - Casos clínicos:
   - Subir/crear múltiples casos
   - Lista con nivel, progreso y acciones
   - Vista de práctica/revisión
   ============================================ */

import { getCasos, addCaso, updateCaso, deleteCaso } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const AREAS = ['Medicina general', 'Pediatría', 'Ginecología / Obstetricia', 'Cirugía', 'Emergencia', 'UCI / Cuidados críticos', 'Geriatría', 'Salud pública', 'Otra'];
const NIVELES = ['Básico', 'Intermedio', 'Avanzado'];

function prettyDate(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
function numberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
function nivelOf(c) { return NIVELES.includes(c?.nivel) ? c.nivel : 'Básico'; }
function progresoOf(c) {
  const p = Number(c?.progreso);
  if (Number.isFinite(p)) return clamp(Math.round(p), 0, 100);
  return c?.estado === 'Completado' ? 100 : c?.estado === 'En progreso' ? 45 : 0;
}
function estadoOf(c) {
  const p = progresoOf(c);
  if (p >= 100) return 'Completado';
  if (p > 0) return 'En progreso';
  return 'Sin iniciar';
}
function actionLabel(estado) {
  if (estado === 'Completado') return 'Revisar resolución';
  if (estado === 'En progreso') return 'Continuar simulación';
  return 'Iniciar práctica';
}
function vitalsSummary(c) {
  const sv = c?.signosVitales || {};
  const parts = [];
  const ta = (sv.paSistolica || sv.paDiastolica) ? `TA: ${sv.paSistolica ?? '-'} / ${sv.paDiastolica ?? '-'}` : null;
  const spo2 = (sv.spo2 !== null && sv.spo2 !== undefined && sv.spo2 !== '') ? `SpO2: ${sv.spo2}%` : null;
  const fc = (sv.fc !== null && sv.fc !== undefined && sv.fc !== '') ? `FC: ${sv.fc} lpm` : null;
  const temp = (sv.temperatura !== null && sv.temperatura !== undefined && sv.temperatura !== '') ? `T°: ${sv.temperatura}°C` : null;
  if (ta) parts.push(ta);
  if (spo2) parts.push(spo2);
  if (!ta && !spo2 && fc) parts.push(fc);
  if (!ta && !spo2 && temp) parts.push(temp);
  return parts.length ? parts.join('    ') : 'Sin signos vitales registrados';
}

function caseCardHtml(c) {
  const estado = estadoOf(c);
  const progreso = progresoOf(c);
  const nivel = nivelOf(c);
  const patient = c.paciente ? `Paciente: ${escapeHtml(c.paciente)}` : 'Paciente: no especificado';
  return `
    <article class="practice-case-card">
      <div class="practice-case-card__top">
        <span class="practice-case-card__meta">${escapeHtml(c.area || 'General')} - Nivel: ${escapeHtml(nivel)}</span>
        <button type="button" class="stu-event__del" data-del-caso="${escapeHtml(c.id)}" aria-label="Eliminar caso">×</button>
      </div>
      <h3 class="practice-case-card__title">${escapeHtml(c.titulo || 'Caso clínico')}</h3>
      <p class="practice-case-card__desc">${escapeHtml((c.situacion || '').slice(0, 90))}${(c.situacion || '').length > 90 ? '…' : ''} <span class="muted">· ${patient}</span></p>
      <p class="practice-case-card__vitals">${escapeHtml(vitalsSummary(c))}</p>
      <div class="practice-case-card__progress">
        <div class="practice-case-card__progress-head">
          <span class="practice-case-card__status practice-case-card__status--${estado === 'Completado' ? 'done' : estado === 'En progreso' ? 'progress' : 'new'}">${escapeHtml(estado)}</span>
          <span class="practice-case-card__pct">${progreso}%</span>
        </div>
        <div class="practice-case-card__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progreso}">
          <span class="practice-case-card__bar-fill" style="width:${progreso}%"></span>
        </div>
      </div>
      <div class="practice-case-card__actions">
        <button type="button" class="btn btn--primary btn--sm" data-open-caso="${escapeHtml(c.id)}" data-mode="${estado === 'Completado' ? 'review' : estado === 'En progreso' ? 'continue' : 'start'}">${actionLabel(estado)}</button>
      </div>
    </article>`;
}

export function render(container) {
  let filterNivel = 'Todos';

  container.innerHTML = `
    <div class="practice-clinical">
      <div class="practice-clinical__head">
        <div>
          <span class="eyebrow">Casos clínicos</span>
          <h2 class="h2-inline" style="margin:2px 0 4px;">Simulación y práctica</h2>
          <p class="stu-hint">Crea casos, practica y revisa tu progreso.</p>
        </div>
        <div class="practice-clinical__head-actions">
          <label class="practice-filter">
            <span>Nivel</span>
            <select id="casos-filter-nivel">
              <option value="Todos">Todos</option>
              ${NIVELES.map((n) => `<option value="${n}">${n}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="btn btn--primary" data-nuevo-caso>+ Subir caso</button>
        </div>
      </div>

      <div class="practice-case-list" data-casos-list></div>

      <div class="practice-ia-note">
        <span class="practice-ia-note__icon" aria-hidden="true">◎</span>
        <div>
          <strong>Módulo IA · Guía clínica en vivo</strong>
          <p>Próximamente: acompañamiento paso a paso con retroalimentación inteligente.</p>
        </div>
      </div>
    </div>

    <div id="casos-form-backdrop" class="modal-overlay" hidden>
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <div>
            <h2>Nuevo caso clínico</h2>
            <p class="stu-hint" style="margin:4px 0 0;">Completa los datos para crear un caso de práctica.</p>
          </div>
          <button type="button" class="modal__close" data-cerrar-caso aria-label="Cerrar">×</button>
        </div>
        <form id="caso-form" class="modal__body">
          <div class="field-row">
            <div class="field">
              <label for="caso-titulo">Título del caso</label>
              <input id="caso-titulo" name="titulo" type="text" required placeholder="Ej. Crisis asmática moderada" />
            </div>
            <div class="field">
              <label for="caso-nivel">Nivel</label>
              <select id="caso-nivel" name="nivel">${NIVELES.map((n) => `<option value="${n}">${n}</option>`).join('')}</select>
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="caso-area">Área / Especialidad</label>
              <select id="caso-area" name="area">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select>
            </div>
            <div class="field">
              <label for="caso-paciente">Paciente <small>(opcional)</small></label>
              <input id="caso-paciente" name="paciente" type="text" placeholder="Ej. F, 28 años" />
            </div>
          </div>
          <div class="stu-panel stu-panel--embedded">
            <h3 class="stu-subhead">Signos vitales</h3>
            <div class="field-row">
              <div class="field"><label for="caso-fc">Frecuencia cardíaca (lpm)</label><input id="caso-fc" name="fc" type="number" min="0" max="300" step="1" placeholder="Ej. 82" /></div>
              <div class="field"><label for="caso-fr">Frecuencia respiratoria (rpm)</label><input id="caso-fr" name="fr" type="number" min="0" max="100" step="1" placeholder="Ej. 18" /></div>
              <div class="field"><label for="caso-spo2">SpO₂ (%)</label><input id="caso-spo2" name="spo2" type="number" min="0" max="100" step="1" placeholder="Ej. 98" /></div>
            </div>
            <div class="field-row">
              <div class="field"><label for="caso-pas">PA sistólica (mmHg)</label><input id="caso-pas" name="paSistolica" type="number" min="0" max="300" placeholder="Ej. 120" /></div>
              <div class="field"><label for="caso-pad">PA diastólica (mmHg)</label><input id="caso-pad" name="paDiastolica" type="number" min="0" max="200" placeholder="Ej. 80" /></div>
              <div class="field"><label for="caso-temp">Temperatura (°C)</label><input id="caso-temp" name="temperatura" type="number" min="25" max="45" step="0.1" placeholder="Ej. 36.5" /></div>
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="caso-hemograma">Hemograma</label>
              <textarea id="caso-hemograma" name="hemograma" rows="2" placeholder="Ej. Leucocitos 14,500/mm³, Hb 12.8 g/dL, Plaquetas 240,000/mm³."></textarea>
            </div>
            <div class="field">
              <label for="caso-alergias">Alergias</label>
              <textarea id="caso-alergias" name="alergias" rows="2" placeholder="Ej. Alergia a penicilina / Sin alergias conocidas (NKDA)"></textarea>
            </div>
          </div>
          <div class="field">
            <label for="caso-situacion">Situación clínica</label>
            <textarea id="caso-situacion" name="situacion" rows="4" required placeholder="Motivo de consulta, antecedentes, signos y síntomas."></textarea>
          </div>
          <div class="field">
            <label for="caso-preguntas">Preguntas para el estudiante</label>
            <textarea id="caso-preguntas" name="preguntas" rows="3">1. ¿Cuál es el Dx médico?
2. ¿Cuál es el Dx de Enfermería?</textarea>
          </div>
          <div class="field">
            <label for="caso-respuesta">Respuesta de referencia <small>(Colocar posibles intervenciones de Enfermería)</small></label>
            <textarea id="caso-respuesta" name="respuesta" rows="3" placeholder="Colocar posibles intervenciones de Enfermería."></textarea>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cerrar-caso>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="caso-form">Guardar caso</button>
        </div>
      </div>
    </div>

    <div id="casos-sim-backdrop" class="modal-overlay" hidden></div>
  `;

  const listEl = container.querySelector('[data-casos-list]');
  const formBackdrop = container.querySelector('#casos-form-backdrop');
  const simBackdrop = container.querySelector('#casos-sim-backdrop');
  const formEl = formBackdrop.querySelector('#caso-form');
  const filterEl = container.querySelector('#casos-filter-nivel');

  function renderCasos() {
    const all = getCasos();
    const casos = filterNivel === 'Todos' ? all : all.filter((c) => nivelOf(c) === filterNivel);
    listEl.innerHTML = casos.length
      ? casos.map((c) => caseCardHtml(c)).join('')
      : `<div class="lib-empty"><p>${all.length ? 'No hay casos para este nivel.' : 'Aún no tienes casos clínicos. Crea el primero con “+ Subir caso”.'}</p></div>`;

    listEl.querySelectorAll('[data-open-caso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const caso = getCasos().find((c) => c.id === btn.dataset.openCaso);
        if (caso) openCase(caso, btn.dataset.mode || 'start');
      });
    });
    listEl.querySelectorAll('[data-del-caso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deleteCaso(btn.dataset.delCaso);
        notify('Caso eliminado.', 'info');
        renderCasos();
      });
    });
  }

  function openCase(caso, mode) {
    const estadoActual = estadoOf(caso);
    let progreso = progresoOf(caso);
    if (mode === 'start' && progreso === 0) { progreso = 10; updateCaso(caso.id, { progreso, estado: 'En progreso' }); }
    if (mode === 'continue' && progreso < 45) { progreso = 45; updateCaso(caso.id, { progreso, estado: 'En progreso' }); }
    const updated = { ...caso, progreso, estado: estadoOf({ ...caso, progreso }) };
    const showAnswer = mode === 'review' || estadoActual === 'Completado';
    const sv = updated.signosVitales || {};
    simBackdrop.innerHTML = `
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <div>
            <span class="eyebrow">${escapeHtml(updated.area || 'General')} · Nivel ${escapeHtml(nivelOf(updated))}</span>
            <h2 style="margin:4px 0 0;">${escapeHtml(updated.titulo)}</h2>
          </div>
          <button type="button" class="modal__close" data-cerrar-sim aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body modal__body--caso">
          <p class="stu-hint"><strong>Paciente:</strong> ${escapeHtml(updated.paciente || 'No especificado')} · <strong>Estado:</strong> ${escapeHtml(estadoOf(updated))} (${progresoOf(updated)}%)</p>
          <div class="clinical-vitals-grid">
            ${[['FC','fc','lpm'],['FR','fr','rpm'],['PA','pa','mmHg'],['SpO₂','spo2','%'],['Temperatura','temperatura','°C']].map(([label,key,unit]) => {
              const value = key === 'pa' ? `${sv.paSistolica ?? '-'} / ${sv.paDiastolica ?? '-'}` : (sv[key] ?? '-');
              return `<span><small>${label}</small><strong>${escapeHtml(String(value))} ${unit}</strong></span>`;
            }).join('')}
          </div>
          ${(updated.hemograma || updated.alergias) ? `
            <div class="clinical-meta-grid">
              ${updated.hemograma ? `<div class="clinical-meta-card"><h3 class="stu-subhead">Hemograma</h3><p class="caso-cuerpo">${escapeHtml(updated.hemograma)}</p></div>` : ''}
              ${updated.alergias ? `<div class="clinical-meta-card clinical-meta-card--alert"><h3 class="stu-subhead">Alergias</h3><p class="caso-cuerpo">${escapeHtml(updated.alergias)}</p></div>` : ''}
            </div>` : ''}
          <h3 class="stu-subhead">Situación clínica</h3>
          <p class="caso-cuerpo">${escapeHtml(updated.situacion || '')}</p>
          ${updated.preguntas ? `<h3 class="stu-subhead">Preguntas</h3><p class="caso-cuerpo">${escapeHtml(updated.preguntas)}</p>` : ''}
          <div class="field" style="margin-top:10px;">
            <label for="caso-respuesta-user">Tu respuesta / intervenciones de Enfermería</label>
            <textarea id="caso-respuesta-user" rows="4" placeholder="Escribe tu razonamiento y las posibles intervenciones de Enfermería...">${escapeHtml(updated.respuestaAlumno || '')}</textarea>
          </div>
          <div data-answer-wrap ${showAnswer ? '' : 'hidden'}>
            ${updated.respuesta ? `<h3 class="stu-subhead">Respuesta de referencia (intervenciones de Enfermería)</h3><p class="caso-cuerpo">${escapeHtml(updated.respuesta)}</p>` : '<p class="stu-hint">Este caso no tiene respuesta de referencia guardada.</p>'}
          </div>
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-toggle-answer>${showAnswer ? 'Ocultar referencia' : 'Ver referencia'}</button>
          <button type="button" class="btn btn--ghost" data-save-progress>Guardar avance</button>
          <button type="button" class="btn btn--primary" data-complete-case>Marcar completado</button>
        </div>
      </div>`;
    simBackdrop.hidden = false;

    simBackdrop.querySelectorAll('[data-cerrar-sim]').forEach((btn) => btn.addEventListener('click', () => { simBackdrop.hidden = true; }));
    simBackdrop.querySelector('[data-toggle-answer]')?.addEventListener('click', (e) => {
      const wrap = simBackdrop.querySelector('[data-answer-wrap]');
      if (!wrap) return;
      wrap.hidden = !wrap.hidden;
      e.currentTarget.textContent = wrap.hidden ? 'Ver referencia' : 'Ocultar referencia';
    });
    simBackdrop.querySelector('[data-save-progress]')?.addEventListener('click', () => {
      const respuestaAlumno = simBackdrop.querySelector('#caso-respuesta-user')?.value || '';
      const next = Math.max(progresoOf(updated), 45);
      updateCaso(updated.id, { respuestaAlumno, progreso: next, estado: 'En progreso' });
      notify('Avance guardado.', 'ok');
      renderCasos();
      simBackdrop.hidden = true;
    });
    simBackdrop.querySelector('[data-complete-case]')?.addEventListener('click', () => {
      const respuestaAlumno = simBackdrop.querySelector('#caso-respuesta-user')?.value || '';
      updateCaso(updated.id, { respuestaAlumno, progreso: 100, estado: 'Completado' });
      notify('Caso marcado como completado.', 'ok');
      renderCasos();
      simBackdrop.hidden = true;
    });
  }

  container.querySelector('[data-nuevo-caso]').addEventListener('click', () => {
    formEl.reset();
    const q = formEl.querySelector('#caso-preguntas');
    if (q && !q.value.trim()) q.value = '1. ¿Cuál es el Dx médico?\n2. ¿Cuál es el Dx de Enfermería?';
    formBackdrop.hidden = false;
  });

  formBackdrop.querySelectorAll('[data-cerrar-caso]').forEach((btn) => btn.addEventListener('click', () => { formBackdrop.hidden = true; }));
  formBackdrop.addEventListener('click', (e) => { if (e.target === formBackdrop) formBackdrop.hidden = true; });
  simBackdrop.addEventListener('click', (e) => { if (e.target === simBackdrop) simBackdrop.hidden = true; });

  filterEl.addEventListener('change', () => { filterNivel = filterEl.value; renderCasos(); });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(formEl);
    const titulo = String(fd.get('titulo') || '').trim();
    const situacion = String(fd.get('situacion') || '').trim();
    if (!titulo || !situacion) { notify('Completa título y situación clínica.', 'error'); return; }
    const created = addCaso({
      titulo,
      nivel: String(fd.get('nivel') || 'Básico'),
      area: String(fd.get('area') || 'General'),
      paciente: String(fd.get('paciente') || '').trim(),
      signosVitales: {
        fc: numberOrNull(fd.get('fc')),
        fr: numberOrNull(fd.get('fr')),
        paSistolica: numberOrNull(fd.get('paSistolica')),
        paDiastolica: numberOrNull(fd.get('paDiastolica')),
        spo2: numberOrNull(fd.get('spo2')),
        temperatura: numberOrNull(fd.get('temperatura')),
      },
      hemograma: String(fd.get('hemograma') || '').trim(),
      alergias: String(fd.get('alergias') || '').trim(),
      situacion,
      preguntas: String(fd.get('preguntas') || '').trim() || '1. ¿Cuál es el Dx médico?\n2. ¿Cuál es el Dx de Enfermería?',
      respuesta: String(fd.get('respuesta') || '').trim(),
      progreso: 0,
      estado: 'Sin iniciar',
    });
    if (!created) { notify('No se pudo guardar el caso. Intenta nuevamente.', 'error'); return; }
    formEl.reset();
    formBackdrop.hidden = true;
    notify('Caso clínico guardado.', 'ok');
    renderCasos();
  });

  renderCasos();
  return () => {};
}
