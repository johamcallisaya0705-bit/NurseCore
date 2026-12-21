/* ============================================
   components/agenda.js
   Núcleo compartido de «Mi Agenda»: prioridades
   de 4 niveles, formato de fechas, tarjetas
   compactas y diálogos de creación / edición.
   Todos los datos viven en store.js (IndexedDB),
   así que Panel y Mi Agenda comparten la misma
   fuente de verdad.
   ============================================ */

import { getEvents, upsertEvent, deleteEvent, getPatients } from '../store.js';
import { notify } from '../toast.js';

export const PRIORIDADES = [
  { id: 'baja', label: 'No prioritario', short: 'Baja', color: '#4F80B6' },
  { id: 'media', label: 'Un poco prioritario', short: 'Media', color: '#4E9A6B' },
  { id: 'alta', label: 'Prioritario', short: 'Alta', color: '#C8912B' },
  { id: 'critica', label: 'Muy prioritario', short: 'Crítica', color: '#C25662' },
];

const ALIAS = {
  low: 'baja', azul: 'baja', no: 'baja',
  medium: 'media', normal: 'media', verde: 'media', 'un poco': 'media',
  high: 'alta', amarillo: 'alta',
  critical: 'critica', critico: 'critica', 'muy alta': 'critica', rojo: 'critica',
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normPriority(value) {
  const v = String(value || '').trim().toLowerCase();
  if (PRIORIDADES.some((p) => p.id === v)) return v;
  return ALIAS[v] || 'media';
}

export function prioridadMeta(value) {
  const id = normPriority(value);
  return PRIORIDADES.find((p) => p.id === id) || PRIORIDADES[1];
}

export function prioridadLabel(value) {
  return prioridadMeta(value).label;
}

export function isHighPriority(event) {
  const p = normPriority(event?.prioridad);
  return p === 'alta' || p === 'critica';
}

export function isLowPriority(event) {
  return !isHighPriority(event);
}

export function pad(n) {
  return String(n).padStart(2, '0');
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function prettyDate(iso, { short = false } = {}) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return String(iso || '');
  const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const name = months[m - 1] || '';
  return short ? `${pad(d)} ${name.slice(0, 3)}` : `${d} de ${name} de ${y}`;
}

export function formatHora(hora) {
  if (!hora) return 'Todo el día';
  const [h, m] = String(hora).split(':');
  const hh = Number(h);
  if (!Number.isFinite(hh)) return String(hora);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${m || '00'} ${ampm}`;
}

export function sortEvents(events) {
  const weight = (p) => (p === 'critica' ? 0 : p === 'alta' ? 1 : p === 'media' ? 2 : 3);
  return (events || []).slice().sort((a, b) =>
    weight(normPriority(a.prioridad)) - weight(normPriority(b.prioridad)) ||
    String(a.hora || '').localeCompare(String(b.hora || '')));
}

export function eventsForDate(iso) {
  return sortEvents(getEvents().filter((e) => e.fecha === iso));
}

export function patientName(patientId) {
  if (!patientId) return '';
  const p = getPatients().find((x) => x.id === patientId);
  if (!p) return '';
  return [p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ').trim();
}

/* Tarjeta compacta reutilizable por ambos paneles. */
export function agendaItemMarkup(event, { compact = true } = {}) {
  const pr = normPriority(event.prioridad);
  const meta = prioridadMeta(pr);
  const secondary = event.tipo ? String(event.tipo) : 'Evento';
  const place = event.lugar ? ` · ${event.lugar}` : '';
  return `
    <li class="agenda-compact__item ${isHighPriority(event) ? 'is-prio' : ''}" data-open-event="${escapeHtml(event.id)}">
      <div class="agenda-compact__time">
        <strong>${escapeHtml(formatHora(event.hora))}${event.horaFin ? `<small> – ${escapeHtml(formatHora(event.horaFin))}</small>` : ''}</strong>
        <span>${escapeHtml(prettyDate(event.fecha, { short: compact }))}</span>
      </div>
      <div class="agenda-compact__body">
        <strong>${escapeHtml(event.titulo)}</strong>
        <span>${escapeHtml(secondary)}${escapeHtml(place)}</span>
      </div>
      <span class="agenda-prio agenda-prio--${pr}" title="${escapeHtml(meta.label)}">${escapeHtml(meta.short)}</span>
    </li>`;
}

/* ---------------- Diálogo crear / editar evento ---------------- */

export function eventDialogMarkup({ idPrefix = 'ag-event', role = 'estudiante', title = 'Nuevo evento', defaultTipo = '' } = {}) {
  const isProf = role === 'profesional';
  const vinculo = isProf
    ? `<div class="field">
         <label for="${idPrefix}-paciente">Vincular con paciente</label>
         <select id="${idPrefix}-paciente" name="pacienteId">
           <option value="">— Sin paciente —</option>
           ${getPatients().map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(patientName(p.id) || p.hc || p.id)}</option>`).join('')}
         </select>
       </div>`
    : `<div class="field">
         <label for="${idPrefix}-docente">Docente o Grupo</label>
         <input id="${idPrefix}-docente" name="docente" type="text" placeholder="Ej. Prof. Ana Rojas / Grupo 3" />
       </div>`;

  const tipos = ['Clase', 'Práctica', 'Examen', 'Turno', 'Reunión', 'Personal', 'Epidemiológico', 'Otro'];

  return `
    <div class="modal-overlay" id="${idPrefix}-overlay" hidden>
      <div class="modal ag-event-modal">
        <div class="modal__head">
          <h2 id="${idPrefix}-heading">${escapeHtml(title)}</h2>
          <button type="button" class="modal__close" data-ag-dialog-close aria-label="Cerrar">×</button>
        </div>
        <form id="${idPrefix}-form" class="modal__body" novalidate>
          <div class="field">
            <label for="${idPrefix}-titulo">Nombre del evento *</label>
            <input id="${idPrefix}-titulo" name="titulo" type="text" required placeholder="Ej. Clase de farmacología" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="${idPrefix}-fecha">Fecha *</label>
              <input id="${idPrefix}-fecha" name="fecha" type="date" required />
            </div>
            <div class="field">
              <label for="${idPrefix}-hi">Hora inicio (HI)</label>
              <input id="${idPrefix}-hi" name="hora" type="time" />
            </div>
            <div class="field">
              <label for="${idPrefix}-hf">Hora fin (HF)</label>
              <input id="${idPrefix}-hf" name="horaFin" type="time" />
            </div>
          </div>
          <div class="field">
            <label for="${idPrefix}-lugar">Lugar *</label>
            <input id="${idPrefix}-lugar" name="lugar" type="text" required placeholder="Aula, hospital, sala, virtual..." />
          </div>
          <div class="field-row">
            ${vinculo}
            <div class="field">
              <label for="${idPrefix}-rep">Repetición</label>
              <select id="${idPrefix}-rep" name="repeticion">
                <option value="no">No se repite</option>
                <option value="diario">Diario</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
              </select>
            </div>
            <div class="field">
              <label for="${idPrefix}-tipo">Tipo</label>
              <select id="${idPrefix}-tipo" name="tipo">
                ${tipos.map((t) => `<option value="${t}" ${defaultTipo === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="${idPrefix}-color">Color del evento</label>
              <input id="${idPrefix}-color" name="color" type="color" value="#4f80b6" />
            </div>
          </div>
          <div class="field">
            <label for="${idPrefix}-contexto">Contexto</label>
            <textarea id="${idPrefix}-contexto" name="nota" rows="3" placeholder="Notas o descripción del evento..."></textarea>
          </div>
          <fieldset class="ag-prio-field">
            <legend>Prioridad</legend>
            <div class="ag-prio-options">
              ${PRIORIDADES.map((p) => `
                <label class="ag-prio-option ag-prio-option--${p.id}">
                  <input type="radio" name="${idPrefix}-prio" value="${p.id}" ${p.id === 'media' ? 'checked' : ''} />
                  <span class="ag-prio-option__dot" aria-hidden="true"></span>
                  <span>${p.label}</span>
                </label>`).join('')}
            </div>
          </fieldset>
          <p class="auth__error" data-ag-dialog-err hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-ag-dialog-close>Cancelar</button>
          <button type="button" class="btn btn--danger-ghost" data-ag-dialog-delete hidden>Eliminar</button>
          <button type="submit" class="btn btn--primary" form="${idPrefix}-form">Guardar</button>
        </div>
      </div>
    </div>`;
}

export function createEventDialog({ root, idPrefix = 'ag-event', role = 'estudiante', defaultTipo = '', onSaved, onDeleted } = {}) {
  const overlay = root.querySelector(`#${idPrefix}-overlay`);
  const form = root.querySelector(`#${idPrefix}-form`);
  if (!overlay || !form) return { open() {}, close() {} };

  const heading = overlay.querySelector(`#${idPrefix}-heading`);
  const err = overlay.querySelector('[data-ag-dialog-err]');
  const deleteBtn = overlay.querySelector('[data-ag-dialog-delete]');
  const field = (name) => form.elements.namedItem(name);
  let editingId = null;

  function close() { overlay.hidden = true; }

  function open({ fecha, event } = {}) {
    form.reset();
    editingId = event?.id || null;
    if (err) { err.hidden = true; err.textContent = ''; }
    field('fecha').value = event?.fecha || fecha || todayIso();
    field('hora').value = event?.hora || '';
    field('horaFin').value = event?.horaFin || '';
    field('lugar').value = event?.lugar || '';
    field('nota').value = event?.nota || '';
    field('repeticion').value = event?.repeticion || 'no';
    if (field('tipo')) field('tipo').value = event?.tipo || defaultTipo || 'Clase';
    if (field('docente')) field('docente').value = event?.docente || '';
    if (field('pacienteId')) field('pacienteId').value = event?.pacienteId || '';
    if (field('color')) field('color').value = event?.color || '#4f80b6';
    const prio = normPriority(event?.prioridad || 'media');
    const radio = form.querySelector(`input[name="${idPrefix}-prio"][value="${prio}"]`);
    if (radio) radio.checked = true;
    if (heading) heading.textContent = editingId ? 'Editar evento' : 'Nuevo evento';
    if (deleteBtn) deleteBtn.hidden = !editingId;
    overlay.hidden = false;
    setTimeout(() => field('titulo')?.focus(), 0);
  }

  overlay.querySelectorAll('[data-ag-dialog-close]').forEach((btn) => btn.addEventListener('click', close));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      titulo: String(field('titulo')?.value || '').trim(),
      fecha: String(field('fecha')?.value || ''),
      hora: String(field('hora')?.value || ''),
      horaFin: String(field('horaFin')?.value || ''),
      lugar: String(field('lugar')?.value || '').trim(),
      tipo: String(field('tipo')?.value || 'Clase'),
      repeticion: String(field('repeticion')?.value || 'no'),
      nota: String(field('nota')?.value || '').trim(),
      prioridad: form.querySelector(`input[name="${idPrefix}-prio"]:checked`)?.value || 'media',
      docente: String(field('docente')?.value || '').trim(),
      pacienteId: String(field('pacienteId')?.value || ''),
      color: String(field('color')?.value || '#4f80b6'),
    };
    if (!payload.titulo || !payload.fecha || !payload.lugar) {
      if (err) {
        err.textContent = 'Completa el nombre, la fecha y el lugar del evento.';
        err.hidden = false;
      }
      return;
    }
    if (editingId) payload.id = editingId;
    const saved = upsertEvent(payload);
    close();
    notify(editingId ? 'Evento actualizado.' : 'Evento agregado a tu agenda.', 'ok');
    onSaved?.(saved, Boolean(editingId));
  });

  deleteBtn?.addEventListener('click', () => {
    if (!editingId) return;
    const id = editingId;
    deleteEvent(id);
    close();
    notify('Evento eliminado.', 'info');
    onDeleted?.(id);
  });

  return { open, close };
}

/* ---------------- Detalle de evento ---------------- */

export function eventDetailMarkup({ idPrefix = 'ag-detail' } = {}) {
  return `
    <div class="modal-overlay" id="${idPrefix}-overlay" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 id="${idPrefix}-title">Detalle del evento</h2>
          <button type="button" class="modal__close" data-ag-detail-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" id="${idPrefix}-body"></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-ag-detail-close>Cerrar</button>
          <button type="button" class="btn btn--warm" data-ag-detail-edit>Editar</button>
          <button type="button" class="btn btn--danger-ghost" data-ag-detail-delete>Eliminar</button>
        </div>
      </div>
    </div>`;
}

export function createEventDetail({ root, idPrefix = 'ag-detail', onEdit, onDelete } = {}) {
  const overlay = root.querySelector(`#${idPrefix}-overlay`);
  if (!overlay) return { open() {}, close() {} };
  const titleEl = overlay.querySelector(`#${idPrefix}-title`);
  const bodyEl = overlay.querySelector(`#${idPrefix}-body`);
  let currentId = null;

  function close() { overlay.hidden = true; currentId = null; }

  function open(event) {
    if (!event) return;
    currentId = event.id;
    if (titleEl) titleEl.textContent = event.titulo || 'Evento';
    const pr = normPriority(event.prioridad);
    const vinc = event.pacienteId
      ? `Paciente · ${patientName(event.pacienteId) || event.pacienteId}`
      : (event.docente ? `Docente / Grupo · ${event.docente}` : '—');
    if (bodyEl) {
      bodyEl.innerHTML = `
        <dl class="stu-academic">
          <dt>Fecha</dt><dd>${escapeHtml(prettyDate(event.fecha))}</dd>
          <dt>Hora inicio</dt><dd>${escapeHtml(formatHora(event.hora))}</dd>
          <dt>Hora fin</dt><dd>${event.horaFin ? escapeHtml(formatHora(event.horaFin)) : '—'}</dd>
          <dt>Lugar</dt><dd>${event.lugar ? escapeHtml(event.lugar) : '—'}</dd>
          <dt>Tipo</dt><dd>${escapeHtml(event.tipo || 'Evento')}</dd>
          <dt>Repetición</dt><dd>${escapeHtml(({ no: 'No se repite', diario: 'Diario', semanal: 'Semanal', mensual: 'Mensual' })[event.repeticion] || 'No se repite')}</dd>
          <dt>Prioridad</dt><dd><span class="agenda-prio agenda-prio--${pr}">${escapeHtml(prioridadLabel(pr))}</span></dd>
          <dt>Vínculo</dt><dd>${escapeHtml(vinc)}</dd>
          <dt>Color</dt><dd>${event.color ? `<span style="display:inline-flex;align-items:center;gap:8px;"><i style="width:14px;height:14px;border-radius:4px;background:${escapeHtml(event.color)};border:1px solid rgba(0,0,0,0.15);display:inline-block;"></i>${escapeHtml(event.color)}</span>` : '—'}</dd>
          <dt>Contexto</dt><dd>${event.nota ? escapeHtml(event.nota) : 'Sin notas adicionales.'}</dd>
        </dl>`;
    }
    overlay.hidden = false;
  }

  overlay.querySelectorAll('[data-ag-detail-close]').forEach((btn) => btn.addEventListener('click', close));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('[data-ag-detail-edit]')?.addEventListener('click', () => {
    const ev = getEvents().find((e) => e.id === currentId);
    if (!ev) return;
    close();
    onEdit?.(ev);
  });
  overlay.querySelector('[data-ag-detail-delete]')?.addEventListener('click', () => {
    if (!currentId) return;
    deleteEvent(currentId);
    close();
    notify('Evento eliminado.', 'info');
    onDelete?.(currentId);
  });

  return { open, close };
}
