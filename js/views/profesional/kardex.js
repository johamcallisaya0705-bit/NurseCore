import {
  getClinicalRecords, addClinicalRecord, updateClinicalRecord, deleteClinicalRecord,
  getPatients, getEvents, upsertEvent, deleteEvent, getClinicalPrefs, saveClinicalPrefs,
} from '../../store.js';
import { sincronizarAhora } from '../../sync.js';
import { panelHead, escapeHtml, notify, hoy } from './common.js';

const KARDEX_FIELDS = [
  ['servicio', 'Servicio'],
  ['horario', 'Horario'],
  ['frecuencia', 'Frecuencia'],
  ['medicamento', 'Medicamento'],
  ['dosis', 'Dosis'],
  ['via', 'Vía'],
  ['intervenciones', 'Intervenciones'],
  ['alergias', 'Alergias'],
  ['dieta', 'Dieta'],
  ['observaciones', 'Observaciones'],
];

const FRECUENCIAS = {
  unica: { label: 'Única vez', count: 1 },
  c8h: { label: 'Cada 8 horas', count: 3, stepMinutes: 480 },
  c12h: { label: 'Cada 12 horas', count: 2, stepMinutes: 720 },
  diaria: { label: 'Diaria (7 días)', count: 7, stepMinutes: 1440 },
  semanal: { label: 'Semanal (4 semanas)', count: 4, stepMinutes: 10080 },
};

function addMinutesToIso(isoDate, isoTime, minutes) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = (isoTime || '08:00').split(':').map(Number);
  const date = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
  date.setMinutes(date.getMinutes() + minutes);
  const pad = (n) => String(n).padStart(2, '0');
  return {
    fecha: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    hora: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function occurrencesFor(fecha, hora, frecuencia) {
  const cfg = FRECUENCIAS[frecuencia] || FRECUENCIAS.unica;
  const step = cfg.stepMinutes || 0;
  return Array.from({ length: cfg.count }, (_, i) => addMinutesToIso(fecha, hora, step * i));
}

function formatField(key, value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  if (key === 'frecuencia' && FRECUENCIAS[text]) return FRECUENCIAS[text].label;
  return text;
}

function patientLabel(patient) {
  return patient
    ? [patient.nombres, patient.apellidoPaterno, patient.apellidoMaterno].filter(Boolean).join(' ')
    : '';
}

function browserNotify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (getClinicalPrefs().notifications === false) return;
  try { new Notification(title, { body, tag: 'nursecorum-kardex' }); } catch (_) { /* sin soporte de avisos */ }
}

function requestBrowserPermission() {
  if (!('Notification' in window) || Notification.permission !== 'default') return;
  Notification.requestPermission().then((permission) => {
    if (permission === 'granted') saveClinicalPrefs({ ...getClinicalPrefs(), notifications: true });
  }).catch(() => {});
}

function linkToAgenda(record) {
  const datos = record.datos || {};
  const patient = getPatients().find((p) => p.id === datos.patientId);
  const detail = [
    datos.servicio && `Servicio: ${datos.servicio}`,
    datos.medicamento && `Medicamento: ${datos.medicamento}`,
    datos.dosis && `Dosis: ${datos.dosis}`,
    datos.via && `Vía: ${datos.via}`,
    datos.intervenciones && `Intervenciones: ${datos.intervenciones}`,
    datos.dieta && `Dieta: ${datos.dieta}`,
  ].filter(Boolean).join(' · ');

  const occurrences = occurrencesFor(record.fecha, datos.horario, datos.frecuencia);
  const eventIds = occurrences.map((occ) => upsertEvent({
    titulo: `Kardex · ${record.titulo}`,
    fecha: occ.fecha,
    hora: occ.hora,
    lugar: datos.servicio || 'Kardex de enfermería',
    tipo: 'Kardex',
    prioridad: 'media',
    pacienteId: datos.patientId,
    nota: detail,
    color: '#4f80b6',
  }).id);

  const reminder = addClinicalRecord({
    tipo: 'recordatorio',
    titulo: `Kardex · ${datos.horario} (${formatField('frecuencia', datos.frecuencia) || 'Única vez'})`,
    fecha: record.fecha,
    datos: {
      hora: datos.horario,
      prioridad: 'normal',
      paciente: datos.patientId,
      detalle: `${record.titulo}${detail ? ` · ${detail}` : ''}`,
      kardexId: record.id,
      frecuencia: datos.frecuencia,
      completado: false,
    },
  });

  updateClinicalRecord(record.id, {
    datos: { ...datos, linkedEventIds: eventIds, reminderId: reminder.id },
  });

  scheduleNotifications(record, occurrences);
  return { eventIds, reminder };
}

function scheduleNotifications(record, occurrences) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const maxDelay = 7 * 24 * 60 * 60 * 1000;
  occurrences.forEach((occ) => {
    const delay = new Date(`${occ.fecha}T${occ.hora}:00`).getTime() - Date.now();
    if (delay <= 0 || delay > maxDelay) return;
    setTimeout(() => {
      if (!getClinicalRecords().some((r) => r.id === record.id)) return;
      browserNotify(`Kardex · ${record.titulo}`, `${occ.fecha} ${occ.hora} · ${record.datos?.servicio || 'Registro programado'}`);
    }, delay);
  });
}

function removeKardex(id) {
  const record = getClinicalRecords().find((r) => r.id === id);
  (record?.datos?.linkedEventIds || []).forEach((eventId) => deleteEvent(eventId));
  if (record?.datos?.reminderId) deleteClinicalRecord(record.datos.reminderId);
  deleteClinicalRecord(id);
}

export function render(container) {
  const patients = getPatients();
  const today = hoy();
  container.innerHTML = `${panelHead('Atención clínica', 'Kardex de enfermería', 'Registros organizados por paciente y horario. Selecciona un paciente para ver o crear su Kardex.')}
    <div class="field-row">
      <div class="field"><label for="kardex-paciente">Paciente (HC o nombre)</label>
        <select id="kardex-paciente"><option value="">— Selecciona —</option>${patients.map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(patientLabel(p))} · HC ${escapeHtml(p.hc || '')}</option>`).join('')}</select></div>
      <div class="field kardex-toolbar__actions">
        <button class="btn btn--primary" type="button" id="kardex-nuevo">+ Nuevo registro</button>
        <a class="btn btn--ghost" href="#/documentacion">Reporte / PDF</a>
      </div>
    </div>
    <div id="kardex-list"></div>

    <div class="modal-overlay" id="kardex-modal" hidden>
      <div class="modal modal--wide">
        <div class="modal__head">
          <h2>Nuevo registro de Kardex</h2>
          <button type="button" class="modal__close" data-kx-close aria-label="Cerrar">×</button>
        </div>
        <form id="kardex-form" class="modal__body" novalidate>
          <div class="field-row">
            <div class="field"><label for="kx-titulo">Título del registro *</label><input id="kx-titulo" name="titulo" type="text" placeholder="Ej. Kardex de ingreso" required /></div>
            <div class="field"><label for="kx-fecha">Fecha *</label><input id="kx-fecha" name="fecha" type="date" value="${today}" required /></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="kx-horario">Horario *</label><input id="kx-horario" name="horario" type="time" value="08:00" required /></div>
            <div class="field"><label for="kx-frecuencia">Frecuencia</label>
              <select id="kx-frecuencia" name="frecuencia">
                ${Object.entries(FRECUENCIAS).map(([id, cfg]) => `<option value="${id}">${escapeHtml(cfg.label)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label for="kx-servicio">Servicio</label><input id="kx-servicio" name="servicio" type="text" placeholder="Ej. Medicina interna" /></div>
            <div class="field"><label for="kx-alergias">Alergias</label><input id="kx-alergias" name="alergias" type="text" placeholder="Registradas del paciente" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="kx-medicamento">Medicamento</label><input id="kx-medicamento" name="medicamento" type="text" placeholder="Nombre del medicamento" /></div>
            <div class="field"><label for="kx-dosis">Dosis</label><input id="kx-dosis" name="dosis" type="text" placeholder="Ej. 500 mg" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="kx-via">Vía</label><input id="kx-via" name="via" type="text" placeholder="Ej. Oral, EV, IM" /></div>
            <div class="field"><label for="kx-intervenciones">Intervenciones</label><input id="kx-intervenciones" name="intervenciones" type="text" placeholder="Acciones de enfermería" /></div>
          </div>
          <div class="field"><label for="kx-dieta">Dieta</label><input id="kx-dieta" name="dieta" type="text" placeholder="Ej. Dieta blanda, ayuno" /></div>
          <div class="field"><label for="kx-observaciones">Observaciones</label><textarea id="kx-observaciones" name="observaciones" rows="3" placeholder="Notas clínicas adicionales"></textarea></div>
          <label class="kx-inline-check"><input id="kx-vincular" name="vincular" type="checkbox" checked /><span>Vincular con Calendario y notificaciones / recordatorios según horario y frecuencia</span></label>
          <p class="auth__error" data-kx-err hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-kx-close>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="kardex-form">Guardar Kardex</button>
        </div>
      </div>
    </div>`;

  const listEl = container.querySelector('#kardex-list');
  const patientSelect = container.querySelector('#kardex-paciente');
  const modal = container.querySelector('#kardex-modal');
  const form = container.querySelector('#kardex-form');
  const errEl = container.querySelector('[data-kx-err]');

  const showError = (message) => {
    errEl.textContent = message;
    errEl.hidden = false;
  };
  const openModal = () => {
    const pid = patientSelect.value;
    const patient = patients.find((p) => p.id === pid);
    form.reset();
    container.querySelector('#kx-fecha').value = hoy();
    container.querySelector('#kx-horario').value = '08:00';
    container.querySelector('#kx-alergias').value = patient?.alergias || '';
    container.querySelector('#kx-vincular').checked = true;
    errEl.hidden = true;
    modal.hidden = false;
  };
  const closeModal = () => { modal.hidden = true; };

  const renderList = () => {
    const pid = patientSelect.value;
    const records = getClinicalRecords().filter((r) => r.tipo === 'kardex' && (!pid || r.datos?.patientId === pid));
    if (!records.length) {
      listEl.innerHTML = '<div class="lib-empty"><p>No hay registros de Kardex para este paciente.</p></div>';
      return;
    }
    listEl.innerHTML = `<div class="clinical-record-list">${records.map((r) => {
      const d = r.datos || {};
      const owner = getPatients().find((p) => p.id === d.patientId);
      const eventCount = Array.isArray(d.linkedEventIds) ? d.linkedEventIds.length : 0;
      const hasReminder = Boolean(d.reminderId);
      const fields = KARDEX_FIELDS.map(([key, label]) => {
        const value = formatField(key, d[key]);
        return value ? `<div class="kardex-detail-grid__item"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>` : '';
      }).join('');
      return `<article class="clinical-record kx-card">
        <div class="kx-card__head">
          <div><h3>${escapeHtml(r.titulo)}</h3><small>${escapeHtml(owner ? patientLabel(owner) : 'Paciente no registrado')} · ${escapeHtml(r.fecha || '')}</small></div>
          <button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-del="${escapeHtml(r.id)}">Eliminar</button>
        </div>
        ${fields ? `<div class="kardex-detail-grid">${fields}</div>` : ''}
        <div class="kx-links">
          ${eventCount ? `<a class="kx-link-badge" href="#/mi-agenda">📅 Calendario · ${eventCount} ${eventCount === 1 ? 'evento' : 'eventos'}</a>` : '<span class="kx-link-badge kx-link-badge--muted">📅 Sin eventos en Calendario</span>'}
          ${hasReminder ? '<a class="kx-link-badge" href="#/recordatorios">🔔 Recordatorio vinculado</a>' : '<span class="kx-link-badge kx-link-badge--muted">🔔 Sin recordatorio</span>'}
        </div>
      </article>`;
    }).join('')}</div>`;
    listEl.querySelectorAll('[data-del]').forEach((button) => button.addEventListener('click', () => {
      removeKardex(button.dataset.del);
      renderList();
      sincronizarAhora(['clinica', 'events']);
      notify('Registro de Kardex y vínculos eliminados.', 'info');
    }));
  };

  patientSelect.addEventListener('change', renderList);
  container.querySelector('#kardex-nuevo').addEventListener('click', () => {
    if (!patientSelect.value) { notify('Selecciona un paciente primero.', 'error'); return; }
    openModal();
  });
  modal.querySelectorAll('[data-kx-close]').forEach((button) => button.addEventListener('click', closeModal));
  modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  const onKeyDown = (event) => { if (event.key === 'Escape' && !modal.hidden) closeModal(); };
  document.addEventListener('keydown', onKeyDown);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const pid = patientSelect.value;
    if (!pid) { closeModal(); notify('Selecciona un paciente primero.', 'error'); return; }
    const fd = new FormData(form);
    const titulo = String(fd.get('titulo') || '').trim();
    const fecha = String(fd.get('fecha') || '').trim();
    const horario = String(fd.get('horario') || '').trim();
    if (!titulo) { showError('Ingresa el título del registro.'); return; }
    if (!fecha) { showError('Selecciona la fecha del registro.'); return; }
    if (!horario) { showError('Selecciona el horario del registro.'); return; }

    const patient = patients.find((p) => p.id === pid);
    const vincular = container.querySelector('#kx-vincular').checked;
    const datos = {
      patientId: pid,
      servicio: String(fd.get('servicio') || '').trim(),
      alergias: String(fd.get('alergias') || '').trim(),
      medicamento: String(fd.get('medicamento') || '').trim(),
      dosis: String(fd.get('dosis') || '').trim(),
      via: String(fd.get('via') || '').trim(),
      intervenciones: String(fd.get('intervenciones') || '').trim(),
      dieta: String(fd.get('dieta') || '').trim(),
      observaciones: String(fd.get('observaciones') || '').trim(),
      frecuencia: String(fd.get('frecuencia') || 'unica'),
      horario,
      vincular,
      linkedEventIds: [],
      reminderId: null,
    };
    const fullTitle = `${titulo} · ${patientLabel(patient)}`;
    const record = addClinicalRecord({ tipo: 'kardex', titulo: fullTitle, fecha, datos });

    if (vincular) {
      linkToAgenda(record);
      requestBrowserPermission();
      browserNotify(`Kardex · ${fullTitle}`, `Programado para ${fecha} a las ${horario} (${formatField('frecuencia', datos.frecuencia)}).`);
    }
    closeModal();
    renderList();
    sincronizarAhora(vincular ? ['clinica', 'events'] : ['clinica']);
    notify(vincular ? 'Kardex guardado y vinculado con Calendario y recordatorios.' : 'Kardex guardado.', 'ok');
  });

  renderList();
  return () => document.removeEventListener('keydown', onKeyDown);
}
