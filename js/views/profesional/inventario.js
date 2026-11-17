import { getClinicalRecords, addClinicalRecord, deleteClinicalRecord } from '../../store.js';
import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  container.innerHTML = `${panelHead('Medicamentos','Inventario de medicamentos','Control de existencias, lotes y vencimientos.')}
    <div class="field-row">
      <div class="field"><label for="inv-nombre">Medicamento</label><input id="inv-nombre" type="text" placeholder="Nombre"></div>
      <div class="field"><label for="inv-cant">Cantidad</label><input id="inv-cant" type="number" min="0" value="0"></div>
      <div class="field"><label for="inv-lote">Lote</label><input id="inv-lote" type="text"></div>
      <div class="field"><label for="inv-venc">Vencimiento</label><input id="inv-venc" type="date"></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="inv-add">+ Registrar</button></div>
    </div>
    <div id="inv-list"></div>
    ${disclaimer('Inventario de apoyo; no sustituye el control institucional.')}`;

  const listEl = container.querySelector('#inv-list');
  const renderList = () => {
    const records = getClinicalRecords().filter((r) => r.tipo === 'inventario');
    if (!records.length) { listEl.innerHTML = '<div class="lib-empty"><p>No hay medicamentos en inventario.</p></div>'; return; }
    listEl.innerHTML = `<div class="clinical-record-list">${records.map((r) => `
      <article class="clinical-record">
        <div><strong>${escapeHtml(r.titulo)}</strong><small>Vence: ${escapeHtml(r.datos?.vencimiento || '—')}</small></div>
        <p>Cantidad: ${escapeHtml(r.datos?.cantidad ?? '—')} · Lote: ${escapeHtml(r.datos?.lote || '—')}</p>
        <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${escapeHtml(r.id)}">Eliminar</button>
      </article>`).join('')}</div>`;
    listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { deleteClinicalRecord(b.dataset.del); notify('Eliminado.', 'info'); renderList(); }));
  };
  container.querySelector('#inv-add').addEventListener('click', () => {
    const nombre = container.querySelector('#inv-nombre').value.trim();
    if (!nombre) { notify('Nombre obligatorio.', 'error'); return; }
    const cantidad = Number(container.querySelector('#inv-cant').value || 0);
    const lote = container.querySelector('#inv-lote').value.trim();
    const venc = container.querySelector('#inv-venc').value;
    addClinicalRecord({ tipo: 'inventario', titulo: nombre, fecha: new Date().toISOString().slice(0,10), datos: { nombre, cantidad, lote, vencimiento: venc } });
    notify('Registrado.', 'ok');
    container.querySelector('#inv-nombre').value = '';
    renderList();
  });
  renderList();
}