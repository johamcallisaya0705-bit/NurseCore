/* ============================================
   views/profesional/herramientas.js
   Hub de Herramientas (Profesional).
   Conecta funciones existentes: signos vitales, kardex,
   vacunas, escalas/calculadoras, medicamentos/biblioteca,
   Nurse IA y generación local de documentos.
   ============================================ */

import { currentUser } from '../../store.js';

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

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
          <a class="btn btn--ghost" href="#/documentacion">Reporte / PDF</a>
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
  `;

  return () => {};
}

