/* ============================================
   views/estudiante/guias.js
   Guía de Procedimientos:
   - Procedimientos (del Manual de la biblioteca)
   - Videos recomendados
   - Enferteca (acceso a la biblioteca oficial)
   ============================================ */

import { allEntries } from '../../library.js';
import { escapeHtml } from '../../router.js';

const VIDEOS = [
  {
    titulo: 'Lavado de manos quirúrgico',
    tema: 'Bioseguridad',
    q: 'lavado de manos quirúrgico enfermería técnica',
  },
  {
    titulo: 'Toma de signos vitales correcta',
    tema: 'Valoración',
    q: 'toma de signos vitales enfermería temperatura pulso respiración presión',
  },
  {
    titulo: 'Administración segura de medicamentos',
    tema: 'Farmacología',
    q: 'regla de los 5 correctos administración de medicamentos enfermería',
  },
  {
    titulo: 'Cateterismo urinario femenino',
    tema: 'Procedimiento invasivo',
    q: 'sondaje vesical femenino técnica enfermería',
  },
  {
    titulo: 'Vendaje de miembros inferiores',
    tema: 'Cuidados',
    q: 'técnica de vendaje miembro inferior enfermería',
  },
  {
    titulo: 'RCP básico en adulto',
    tema: 'Emergencia',
    q: 'reanimación cardiopulmonar básico adulto RCP',
  },
];

export function render(container) {
  const manuales = allEntries().filter((e) => e.type === 'manual');
  const otro = allEntries().filter((e) => e.type !== 'manual');

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Guía de Procedimientos</span>
      <h1>Guías de apoyo</h1>
      <p>Procedimientos del Manual, videos prácticos y acceso a la Enferteca.</p>
    </div>

    <section class="stu-section">
      <h2 class="h2-inline">Procedimientos (Manual)</h2>
      <div class="lib-grid">
        ${manuales
          .map(
            (e) => `
            <a class="lib-card lib-card--manual" href="#/biblioteca/ver/${e.id}">
              <div class="lib-card__top"><span class="lib-card__badge">Manual</span></div>
              <h3>${escapeHtml(e.title)}</h3>
              <p>${escapeHtml(e.sections?.[0]?.p?.slice(0, 110) || '')}…</p>
              <span class="lib-card__type">${escapeHtml(e.code || '')}</span>
            </a>`
          )
          .join('')}
      </div>
    </section>

    <section class="stu-section">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Videos recomendados</h2>
      </div>
      <div class="mod-grid mod-grid--videos">
        ${VIDEOS.map(
          (v) => `
          <a class="mod-card" href="https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}" target="_blank" rel="noopener">
            <span class="mod-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M8 5v14l11-7z"/></svg>
            </span>
            <div>
              <h3>${escapeHtml(v.titulo)}</h3>
              <span class="mod-card__sub">${escapeHtml(v.tema)} · YouTube</span>
            </div>
          </a>`
        ).join('')}
      </div>
    </section>

    <section class="stu-section">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Consultas clínicas rápidas</h2>
      </div>
      <div class="lib-grid">
        ${otro
          .slice(0, 8)
          .map(
            (e) => `
            <a class="lib-card lib-card--${e.type}" href="#/biblioteca/ver/${e.id}">
              <div class="lib-card__top"><span class="lib-card__badge">${escapeHtml(e.type)}</span></div>
              <h3>${escapeHtml(e.title)}</h3>
              <p>${escapeHtml(e.sections?.[0]?.p?.slice(0, 110) || '')}…</p>
            </a>`
          )
          .join('')}
      </div>
    </section>

    <section class="stu-section">
      <a class="enferteca" href="https://enferteca.com" target="_blank" rel="noopener">
        <span class="enferteca__logo" aria-hidden="true">E</span>
        <div>
          <h3>Enferteca</h3>
          <p>La gran biblioteca digital de enfermería: más de 100 volúmenes, manuales y libros de referencia de acceso oficial.</p>
          <span class="stu-inline-link">Visitar enferteca.com →</span>
        </div>
      </a>
    </section>
  `;
}