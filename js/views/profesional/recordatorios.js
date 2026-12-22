import { getClinicalRecords, addClinicalRecord, deleteClinicalRecord, getPatients } from '../../store.js';
import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  container.innerHTML = `${panelHead('Organización','Recordatorios y notificaciones','Alertas vinculadas a pacientes, medicamentos y agenda.')}
    <div class="field-row">
      <div class="field"><label for="rec-titulo">Título</label><input id="rec-titulo" type="text" placeholder="Ej. Administrar medicamento X"></div>
      <div class="field"><label for="rec-fecha">Fecha</label><input id="rec-fecha" type="date" value="${new Date().toISOString().slice(0,10)}"></div>
      <div class="field"><label for="rec-hora">Hora</label><input id="rec-hora" type="time" value="08:00"></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="rec-prioridad">Prioridad</label><select id="rec-prioridad"><option value="normal">Normal</option><option value="alta">Alta</option><option value="critica">Crítica</option></select></div>
      <div class="field"><label for="rec-paciente">Paciente (opcional)</label><select id="rec-paciente"><option value="">—</option>${getPatients().map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml([p.nombres, p.apellidoPaterno].filter(Boolean).join(' '))}</option>`).join('')}</select></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="rec-add">+ Agregar</button></div>
    </div>
    <div class="field"><label for="rec-detalle">Detalle</label><textarea id="rec-detalle" rows="2" placeholder="Detalle del recordatorio"></textarea></div>
    <div id="rec-list"></div>
    ${disclaimer('Las notificaciones del navegador requieren permiso. No sustituyen protocolos institucionales.')}`;

  const listEl = container.querySelector('#rec-list');
  const renderList = () => {
    const records = getClinicalRecords().filter((r) => r.tipo === 'recordatorio');
    if (!records.length) { listEl.innerHTML = '<div class="lib-empty"><p>No hay recordatorios.</p></div>'; return; }
    listEl.innerHTML = `<div class="clinical-record-list">${records.map((r) => `
      <article class="clinical-record">
        <div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')} ${escapeHtml(r.datos?.hora || '')} · ${escapeHtml(r.datos?.prioridad || 'normal')}</small></div>
        <p>${escapeHtml(r.datos?.detalle || '')}</p>
        <div class="lib-form__actions">
          <button class="btn btn--ghost btn--sm" type="button" data-done="${escapeHtml(r.id)}">Completado</button>
          <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${escapeHtml(r.id)}">Eliminar</button>
        </div>
      </article>`).join('')}</div>`;
    listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { deleteClinicalRecord(b.dataset.del); notify('Eliminado.', 'info'); renderList(); }));
    listEl.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => { notify('Marcado como completado.', 'ok'); }));
  };
  container.querySelector('#rec-add').addEventListener('click', () => {
    const titulo = container.querySelector('#rec-titulo').value.trim();
    if (!titulo) { notify('El título es obligatorio.', 'error'); return; }
    const fecha = container.querySelector('#rec-fecha').value;
    const hora = container.querySelector('#rec-hora').value;
    const prioridad = container.querySelector('#rec-prioridad').value;
    const paciente = container.querySelector('#rec-paciente').value;
    const detalle = container.querySelector('#rec-detalle').value.trim();
    addClinicalRecord({ tipo: 'recordatorio', titulo, fecha, datos: { hora, prioridad, paciente, detalle, completado: false } });
    notify('Recordatorio guardado.', 'ok');
    container.querySelector('#rec-titulo').value = '';
    container.querySelector('#rec-detalle').value = '';
    renderList();
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(titulo, { body: detalle || 'Recordatorio NurseCorum' });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  });
  renderList();
}
