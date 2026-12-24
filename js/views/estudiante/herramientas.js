/* ============================================
   views/estudiante/herramientas.js
   Hub "Herramientas Clínicas" (Estudiante).
   Cuadrícula de tarjetas (estilo Profesional) + vistas internas.
   ============================================ */

import { currentUser, getClinicalRecords, addClinicalRecord, deleteClinicalRecord } from '../../store.js';
import { notify } from '../../toast.js';
import * as calculadorasView from './calculadoras.js';

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function nowIso() { return new Date().toISOString().slice(0, 10); }

export function render(container) {
  const user = currentUser();
  const name = (user?.nombre || 'Estudiante').trim().split(/\s+/)[0];
  let cleanupCalc = null;
  let currentSub = null;

  function clearCalc() {
    if (typeof cleanupCalc === 'function') { try { cleanupCalc(); } catch (_) {} cleanupCalc = null; }
  }

  function renderGrid() {
    clearCalc();
    currentSub = null;
    container.innerHTML = `
      <div class="view-head tools-hero">
        <div class="tools-hero__copy">
          <span class="eyebrow">Herramientas clínicas</span>
          <h1>Estamos para apoyarte</h1>
          <p>Accesos rápidos para calcular, documentar y consultar con seguridad.</p>
        </div>
        <div class="tools-hero__badge" aria-label="Perfil estudiante">
          <span class="tools-hero__avatar">${esc((name[0] || 'E').toUpperCase())}</span>
          <div>
            <strong>Estudiante</strong>
            <small>${esc(name)}</small>
          </div>
        </div>
      </div>

      <div class="tools-grid tools-grid--professional">
        <article class="stu-panel tool-card">
          <div class="tool-card__icon tool-card__icon--calc" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15v4"/></svg>
          </div>
          <span class="eyebrow">Cálculo clínico</span>
          <h2 class="h2-inline">Calculadoras clínicas</h2>
          <p class="muted">Calculadoras médicas y clínicas para apoyo en estudio y práctica: dosis, IMC, goteo, Glasgow, conversión de glucosa y más.</p>
          <button class="btn btn--primary" type="button" data-open-sub="calculadoras">Abrir calculadoras</button>
        </article>

        <article class="stu-panel tool-card">
          <div class="tool-card__icon tool-card__icon--doc" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h6"/></svg>
          </div>
          <span class="eyebrow">Documentación</span>
          <h2 class="h2-inline">Generar documentos</h2>
          <p class="muted">Kardex, reportes de audio o texto, documentos PDF y otros documentos clínicos.</p>
          <button class="btn btn--primary" type="button" data-open-sub="documentos">Abrir</button>
        </article>

        <article class="stu-panel tool-card">
          <div class="tool-card__icon tool-card__icon--ai" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z"/><path d="M18.5 14l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"/></svg>
          </div>
          <span class="eyebrow">Asistente</span>
          <h2 class="h2-inline">Nurse IA</h2>
          <p class="muted">Entiende <strong>texto, documentos, fotos, audios y videos</strong> y genera <strong>texto y fotos</strong> como apoyo (según capacidad/configuración disponible).</p>
          <div class="tool-card__chips">
            <span class="pill">Texto</span><span class="pill">Documentos</span><span class="pill">Fotos</span><span class="pill">Audio</span><span class="pill">Video</span>
          </div>
          <p class="tool-card__notice"><strong>Supervisión humana:</strong> las respuestas deben estar supervisadas por un ser humano/profesional; no sustituyen criterio clínico ni prescripción.</p>
          <button class="btn btn--primary" type="button" data-open-sub="ia">Abrir Nurse IA</button>
        </article>
      </div>
    `;

    container.querySelectorAll('[data-open-sub]').forEach((btn) => {
      btn.addEventListener('click', () => openSub(btn.dataset.openSub));
    });
  }

  function openSub(which) {
    if (which === 'ia') { window.location.hash = '#/NurseCorum-ai'; return; }
    if (which === 'calculadoras') return renderCalculadoras();
    if (which === 'documentos') return renderDocumentos();
  }

  function renderCalculadoras() {
    clearCalc();
    currentSub = 'calculadoras';
    container.innerHTML = `
      <div class="view-head view-head--row">
        <div>
          <button type="button" class="btn btn--ghost btn--sm" data-tools-back style="margin-bottom:8px;display:inline-flex;">← Volver a Herramientas</button>
          <span class="eyebrow">Cálculo clínico</span>
          <h1>Calculadoras clínicas</h1>
          <p>Calculadoras médicas y listado de calculadoras clínicas para práctica y estudio.</p>
        </div>
      </div>
      <div id="tools-calc-mount"></div>`;
    container.querySelector('[data-tools-back]')?.addEventListener('click', renderGrid);
    const mount = container.querySelector('#tools-calc-mount');
    if (mount) cleanupCalc = calculadorasView.render(mount);
  }

  function renderDocumentos() {
    clearCalc();
    currentSub = 'documentos';
    container.innerHTML = `
      <div class="view-head view-head--row">
        <div>
          <button type="button" class="btn btn--ghost btn--sm" data-tools-back style="margin-bottom:8px;display:inline-flex;">← Volver a Herramientas</button>
          <span class="eyebrow">Documentación</span>
          <h1>Generar documentos</h1>
          <p>Borradores locales (offline). Revisa antes de compartir o imprimir.</p>
        </div>
        <button class="btn btn--primary" type="button" data-open-docs>+ Generar documento</button>
      </div>

      <div class="stu-panel" style="margin-bottom:16px;">
        <div class="stu-panel__head">
          <div>
            <h2 class="h2-inline">Borradores guardados</h2>
            <p class="stu-hint">Kardex, reportes de audio o texto, documentos PDF y otros.</p>
          </div>
        </div>
        <div data-doc-list></div>
      </div>

      <div class="modal-overlay" id="tools-docs-modal" hidden>
        <div class="modal modal--wide" role="dialog" aria-modal="true" aria-labelledby="tools-docs-title">
          <div class="modal__head">
            <div>
              <h2 id="tools-docs-title">Generar documentos</h2>
              <p class="stu-hint" style="margin:4px 0 0;">Borradores locales (offline). Revisa antes de compartir o imprimir.</p>
            </div>
            <button type="button" class="modal__close" data-docs-close aria-label="Cerrar">×</button>
          </div>
          <div class="modal__body">
            <div class="tools-docs__grid">
              <div class="field">
                <label for="doc-type">Tipo de documento</label>
                <select id="doc-type">
                  <option value="Kardex">Kardex</option>
                  <option value="Reporte de audio a texto">Reporte de audio a texto</option>
                  <option value="Documento PDF">Documento PDF</option>
                  <option value="Otro documento clínico">Otro documento clínico</option>
                </select>
              </div>
              <div class="field">
                <label for="doc-title">Título</label>
                <input id="doc-title" type="text" placeholder="Ej. Kardex - Paciente / práctica" />
              </div>
              <div class="field" style="grid-column:1/-1;">
                <label for="doc-body">Contenido / transcripción</label>
                <textarea id="doc-body" rows="6" placeholder="Escribe o pega aquí el contenido. Para audio a texto, pega la transcripción o usa el dictado del navegador si está disponible."></textarea>
                <p class="stu-hint" data-doc-audio-hint>Audio a texto: la transcripción automática requiere integración/soporte del navegador; por ahora puedes pegar o dictar el texto y guardarlo como reporte.</p>
              </div>
              <div class="tools-docs__actions" style="grid-column:1/-1;">
                <button class="btn btn--primary" type="button" data-doc-save>Guardar borrador</button>
                <button class="btn btn--ghost" type="button" data-doc-print>Imprimir / Guardar como PDF</button>
                <button class="btn btn--ghost" type="button" data-doc-clear>Limpiar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('[data-tools-back]')?.addEventListener('click', renderGrid);

    const typeEl = container.querySelector('#doc-type');
    const titleEl = container.querySelector('#doc-title');
    const bodyEl = container.querySelector('#doc-body');
    const listEl = container.querySelector('[data-doc-list]');
    const docsModal = container.querySelector('#tools-docs-modal');

    function renderDocs() {
      const docs = getClinicalRecords().filter((r) => r.tipo === 'documento').slice(0, 20);
      listEl.innerHTML = docs.length ? `
        <ul class="mi-notes__list">
          ${docs.map((d) => `
            <li class="mi-notes__item">
              <div class="mi-notes__item-head">
                <span class="mi-notes__kind mi-notes__kind--texto">${esc(d.subtipo || 'Documento')}</span>
                <small>${esc((d.fecha || '').slice(0, 10))}</small>
                <button type="button" class="stu-event__del" data-del-doc="${esc(d.id)}" aria-label="Eliminar">×</button>
              </div>
              <strong style="display:block;font-size:0.88rem;">${esc(d.titulo || 'Sin título')}</strong>
              ${d.contenido ? `<p>${esc(String(d.contenido).slice(0, 220))}${String(d.contenido).length > 220 ? '.' : ''}</p>` : ''}
            </li>`).join('')}
        </ul>` : '<p class="stu-hint">No hay borradores guardados todavía.</p>';

      listEl.querySelectorAll('[data-del-doc]').forEach((btn) => btn.addEventListener('click', () => {
        deleteClinicalRecord(btn.getAttribute('data-del-doc'));
        renderDocs();
        notify('Documento eliminado.', 'info');
      }));
    }

    const openDocs = () => { if (docsModal) { docsModal.hidden = false; titleEl?.focus(); } };
    const closeDocs = () => { if (docsModal) docsModal.hidden = true; };
    container.querySelector('[data-open-docs]')?.addEventListener('click', openDocs);
    container.querySelectorAll('[data-docs-close]').forEach((btn) => btn.addEventListener('click', closeDocs));
    docsModal?.addEventListener('click', (e) => { if (e.target === docsModal) closeDocs(); });

    container.querySelector('[data-doc-save]')?.addEventListener('click', () => {
      const contenido = String(bodyEl?.value || '').trim();
      const titulo = String(titleEl?.value || '').trim();
      if (!contenido && !titulo) { notify('Escribe un título o contenido para guardar.', 'error'); return; }
      addClinicalRecord({
        tipo: 'documento',
        subtipo: String(typeEl?.value || 'Documento'),
        titulo: titulo || String(typeEl?.value || 'Documento'),
        contenido,
        fecha: nowIso(),
      });
      if (bodyEl) bodyEl.value = '';
      if (titleEl) titleEl.value = '';
      renderDocs();
      notify('Borrador guardado localmente.', 'ok');
    });

    container.querySelector('[data-doc-print]')?.addEventListener('click', () => {
      const titulo = String(titleEl?.value || typeEl?.value || 'Documento').trim();
      const contenido = String(bodyEl?.value || '').trim();
      const win = window.open('', '_blank', 'width=900,height=700');
      if (!win) { notify('No se pudo abrir la ventana de impresión. Permite ventanas emergentes.', 'error'); return; }
      const safe = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${safe(titulo)}</title>
        <style>body{font-family:Arial,sans-serif;margin:40px;color:#1f2a2e;line-height:1.5}h1{font-size:20px;margin:0 0 8px}.meta{color:#5a6a70;font-size:12px;margin-bottom:20px}.content{white-space:pre-wrap;font-size:14px}</style>
        </head><body><h1>${safe(titulo)}</h1><div class="meta">NurseCorum · ${safe(String(typeEl?.value || 'Documento'))} · ${safe(nowIso())}</div><div class="content">${safe(contenido || '(Sin contenido)')}</div><script>window.print();</script></body></html>`);
      win.document.close();
    });

    container.querySelector('[data-doc-clear]')?.addEventListener('click', () => {
      if (titleEl) titleEl.value = '';
      if (bodyEl) bodyEl.value = '';
    });

    renderDocs();
  }

  renderGrid();
  return () => clearCalc();
}
