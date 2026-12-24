/* ============================================
   views/estudiante/casos.js
   Casos Clínicos:
   - Simulación & subida: formulario para crear casos
   - Listado y lectura de casos propios
   (El módulo IA queda en "próximamente".)
   ============================================ */

import { getCasos, addCaso, deleteCaso } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const AREAS = ['Medicina general', 'Pediatría', 'Ginecología / Obstetricia', 'Cirugía', 'Emergencia', 'UCi / UCI', 'Geriatría', 'Salud pública', 'Otra'];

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

function casoHtml(c, index, total) {
  return `
    <article class="ficha ficha--caso">
      <div class="lib-card__top">
        <span class="ficha__sub">${total - index} · ${escapeHtml(c.area || 'General')}</span>
        <div class="sv-row-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-ver-caso="${c.id}">Simular</button>
          <button type="button" class="btn btn--danger-text btn--sm" data-del-caso="${c.id}" aria-label="Eliminar">×</button>
        </div>
      </div>
      <h3>${escapeHtml(c.titulo)}</h3>
      <p>${escapeHtml((c.situacion || '').slice(0, 140))}…</p>
      <span class="lib-card__type">Creado ${prettyDate(c.creado)}</span>
    </article>
  `;
}

export function render(container) {
  let casos = getCasos();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Casos Clínicos</span>
        <h1>Simulación y subida</h1>
        <p>Crea casos para practicar tu razonamiento diagnóstico.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nuevo-caso>+ Subir caso clínico</button>
    </div>

    <div class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Tus casos (<span data-casos-count>${casos.length}</span>)</h2>
      </div>
      <p class="stu-hint">Módulo IA: próximamente simulaciones guiadas en vivo.</p>
      <div class="mod-grid mod-grid--casos" data-casos-list></div>
    </div>

    <div id="casos-form-backdrop" class="modal-overlay" hidden>
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>Nuevo caso clínico</h2>
          <button type="button" class="modal__close" data-cerrar-caso aria-label="Cerrar">×</button>
        </div>
        <form id="caso-form" class="modal__body">
          <div class="field">
            <label for="caso-titulo">Título del caso</label>
            <input id="caso-titulo" name="titulo" type="text" required placeholder="Ej. Paciente con dolor torácico y disnea" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="caso-area">Área / Especialidad</label>
              <select id="caso-area" name="area">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select>
            </div>
            <div class="field">
              <label for="caso-paciente">Paciente <small>(opcional)</small></label>
              <input id="caso-paciente" name="paciente" type="text" placeholder="Ej. Mujer, 45 años" />
            </div>
          </div>
          <div class="stu-panel stu-panel--embedded">
            <h3 class="stu-subhead">Signos vitales</h3>
            <p class="stu-hint">Registra los datos disponibles; deja en blanco lo que no se haya medido.</p>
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
              <textarea id="caso-hemograma" name="hemograma" rows="2" placeholder="Ej. Leucocitos 14,500/mm³, Hb 12.8 g/dL, Plaquetas 240,000/mm³, PCR elevada…"></textarea>
            </div>
            <div class="field">
              <label for="caso-alergias">Alergias</label>
              <textarea id="caso-alergias" name="alergias" rows="2" placeholder="Ej. Alergia a penicilina / Sin alergias conocidas (NKDA)"></textarea>
            </div>
          </div>
          <div class="field">
            <label for="caso-situacion">Situación clínica</label>
            <textarea id="caso-situacion" name="situacion" rows="4" required placeholder="Motivo de consulta, antecedentes, signos y síntomas…"></textarea>
          </div>
          <div class="field">
            <label for="caso-preguntas">Preguntas para el estudiante</label>
            <textarea id="caso-preguntas" name="preguntas" rows="3" placeholder="1. ¿Cuál es el Dx médico?&#10;2. ¿Cuál es el Dx de Enfermería?">1. ¿Cuál es el Dx médico?
2. ¿Cuál es el Dx de Enfermería?</textarea>
          </div>
          <div class="field">
            <label for="caso-respuesta">Respuesta de referencia (posibles intervenciones de Enfermería) <small>(opcional)</small></label>
            <textarea id="caso-respuesta" name="respuesta" rows="3" placeholder="Escribe las posibles intervenciones de Enfermería (ej. monitorización de signos vitales, oxigenoterapia, acceso venoso, control de líquidos, administración según indicación…)"></textarea>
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
  const countEl = container.querySelector('[data-casos-count]');
  const formBackdrop = container.querySelector('#casos-form-backdrop');
  const simBackdrop = container.querySelector('#casos-sim-backdrop');
  const formEl = formBackdrop.querySelector('#caso-form');

  function renderCasos() {
    casos = getCasos();
    countEl.textContent = casos.length;
    listEl.innerHTML = casos.length
      ? casos.map((c, i) => casoHtml(c, i, casos.length)).join('')
      : '<div class="lib-empty"><p>Sube tu primer caso clínico para empezar a practicar.</p></div>';

    listEl.querySelectorAll('[data-ver-caso]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const caso = casos.find((c) => c.id === btn.dataset.verCaso);
        if (caso) showCaso(caso);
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

  function showCaso(caso) {
    simBackdrop.innerHTML = `
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>${escapeHtml(caso.titulo)}</h2>
          <button type="button" class="modal__close" data-cerrar-sim aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body modal__body--caso">
          <span class="ficha__sub">${escapeHtml(caso.area || 'General')}${caso.paciente ? ` · ${escapeHtml(caso.paciente)}` : ''}</span>
          ${caso.signosVitales && Object.values(caso.signosVitales).some((v) => v !== null && v !== undefined && v !== '') ? `
            <h3 class="stu-subhead">Signos vitales</h3>
            <div class="clinical-vitals-grid">
              ${[['FC','fc','lpm'],['FR','fr','rpm'],['PA','pa','mmHg'],['SpO₂','spo2','%'],['Temperatura','temperatura','°C']].map(([label,key,unit]) => {
                const value = key === 'pa' ? `${caso.signosVitales.paSistolica || '—'}/${caso.signosVitales.paDiastolica || '—'}` : (caso.signosVitales[key] ?? '—');
                return `<span><small>${label}</small><strong>${escapeHtml(value)} ${unit}</strong></span>`;
              }).join('')}
            </div>` : ''}
          ${caso.hemograma || caso.alergias ? `
            <div class="clinical-meta-grid">
              ${caso.hemograma ? `<div class="clinical-meta-card"><h3 class="stu-subhead">Hemograma</h3><p class="caso-cuerpo">${escapeHtml(caso.hemograma)}</p></div>` : ''}
              ${caso.alergias ? `<div class="clinical-meta-card clinical-meta-card--alert"><h3 class="stu-subhead">Alergias</h3><p class="caso-cuerpo">${escapeHtml(caso.alergias)}</p></div>` : ''}
            </div>` : ''}
          <h3 class="stu-subhead">Situación clínica</h3>
          <p class="caso-cuerpo">${escapeHtml(caso.situacion)}</p>
          ${caso.preguntas ? `<h3 class="stu-subhead">Preguntas</h3><p class="caso-cuerpo">${escapeHtml(caso.preguntas)}</p>` : ''}
          ${caso.respuesta ? `<h3 class="stu-subhead">Respuesta de referencia (intervenciones de Enfermería)</h3><p class="caso-cuerpo">${escapeHtml(caso.respuesta)}</p>` : ''}
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--primary" data-cerrar-sim>Entendido</button>
        </div>
      </div>
    `;
    simBackdrop.hidden = false;
    simBackdrop.querySelectorAll('[data-cerrar-sim]').forEach((btn) =>
      btn.addEventListener('click', () => {
        simBackdrop.hidden = true;
      })
    );
  }

  container.querySelector('[data-nuevo-caso]').addEventListener('click', () => {
    formEl.reset();
    formBackdrop.hidden = false;
  });

  formBackdrop.querySelectorAll('[data-cerrar-caso]').forEach((btn) =>
    btn.addEventListener('click', () => {
      formBackdrop.hidden = true;
    })
  );
  formBackdrop.addEventListener('click', (e) => {
    if (e.target === formBackdrop) formBackdrop.hidden = true;
  });
  simBackdrop.addEventListener('click', (e) => {
    if (e.target === simBackdrop) simBackdrop.hidden = true;
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    addCaso({
      titulo: String(data.get('titulo') || '').trim(),
      area: String(data.get('area') || 'General'),
      paciente: String(data.get('paciente') || '').trim(),
      signosVitales: {
        fc: numberOrNull(data.get('fc')),
        fr: numberOrNull(data.get('fr')),
        paSistolica: numberOrNull(data.get('paSistolica')),
        paDiastolica: numberOrNull(data.get('paDiastolica')),
        spo2: numberOrNull(data.get('spo2')),
        temperatura: numberOrNull(data.get('temperatura')),
      },
      hemograma: String(data.get('hemograma') || '').trim(),
      alergias: String(data.get('alergias') || '').trim(),
      situacion: String(data.get('situacion') || '').trim(),
      preguntas: String(data.get('preguntas') || '').trim(),
      respuesta: String(data.get('respuesta') || '').trim(),
    });
    e.currentTarget.reset();
    formBackdrop.hidden = true;
    notify('Caso clínico guardado.', 'ok');
    renderCasos();
  });

  renderCasos();
}