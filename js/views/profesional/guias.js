import { panelHead, disclaimer, getByType, escapeHtml } from './common.js';

const STAGES = [
  { id: 'rn', title: 'Recién nacido', sub: 'Atención inmediata, valoración neonatal, lactancia y cuidados básicos.', terms: ['neonato','recién nacido','neonatal','cordón','lactancia'] },
  { id: 'nino', title: 'Niño y adolescente', sub: 'Valoración pediátrica, administración segura y educación familiar.', terms: ['niño','niña','pediatr','adolescente','vacunación','crecimiento'] },
  { id: 'adulto', title: 'Adulto', sub: 'Procedimientos generales, cuidados médico-quirúrgicos y urgencias.', terms: ['adulto','cateter','sonda','curación','venopunción','quirúrg','presión'] },
  { id: 'mayor', title: 'Adulto mayor', sub: 'Cuidados integrales, movilidad, prevención de lesiones y funcionalidad.', terms: ['adulto mayor','geriatr','dependencia','caídas','movilidad'] },
];

export function render(container) {
  const manuals = getByType('manual');
  container.innerHTML = `${panelHead('Consulta profesional','Guías de procedimientos','Material organizado por etapa de vida. Consulta la ficha original para revisar su alcance y referencias.')}
    <div class="clinical-grid">${STAGES.map((stage) => {
      const matches = manuals.filter((entry) => {
        const text = `${entry.title} ${(entry.tags || []).join(' ')} ${(entry.sections || []).map((s) => `${s.h} ${s.p}`).join(' ')}`.toLowerCase();
        return stage.terms.some((term) => text.includes(term));
      });
      return `<section class="clinical-card"><span class="eyebrow">Etapa de vida</span><h2>${escapeHtml(stage.title)}</h2><p>${escapeHtml(stage.sub)}</p>
        ${matches.length ? `<ul class="clinical-link-list">${matches.map((entry) => `<li><a href="#/biblioteca/ver/${encodeURIComponent(entry.id)}">${escapeHtml(entry.title)} →</a></li>`).join('')}</ul>` : '<p class="muted">No se encontraron fichas específicas para esta etapa en la biblioteca actual.</p>'}
      </section>`;
    }).join('')}</div>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Biblioteca completa de procedimientos</h2><a class="stu-inline-link" href="#/biblioteca">Abrir biblioteca →</a></div><p class="muted">${manuals.length} guías o manuales disponibles en el contenido local.</p><div class="clinical-link-list">${manuals.map((entry) => `<a href="#/biblioteca/ver/${encodeURIComponent(entry.id)}">${escapeHtml(entry.title)} →</a>`).join('')}</div></section>
    ${disclaimer('La clasificación por etapa de vida es orientativa y depende del contenido disponible. Antes de ejecutar un procedimiento, verifica indicaciones, contraindicaciones, competencias y protocolo institucional.')}`;
}
