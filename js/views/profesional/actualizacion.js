import { panelHead, disclaimer, escapeHtml, saveRecord, clinicalRecords, bindDeleteRecords, notify, hoy } from './common.js';
import { getClinicalPrefs } from '../../store.js';

const SOURCES = [
  { title: 'Ministerio de Salud del Perú (MINSA)', desc: 'Normas técnicas, documentos normativos, alertas y publicaciones oficiales.', url: 'https://www.gob.pe/minsa', query: 'enfermería norma técnica' },
  { title: 'Biblioteca Virtual en Salud (BVS)', desc: 'Literatura científica y recursos de salud para búsquedas bibliográficas.', url: 'https://bvsalud.org/', query: 'enfermería' },
  { title: 'PubMed', desc: 'Base bibliográfica biomédica; filtra por fecha, tipo de estudio y población.', url: 'https://pubmed.ncbi.nlm.nih.gov/', query: 'nursing' },
  { title: 'Organización Mundial de la Salud (OMS)', desc: 'Guías, fichas técnicas y publicaciones internacionales.', url: 'https://www.who.int/es', query: 'nursing' },
];

export function render(container) {
  const today = new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'long',year:'numeric'});
  const renderList = () => {
    const box = container.querySelector('[data-update-list]');
    const records = clinicalRecords('resumen-cientifico');
    box.innerHTML = records.length ? `<div class="clinical-record-list">${records.map((r)=>`<article class="clinical-record"><div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div><p>${escapeHtml(r.datos?.resumen || '')}</p>${r.datos?.url?`<a href="${escapeHtml(r.datos.url)}" target="_blank" rel="noopener">Abrir fuente →</a>`:''}<button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-delete-record="${escapeHtml(r.id)}">Eliminar</button></article>`).join('')}</div>` : '<p class="muted">Aún no guardaste resúmenes en este dispositivo.</p>';
    bindDeleteRecords(container, renderList);
  };
  container.innerHTML = `${panelHead('Vigilancia del conocimiento','Actualización científica','Accede a fuentes primarias y registra resúmenes propios de artículos, alertas o cambios de protocolo.')}
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Directorio de fuentes</h2><span class="pill">Consulta: ${escapeHtml(today)}</span></div><p class="muted">La fecha corresponde a la consulta de este directorio; no significa que cada portal haya publicado contenido hoy ni que exista un feed sincronizado.</p><div class="clinical-grid">${SOURCES.map((source)=>`<article class="clinical-card"><h3>${escapeHtml(source.title)}</h3><p>${escapeHtml(source.desc)}</p><a href="${source.url}" target="_blank" rel="noopener">Visitar fuente →</a><a class="stu-inline-link" href="${source.url}${source.url.includes('pubmed')?'?term=':'?search='}${encodeURIComponent(source.query)}" target="_blank" rel="noopener">Buscar enfermería →</a></article>`).join('')}</div></section>
    <section class="stu-panel"><h2 class="h2-inline">Registrar una lectura o revisión de protocolo</h2><form data-update-form><div class="field"><label for="upd-title">Título del artículo / protocolo</label><input id="upd-title" name="titulo" required maxlength="180"></div><div class="field-row"><div class="field"><label for="upd-type">Tipo</label><select id="upd-type" name="tipo"><option>Artículo</option><option>Revisión de protocolo</option><option>Alerta sanitaria</option><option>Actualización normativa</option></select></div><div class="field"><label for="upd-date">Fecha de lectura</label><input id="upd-date" name="fecha" type="date" value="${hoy()}" required></div></div><div class="field"><label for="upd-source">URL de la fuente</label><input id="upd-source" name="url" type="url" placeholder="https://…"></div><div class="field"><label for="upd-summary">Resumen y relevancia clínica</label><textarea id="upd-summary" name="resumen" rows="4" required></textarea></div><button class="btn btn--primary" type="submit">Guardar resumen</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Mis resúmenes</h2><div data-update-list></div></section>
    ${disclaimer('NurseCorum no descarga ni valida artículos automáticamente en esta versión. Verifica fecha, diseño, población, limitaciones, conflictos de interés y vigencia del protocolo antes de trasladar conclusiones a la práctica.')}`;
  container.querySelector('[data-update-form]').addEventListener('submit',(event)=>{
    event.preventDefault(); const data=new FormData(event.currentTarget); const title=String(data.get('titulo')).trim();
    saveRecord({tipo:'resumen-cientifico',titulo,fecha:String(data.get('fecha')||''),datos:{tipo:String(data.get('tipo')||''),url:String(data.get('url')||''),resumen:String(data.get('resumen')||'').trim()}});
    event.currentTarget.reset(); container.querySelector('#upd-date').value=hoy(); notify('Resumen guardado.','ok'); renderList();
  });
  renderList();
}

