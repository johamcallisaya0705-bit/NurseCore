import { getClinicalRecords, addClinicalRecord, deleteClinicalRecord, getPatients } from '../../store.js';
import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  const patients = getPatients();
  container.innerHTML = `${panelHead('Atención clínica','Kardex de enfermería','Registros organizados por paciente y horario. Selecciona un paciente para ver o crear su Kardex.')}
    <div class="field-row">
      <div class="field"><label for="kardex-paciente">Paciente (HC o nombre)</label>
        <select id="kardex-paciente"><option value="">— Selecciona —</option>${patients.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml([p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' '))} · HC ${escapeHtml(p.hc)}</option>`).join('')}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="kardex-nuevo">+ Nuevo registro</button></div>
    </div>
    <div id="kardex-list"></div>
    ${disclaimer('El Kardex es un registro de apoyo. Las prescripciones y validaciones clínicas deben realizarse conforme a la normativa institucional.')}`;

  const listEl = container.querySelector('#kardex-list');
  const renderList = () => {
    const pid = container.querySelector('#kardex-paciente').value;
    const records = getClinicalRecords().filter((r) => r.tipo === 'kardex' && (!pid || r.datos?.patientId === pid));
    if (!records.length) { listEl.innerHTML = '<div class="lib-empty"><p>No hay registros de Kardex para este paciente.</p></div>'; return; }
    listEl.innerHTML = `<div class="clinical-record-list">${records.map((r) => `
      <article class="clinical-record">
        <div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div>
        <p>${escapeHtml(Object.entries(r.datos || {}).filter(([k]) => k !== 'patientId').map(([k,v]) => `${k}: ${v}`).join(' · ').slice(0, 400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${escapeHtml(r.id)}">Eliminar</button>
      </article>`).join('')}</div>`;
    listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      deleteClinicalRecord(b.dataset.del); notify('Registro eliminado.', 'info'); renderList();
    }));
  };
  container.querySelector('#kardex-paciente').addEventListener('change', renderList);
  container.querySelector('#kardex-nuevo').addEventListener('click', async () => {
    const pid = container.querySelector('#kardex-paciente').value;
    if (!pid) { notify('Selecciona un paciente primero.', 'error'); return; }
    const patient = getPatients().find((p) => p.id === pid);
    const titulo = prompt('Título del registro (ej. Kardex ingreso):');
    if (!titulo) return;
    const datos = {
      patientId: pid,
      servicio: prompt('Servicio:', patient?.servicio || '') || '',
      medicamento: prompt('Medicamento:', '') || '',
      dosis: prompt('Dosis prescrita:', '') || '',
      via: prompt('Vía:', '') || '',
      frecuencia: prompt('Frecuencia:', '') || '',
      horario: prompt('Horario:', '') || '',
      intervenciones: prompt('Intervenciones:', '') || '',
      alergias: patient?.alergias || '',
      dieta: prompt('Dieta:', '') || '',
      observaciones: prompt('Observaciones:', '') || '',
    };
    addClinicalRecord({ tipo: 'kardex', titulo: `${titulo} · ${[patient?.nombres, patient?.apellidoPaterno].filter(Boolean).join(' ')}`, fecha: new Date().toISOString().slice(0,10), datos });
    notify('Kardex guardado.', 'ok'); renderList();
  });
  renderList();
}