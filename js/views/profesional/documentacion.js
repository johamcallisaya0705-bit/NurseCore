import { panelHead, disclaimer, saveRecord, clinicalRecords, listRecords, bindDeleteRecords, hoy, ahoraLocal, escapeHtml, notify } from './common.js';

const TEMPLATES = [
  { id: 'soapie', title: 'SOAPIE', fields: [['S · Subjetivo','subjetivo'],['O · Objetivo','objetivo'],['A · Análisis / valoración','analisis'],['P · Plan','plan'],['I · Intervención','intervencion'],['E · Evaluación','evaluacion']] },
  { id: 'signos-registro', title: 'Registro de signos vitales', fields: [['Frecuencia cardiaca (lpm)','fc','number'],['Frecuencia respiratoria (rpm)','fr','number'],['Presión sistólica (mmHg)','pas','number'],['Presión diastólica (mmHg)','pad','number'],['SpO₂ (%)','spo2','number'],['Temperatura (°C)','temp','number'],['Observaciones','obs']] },
  { id: 'balance', title: 'Balance hídrico', fields: [['Ingresos (mL)','ingresos','number'],['Egresos (mL)','egresos','number'],['Periodo','periodo'],['Detalle de ingresos / egresos','detalle']] },
  { id: 'turno', title: 'Entrega y recepción de turno', fields: [['Situación actual','situacion'],['Antecedentes relevantes','antecedentes'],['Valoración','valoracion'],['Pendientes y riesgos','pendientes'],['Receptor / responsable','responsable']] },
  { id: 'nota', title: 'Notas de enfermería', fields: [['Nota','nota']] },
  { id: 'evolucion', title: 'Evolución de enfermería', fields: [['Evolución / respuesta','evolucion'],['Cuidados realizados','cuidados'],['Plan / pendientes','pendientes']] },
  { id: 'checklist', title: 'Lista de verificación de procedimientos', fields: [['Procedimiento','procedimiento'],['Identificación y consentimiento','identificacion'],['Higiene de manos y EPP','bioseguridad'],['Material y equipo','material'],['Ejecución según protocolo','ejecucion'],['Evaluación y registro','evaluacion'],['Observaciones','observaciones']] },
];
const RECORD_TYPE = Object.fromEntries(TEMPLATES.map((item) => [item.id, item.title]));

export function render(container) {
  const activeType = 'soapie';
  container.innerHTML = `${panelHead('Registro clínico','Documentación de enfermería','Plantillas de apoyo para elaborar registros estructurados. Selecciona el formato y conserva el registro en tu cuenta.')}
    <div class="clinical-tabs">${TEMPLATES.map((t) => `<button class="clinical-tab${t.id === activeType ? ' is-active' : ''}" type="button" data-doc-tab="${t.id}">${escapeHtml(t.title)}</button>`).join('')}</div>
    <section class="stu-panel"><form data-doc-form><div class="field-row"><div class="field"><label for="doc-paciente">Identificador o iniciales del paciente</label><input id="doc-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div><div class="field"><label for="doc-fecha">Fecha y hora</label><input id="doc-fecha" name="fecha" type="datetime-local" required></div></div><div data-doc-fields></div><button class="btn btn--primary" type="submit">Guardar documentación</button></form></section>
    <section class="stu-panel"><div class="stu-panel__head"><h2 class="h2-inline">Registros guardados</h2><span class="stu-hint">Almacenados en este perfil</span></div><div data-doc-list></div></section>
    ${disclaimer('No se envía información a una historia clínica oficial. Usa identificadores mínimos en esta herramienta de demostración; protege la confidencialidad y realiza el registro definitivo en el sistema autorizado de tu institución.')}`;
  let selected = activeType;
  const renderFields = () => {
    const template = TEMPLATES.find((t) => t.id === selected);
    container.querySelector('[data-doc-fields]').innerHTML = template.fields.map(([label, name, type = 'text']) => `<div class="field"><label for="doc-${name}">${escapeHtml(label)}</label>${['nota','detalle','observaciones','pendientes','evolucion','cuidados','situacion','antecedentes','valoracion','subjetivo','objetivo','analisis','plan','intervencion','evaluacion'].includes(name) ? `<textarea id="doc-${name}" name="${name}" rows="3"></textarea>` : `<input id="doc-${name}" name="${name}" type="${type}" step="any">`}</div>`).join('');
    container.querySelectorAll('[data-doc-tab]').forEach((button) => button.classList.toggle('is-active', button.dataset.docTab === selected));
  };
  const renderList = () => {
    const records = clinicalRecords(selected);
    const box = container.querySelector('[data-doc-list]');
    box.innerHTML = records.length ? `<div class="clinical-record-list">${records.map((r) => `<article class="clinical-record"><div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div><p>${escapeHtml(r.datos?.resumen || Object.entries(r.datos || {}).filter(([key]) => key !== 'paciente').map(([k,v]) => `${k}: ${v}`).join(' · ').slice(0,300))}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${escapeHtml(r.id)}">Eliminar</button></article>`).join('')}</div>` : '<div class="lib-empty"><p>No hay registros de este formato.</p></div>';
    bindDeleteRecords(container, renderList);
  };
  container.querySelectorAll('[data-doc-tab]').forEach((button) => button.addEventListener('click', () => { selected = button.dataset.docTab; renderFields(); renderList(); }));
  container.querySelector('[data-doc-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const patient = String(data.get('paciente') || '').trim();
    const fecha = String(data.get('fecha') || '').slice(0,10) || hoy();
    const values = {};
    for (const [key, value] of data.entries()) if (key !== 'paciente' && key !== 'fecha') values[key] = value === '' ? null : (['number'].includes(container.querySelector(`[name="${key}"]`)?.type) ? Number(value) : String(value).trim());
    if (selected === 'balance') values.balanceNetoMl = Number(values.ingresos || 0) - Number(values.egresos || 0);
    saveRecord({ tipo: selected, titulo: `${RECORD_TYPE[selected]} · ${patient || 'Sin identificador'}`, fecha, datos: { paciente: patient, ...values } });
    event.currentTarget.reset();
    container.querySelector('#doc-fecha').value = ahoraLocal();
    notify('Registro guardado.', 'ok'); renderList();
  });
  container.querySelector('#doc-fecha').value = ahoraLocal();
  renderFields(); renderList();
}
