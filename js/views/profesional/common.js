import { addClinicalRecord, getClinicalRecords, deleteClinicalRecord, isFav, toggleFav } from '../../store.js';
import { allEntries } from '../../library.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

export { escapeHtml, notify, allEntries, isFav, toggleFav };

export function hoy(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
export function ahoraLocal(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${hoy(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
export function panelHead(eyebrow, title, desc = '') {
  return `<div class="view-head"><span class="eyebrow">${escapeHtml(eyebrow)}</span><h1>${escapeHtml(title)}</h1>${desc ? `<p>${escapeHtml(desc)}</p>` : ''}</div>`;
}
export function disclaimer(text = 'Herramienta de apoyo. Verifica la información con la normativa vigente, el protocolo institucional y el criterio del profesional responsable.') {
  return `<div class="clinical-disclaimer" role="note"><strong>Importante</strong><span>${escapeHtml(text)}</span></div>`;
}
export function clinicalRecords(type) { return getClinicalRecords().filter((item) => !type || item.tipo === type); }
export function saveRecord(record) { return addClinicalRecord({ fecha: hoy(), ...record }); }
export function removeRecord(id, rerender) {
  deleteClinicalRecord(id);
  notify('Registro eliminado de este dispositivo.', 'info');
  if (typeof rerender === 'function') rerender();
}
export function listRecords(records, empty = 'Todavía no hay registros.') {
  if (!records.length) return `<div class="lib-empty"><p>${escapeHtml(empty)}</p></div>`;
  return `<div class="clinical-record-list">${records.map((r) => `
    <article class="clinical-record"><div><strong>${escapeHtml(r.titulo || r.tipo || 'Registro')}</strong><small>${escapeHtml(r.fecha || new Date(r.creado || Date.now()).toLocaleDateString('es-PE'))}</small></div>
    <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-delete-record="${escapeHtml(r.id)}">Eliminar</button>
    ${r.datos?.resumen ? `<p>${escapeHtml(r.datos.resumen)}</p>` : ''}
  </article>`).join('')}</div>`;
}
export function bindDeleteRecords(container, callback) {
  container.querySelectorAll('[data-delete-record]').forEach((button) => button.addEventListener('click', () => {
    removeRecord(button.dataset.deleteRecord, callback);
  }));
}
export function field(label, name, type = 'text', extra = '') {
  return `<div class="field"><label for="${name}">${escapeHtml(label)}</label><input id="${name}" name="${name}" type="${type}" ${extra}></div>`;
}
export function textArea(label, name, rows = 3, placeholder = '') {
  return `<div class="field"><label for="${name}">${escapeHtml(label)}</label><textarea id="${name}" name="${name}" rows="${rows}" placeholder="${escapeHtml(placeholder)}"></textarea></div>`;
}
export function getByType(type) { return allEntries().filter((entry) => entry.type === type); }
export function selectOptions(items, label = (x) => `${x.code || ''} ${x.title}`.trim()) {
  return items.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(label(item))}</option>`).join('');
}
