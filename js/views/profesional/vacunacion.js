import { getClinicalRecords, addClinicalRecord, deleteClinicalRecord, getPatients } from '../../store.js';
import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  const patients = getPatients();
  container.innerHTML = `${panelHead('Salud infantil / atención','Vacunación por paciente','Historial y próximas dosis. Los registros se guardan por cuenta.')}
    <div class="field-row">
      <div class="field"><label for="vac-paciente">Paciente</label><select id="vac-paciente"><option value="">— Selecciona —</option>${patients.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml([p.nombres, p.apellidoPaterno].filter(Boolean).join(' '))} · HC ${escapeHtml(p.hc)}</option>`).join('')}</select></div>
      <div class="field"><button class="btn btn--primary" type="button" id="vac-nuevo">+ Registrar vacuna</button></div>
    </div>
    <div id="vac-list"></div>
    <div class="notice notice--copy"><strong>Fuentes oficiales:</strong> consulta los esquemas del MINSA en <a href="https://minsadigital.minsa.gob.pe/login#/auth" target="_blank" rel="noopener">MINSA Digital</a> y <a href="https://sihce.minsa.gob.pe/login/accounts/login/" target="_blank" rel="noopener">SIHCE</a>. No existe integración automática sin API/autorización oficial.</div>
    ${disclaimer()}`;

  const listEl = container.querySelector('#vac-list');
  const renderList = () => {
    const pid = container.querySelector('#vac-paciente').value;
    const records = getClinicalRecords().filter((r) => r.tipo === 'vacunacion' && (!pid || r.datos?.patientId === pid));
    if (!records.length) { listEl.innerHTML = '<div class="lib-empty"><p>No hay vacunas registradas.</p></div>'; return; }
    listEl.innerHTML = `<div class="clinical-record-list">${records.map((r) => `
      <article class="clinical-record">
        <div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div>
        <p>${escapeHtml(Object.entries(r.datos || {}).filter(([k]) => k !== 'patientId').map(([k,v]) => `${k}: ${v}`).join(' · ').slice(0, 400))}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${escapeHtml(r.id)}">Eliminar</button>
      </article>`).join('')}</div>`;
    listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { deleteClinicalRecord(b.dataset.del); notify('Eliminado.', 'info'); renderList(); }));
  };
  container.querySelector('#vac-paciente').addEventListener('change', renderList);
  container.querySelector('#vac-nuevo').addEventListener('click', () => {
    const pid = container.querySelector('#vac-paciente').value;
    if (!pid) { notify('Selecciona un paciente.', 'error'); return; }
    const patient = getPatients().find((p) => p.id === pid);
    const vacuna = prompt('Vacuna aplicada:');
    if (!vacuna) return;
    const fecha = prompt('Fecha de aplicación (AAAA-MM-DD):', new Date().toISOString().slice(0,10)) || new Date().toISOString().slice(0,10);
    const lote = prompt('Lote:', '') || '';
    const establecimiento = prompt('Establecimiento:', '') || '';
    const obs = prompt('Observaciones:', '') || '';
    const proxima = prompt('Próxima dosis (AAAA-MM-DD):', '') || '';
    addClinicalRecord({ tipo: 'vacunacion', titulo: `${vacuna} · ${[patient?.nombres, patient?.apellidoPaterno].filter(Boolean).join(' ')}`, fecha, datos: { patientId: pid, vacuna, fechaAplicacion: fecha, lote, establecimiento, observaciones: obs, proximaDosis: proxima } });
    notify('Vacuna registrada.', 'ok'); renderList();
  });
  renderList();
}