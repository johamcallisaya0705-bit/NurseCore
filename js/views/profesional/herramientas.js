/* ============================================
   views/profesional/herramientas.js
   Hub de Herramientas (Profesional).
   Conecta funciones existentes: signos vitales, kardex,
   vacunas, escalas/calculadoras, medicamentos/biblioteca,
   Nurse IA y generación local de documentos.
   ============================================ */

import { currentUser, getClinicalRecords, addClinicalRecord, deleteClinicalRecord } from '../../store.js';
import { notify } from '../../toast.js';

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function nowIso() { return new Date().toISOString().slice(0, 10); }

export function render(container) {
  const user = currentUser();
  const name = (user?.nombre || 'Profesional').trim().split(/\s+/)[0];

  container.innerHTML = `
    <div class="view-head tools-hero">
      <div class="tools-hero__copy">
        <span class="eyebrow">Herramientas clínicas</span>
        <h1>Estamos para apoyarte</h1>
        <p>Accesos clínicos rápidos para atención, documentación y consulta segura.</p>
      </div>
      <div class="tools-hero__badge" aria-label="Perfil profesional">
        <span class="tools-hero__avatar">${esc((name[0] || 'P').toUpperCase())}</span>
        <div>
          <strong>Profesional</strong>
          <small>${esc(name)}</small>
        </div>
      </div>
    </div>

    <div class="tools-grid tools-grid--professional">
      <article class="stu-panel tool-card">
        <div class="tool-card__icon tool-card__icon--vitals" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 12h-4l-2.5 6L9.5 6 7 12H2"/></svg>
        </div>
        <span class="eyebrow">Seguimiento</span>
        <h2 class="h2-inline">Pacientes / Signos vitales</h2>
        <p class="muted">Visualización vinculada al paciente y su seguimiento, con registro y consulta de signos vitales y controles.</p>
        <div class="tool-card__actions-row">
          <a class="btn btn--primary" href="#/signos-vitales">Abrir pacientes</a>
          <a class="btn btn--ghost" href="#/signos-etapas">Signos por etapa</a>
        </div>
      </article>

      <article class="stu-panel tool-card">
        <div class="tool-card__icon tool-card__icon--doc" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h6"/></svg>
        </div>
        <span class="eyebrow">Documentación</span>
        <h2 class="h2-inline">Generar documentos</h2>
        <p class="muted">Kardex, reportes de audio o texto, documentos PDF y otros casos clínicos.</p>
        <div class="tool-card__actions-row">
          <a class="btn btn--primary" href="#/kardex">Abrir Kardex</a>
          <button class="btn btn--ghost" type="button" data-open-docs>Reporte / PDF</button>
        </div>
      </article>

      <article class="stu-panel tool-card">
        <div class="tool-card__icon tool-card__icon--vaccine" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m17 3 4 4-2 2-4-4 2-2ZM14 6l4 4-7 7H7v-4l7-7ZM3 21l4-4"/></svg>
        </div>
        <span class="eyebrow">Prevención</span>
        <h2 class="h2-inline">Vacunas</h2>
        <p class="muted">Acceso/módulo dedicado a vacunación para consulta y seguimiento.</p>
        <a class="btn btn--primary" href="#/vacunacion">Abrir vacunas</a>
      </article>

      <article class="stu-panel tool-card">
        <div class="tool-card__icon tool-card__icon--calc" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15v4"/></svg>
        </div>
        <span class="eyebrow">Cálculo clínico</span>
        <h2 class="h2-inline">Escalas y calculadoras</h2>
        <p class="muted">Reúne todas las calculadoras y escalas clínicas necesarias para la valoración y toma de decisiones.</p>
        <a class="btn btn--primary" href="#/calculadoras-clinicas">Abrir escalas y calculadoras</a>
      </article>

      <article class="stu-panel tool-card">
        <div class="tool-card__icon tool-card__icon--med" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 2h4v4h4v4h-4v4h-4v-4H6V6h4V2Z"/><path d="M6 18h12"/></svg>
        </div>
        <span class="eyebrow">Farmacología</span>
        <h2 class="h2-inline">Medicamentos</h2>
        <p class="muted">Listado y consulta de medicamentos vinculado con la Biblioteca y el vademécum clínico.</p>
        <div class="tool-card__actions-row">
          <a class="btn btn--primary" href="#/farmacologia">Vademécum</a>
          <a class="btn btn--ghost" href="#/biblioteca">Biblioteca</a>
        </div>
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
        <a class="btn btn--primary" href="#/NurseCorum-ai">Abrir Nurse IA</a>
      </article>
    </div>

    <section class="stu-panel tools-docs" id="tools-docs-panel">
      <div class="stu-panel__head">
        <div>
          <h2 class="h2-inline">Generar documentos / reportes</h2>
          <p class="stu-hint">Borradores locales (offline). Útil para Kardex, reportes de audio o texto, PDF y otros casos clínicos.</p>
        </div>
        <span class="pill">Local</span>
      </div>
      <div class="tools-docs__grid">
        <div class="field">
          <label for="doc-type">Tipo de documento</label>
          <select id="doc-type">
            <option value="Kardex (borrador)">Kardex (borrador)</option>
            <option value="Reporte de audio a texto">Reporte de audio a texto</option>
            <option value="Documento PDF">Documento PDF</option>
            <option value="Reporte clínico">Reporte clínico</option>
            <option value="Otro caso clínico">Otro caso clínico</option>
          </select>
        </div>
        <div class="field">
          <label for="doc-title">Título</label>
          <input id="doc-title" type="text" placeholder="Ej. Reporte de turno / nota clínica" />
        </div>
        <div class="field" style="grid-column:1/-1;">
          <label for="doc-body">Contenido / transcripción</label>
          <textarea id="doc-body" rows="6" placeholder="Escribe o pega el contenido. Para audio a texto, pega la transcripción (la transcripción automática depende de integración/soporte del navegador)."></textarea>
        </div>
        <div class="tools-docs__actions" style="grid-column:1/-1;">
          <button class="btn btn--primary" type="button" data-doc-save>Guardar borrador</button>
          <button class="btn btn--ghost" type="button" data-doc-print>Imprimir / Guardar como PDF</button>
          <button class="btn btn--ghost" type="button" data-doc-clear>Limpiar</button>
        </div>
      </div>
      <div class="tools-docs__list-wrap">
        <h3 class="h2-inline" style="font-size:1rem;margin:0 0 8px;">Borradores guardados</h3>
        <div data-doc-list></div>
      </div>
    </section>
  `;

  const typeEl = container.querySelector('#doc-type');
  const titleEl = container.querySelector('#doc-title');
  const bodyEl = container.querySelector('#doc-body');
  const listEl = container.querySelector('[data-doc-list]');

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
            ${d.contenido ? `<p>${esc(String(d.contenido).slice(0, 220))}${String(d.contenido).length > 220 ? '…' : ''}</p>` : ''}
          </li>`).join('')}
      </ul>` : '<p class="stu-hint">No hay borradores guardados todavía.</p>';
    listEl.querySelectorAll('[data-del-doc]').forEach((btn) => btn.addEventListener('click', () => {
      deleteClinicalRecord(btn.getAttribute('data-del-doc'));
      renderDocs();
      notify('Documento eliminado.', 'info');
    }));
  }

  container.querySelector('[data-open-docs]')?.addEventListener('click', () => {
    container.querySelector('#tools-docs-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    titleEl?.focus();
  });
  container.querySelector('[data-doc-save]')?.addEventListener('click', () => {
    const contenido = String(bodyEl?.value || '').trim();
    const titulo = String(titleEl?.value || '').trim();
    if (!contenido && !titulo) { notify('Escribe un título o contenido para guardar.', 'error'); return; }
    addClinicalRecord({ tipo: 'documento', subtipo: String(typeEl?.value || 'Documento'), titulo: titulo || String(typeEl?.value || 'Documento'), contenido, fecha: nowIso() });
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
  container.querySelector('[data-doc-clear]')?.addEventListener('click', () => { if (titleEl) titleEl.value = ''; if (bodyEl) bodyEl.value = ''; });

  renderDocs();
  return () => {};
}

