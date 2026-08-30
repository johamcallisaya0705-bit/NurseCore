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

    <div id="casos-backdrop" class="modal-overlay" hidden>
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
          <div class="field">
            <label for="caso-situacion">Situación clínica</label>
            <textarea id="caso-situacion" name="situacion" rows="4" required placeholder="Motivo de consulta, antecedentes, signos y síntomas…"></textarea>
          </div>
          <div class="field">
            <label for="caso-preguntas">Preguntas para el estudiante</label>
            <textarea id="caso-preguntas" name="preguntas" rows="3" placeholder="¿Qué valoraciones realizarías? ¿Cuál es tu hipótesis diagnóstica de enfermería?"></textarea>
          </div>
          <div class="field">
            <label for="caso-respuesta">Respuesta de referencia <small>(opcional)</small></label>
            <textarea id="caso-respuesta" name="respuesta" rows="3" placeholder="Razonamiento esperado"></textarea>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cerrar-caso>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="caso-form">Guardar caso</button>
        </div>
      </div>
    </div>
  `;

  const listEl = container.querySelector('[data-casos-list]');
  const countEl = container.querySelector('[data-casos-count]');
  const backdrop = container.querySelector('#casos-backdrop');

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
    backdrop.hidden = false;
    backdrop.innerHTML = `
      <div class="modal modal--wide" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>${escapeHtml(caso.titulo)}</h2>
          <button type="button" class="modal__close" data-cerrar-sim aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body modal__body--caso">
          <span class="ficha__sub">${escapeHtml(caso.area || 'General')}${caso.paciente ? ` · ${escapeHtml(caso.paciente)}` : ''}</span>
          <h3 class="stu-subhead">Situación clínica</h3>
          <p class="caso-cuerpo">${escapeHtml(caso.situacion)}</p>
          ${caso.preguntas ? `<h3 class="stu-subhead">Preguntas</h3><p class="caso-cuerpo">${escapeHtml(caso.preguntas)}</p>` : ''}
          ${caso.respuesta ? `<h3 class="stu-subhead">Respuesta de referencia</h3><p class="caso-cuerpo">${escapeHtml(caso.respuesta)}</p>` : ''}
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--primary" data-cerrar-sim>Entendido</button>
        </div>
      </div>
    `;
    backdrop.querySelectorAll('[data-cerrar-sim]').forEach((btn) =>
      btn.addEventListener('click', () => {
        backdrop.hidden = true;
      })
    );
  }

  container.querySelector('[data-nuevo-caso]').addEventListener('click', () => {
    backdrop.hidden = false;
  });

  backdrop.querySelectorAll('[data-cerrar-caso]').forEach((btn) =>
    btn.addEventListener('click', () => {
      backdrop.hidden = true;
    })
  );
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });

  backdrop.querySelector('#caso-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    addCaso({
      titulo: String(data.get('titulo') || '').trim(),
      area: String(data.get('area') || 'General'),
      paciente: String(data.get('paciente') || '').trim(),
      situacion: String(data.get('situacion') || '').trim(),
      preguntas: String(data.get('preguntas') || '').trim(),
      respuesta: String(data.get('respuesta') || '').trim(),
    });
    e.currentTarget.reset();
    backdrop.hidden = true;
    notify('Caso clínico guardado.', 'ok');
    renderCasos();
  });

  renderCasos();
}