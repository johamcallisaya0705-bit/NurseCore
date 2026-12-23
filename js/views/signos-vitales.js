/* ============================================
   views/signos-vitales.js
   EN11 · Signos vitales.
   - Registro de pacientes (HC, cama, nombres)
   - Selección por cama o historia clínica
   - Nuevo control / historial / edición
   ============================================ */

import {
  getPatients,
  upsertPatient,
  deletePatient,
  findPatientByHc,
  upsertVital,
  deleteVital,
  getVitalsForPatient,
} from '../store.js';
import { sincronizarAhora } from '../sync.js';
import { escapeHtml } from '../router.js';
import { notify } from '../toast.js';

let selectedPatientId = null;
let containerRef = null;

export function render(container) {
  containerRef = container;
  selectedPatientId = null;
  renderList(container);
}

/* ---------------- Lista de pacientes ---------------- */

function fullName(p) {
  return [p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ');
}

function renderList(container) {
  const patients = getPatients();
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">EN11</span>
      <h1>Signos vitales</h1>
      <p>Registra y consulta los signos vitales de tus pacientes por cama o historia clínica.</p>
    </div>

    <div class="notice notice--copy">
      <strong>Aviso:</strong> los valores aquí registrados <strong>no sustituyen el criterio clínico profesional</strong>
      ni el seguimiento médico real del paciente.
    </div>

    <div class="sv-toolbar">
      <div class="sv-goto">
        <input id="sv-goto" type="text" placeholder="Cama o historia clínica…" />
        <button type="button" class="btn btn--ghost btn--sm" data-action="goto">Seleccionar</button>
      </div>
      <div class="lib-search">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="sv-search" type="search" placeholder="Filtrar pacientes…" />
      </div>
      <button type="button" class="btn btn--primary btn--sm" data-action="new-patient">+ Nuevo paciente</button>
    </div>

    <div id="sv-list" class="sv-list"></div>
  `;

  const listEl = container.querySelector('#sv-list');
  const renderRows = () => {
    const q = (container.querySelector('#sv-search')?.value || '').trim().toLowerCase();
    let rows = patients;
    if (q) {
      rows = patients.filter((p) =>
        [p.hc, p.cama, p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ').toLowerCase().includes(q)
      );
    }
    if (!rows.length) {
      listEl.innerHTML = `
        <div class="lib-empty">
          <p>${patients.length ? 'No se encontraron pacientes.' : 'Todavía no hay pacientes registrados.'}</p>
          <p class="muted">Agrega uno con el botón “+ Nuevo paciente”.</p>
        </div>
      `;
      return;
    }
    listEl.innerHTML = `
      <div class="sv-table-wrap">
        <table class="sv-table">
          <thead>
            <tr>
              <th>HC</th><th>Cama</th><th>Paciente</th><th>Último control</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((p) => patientRow(p)).join('')}
          </tbody>
        </table>
      </div>
    `;
  };

  function patientRow(p) {
    const vitals = getVitalsForPatient(p.id);
    const last = vitals[0] || null;
    const summary = last
      ? [
          `${last.fecha} ${last.hora}`,
          last.temperatura != null ? `${last.temperatura}°C` : '',
          last.paSistolica != null && last.paDiastolica != null ? `PA ${last.paSistolica}/${last.paDiastolica}` : '',
          last.spo2 != null ? `SpO₂ ${last.spo2}%` : '',
        ].filter(Boolean).join(' · ')
      : 'Sin controles';
    return `
      <tr>
        <td class="mono">${escapeHtml(p.hc || '—')}</td>
        <td class="mono">${escapeHtml(p.cama || '—')}</td>
        <td>
          <strong>${escapeHtml(fullName(p))}</strong>
          <small class="sv-row-sub">${escapeHtml(p.nombres || '') ? `${escapeHtml(p.nombres)}` : ''}</small>
        </td>
        <td><span class="muted">${escapeHtml(summary)}</span></td>
        <td class="sv-row-actions">
          <button type="button" class="btn btn--primary btn--sm" data-select="${p.id}">Signos</button>
          <button type="button" class="btn btn--ghost btn--sm" data-edit="${p.id}">Editar</button>
          <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-del="${p.id}">Eliminar</button>
        </td>
      </tr>
    `;
  }

  container.querySelector('#sv-search').addEventListener('input', renderRows);

  container.querySelector('[data-action="goto"]').addEventListener('click', () => {
    const value = (container.querySelector('#sv-goto').value || '').trim();
    if (!value) return;
    const byHc = findPatientByHc(value);
    const byCama = patients.find((p) => String(p.cama).toLowerCase() === value.toLowerCase());
    const patient = byHc || byCama;
    if (!patient) {
      notify('No se encontró ningún paciente con esa cama o historia clínica.', 'error');
      return;
    }
    selectPatient(patient.id);
    notify(`Paciente seleccionado: ${fullName(patient)}`, 'ok');
  });
  container.querySelector('#sv-goto').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') container.querySelector('[data-action="goto"]').click();
  });

  container.querySelector('[data-action="new-patient"]').addEventListener('click', () => {
    newPatient(container);
  });

  listEl.addEventListener('click', async (e) => {
    const select = e.target.closest('[data-select]');
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    if (select) selectPatient(select.dataset.select);
    if (edit) editPatient(container, edit.dataset.edit);
    if (del) removePatient(container, del.dataset.del);
  });

  renderRows();
}

function selectPatient(id) {
  selectedPatientId = id;
  renderDetail(containerRef);
}

/* ---------------- Detalle de paciente ---------------- */

function renderDetail(container) {
  const patient = getPatients().find((p) => p.id === selectedPatientId);
  if (!patient) {
    renderList(container);
    return;
  }
  const vitals = getVitalsForPatient(patient.id);
  const last = vitals[0] || null;

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <a href="#/signos-vitales" class="btn btn--ghost btn--sm">← Pacientes</a>
        <h1>${escapeHtml(fullName(patient))}</h1>
        <p class="muted mono">HC ${escapeHtml(patient.hc)} · Cama ${escapeHtml(patient.cama || '—')}</p>
      </div>
      <div class="sv-head-actions">
        <button type="button" class="btn btn--primary btn--sm" data-action="new-control">+ Nuevo control</button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="edit-patient">Editar paciente</button>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-action="del-patient">Eliminar</button>
      </div>
    </div>

    <div class="sv-cards">
      ${vitalCard('Temperatura', last?.temperatura ?? '—', tempStatus(last?.temperatura), last?.temperatura != null ? '°C' : '')}
      ${vitalCard('Presión arterial', last && (last.paSistolica != null || last.paDiastolica != null) ? `${last.paSistolica ?? '—'}/${last.paDiastolica ?? '—'}` : '—', paStatus(last?.paSistolica, last?.paDiastolica), last && (last.paSistolica != null || last.paDiastolica != null) ? 'mmHg' : '')}
      ${vitalCard('Frecuencia cardíaca', last?.fc != null ? last.fc : '—', pulseStatus(last?.fc), last?.fc != null ? 'lpm' : '')}
      ${vitalCard('Frec. respiratoria', last?.fr != null ? last.fr : '—', respStatus(last?.fr), last?.fr != null ? 'rpm' : '')}
      ${vitalCard('Saturación O₂', last?.spo2 != null ? last.spo2 : '—', spo2Status(last?.spo2), last?.spo2 != null ? '%' : '')}
    </div>

    ${
      last
        ? `<p class="muted">Último control: <strong>${last.fecha} ${last.hora}</strong>${last.peso ? ` · Peso ${last.peso} kg` : ''}</p>`
        : `<div class="lib-empty"><p>Aún no hay controles registrados para este paciente.</p></div>`
    }

    <div class="sv-history">
      <h2 class="h2-inline">Historial de controles</h2>
      <div class="sv-table-wrap">
        <table class="sv-table">
          <thead>
            <tr>
              <th>Fecha</th><th>Hora</th><th>T° (°C)</th><th>PA (mmHg)</th><th>FC (lpm)</th><th>FR (rpm)</th><th>SpO₂ (%)</th><th>Peso (kg)</th><th>Observaciones</th><th></th>
            </tr>
          </thead>
          <tbody>
            ${vitals.map((v) => vitalRow(v)).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelector('[data-action="new-control"]').addEventListener('click', () => {
    newControl(container, patient);
  });
  container.querySelector('[data-action="edit-patient"]').addEventListener('click', () => {
    editPatient(container, patient.id);
  });
  container.querySelector('[data-action="del-patient"]').addEventListener('click', () => {
    removePatient(container, patient.id);
  });

  container.querySelectorAll('[data-del-control]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      deleteVital(btn.dataset.delControl);
      renderDetail(container);
      await sincronizarAhora(['vitals']);
      notify('Control eliminado.', 'info');
    });
  });

  container.querySelectorAll('[data-edit-control]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editControl(container, patient, btn.dataset.editControl);
    });
  });
}

function vitalCard(label, value, status, unit) {
  return `
    <div class="sv-card">
      <span class="sv-card__label">${label}</span>
      <span class="sv-card__value ${status.cls}">${escapeHtml(String(value))}<small>${unit}</small></span>
      <span class="sv-card__status ${status.cls}">${status.label}</span>
    </div>
  `;
}

function vitalRow(v) {
  const obs = (v.observaciones || '').split('\n')[0];
  return `
    <tr>
      <td class="mono">${escapeHtml(v.fecha)}</td>
      <td class="mono">${escapeHtml(v.hora)}</td>
      <td>${v.temperatura ?? '—'}</td>
      <td>${v.paSistolica ?? '—'}/${v.paDiastolica ?? '—'}</td>
      <td>${v.fc ?? '—'}</td>
      <td>${v.fr ?? '—'}</td>
      <td>${v.spo2 ?? '—'}</td>
      <td>${v.peso ?? '—'}</td>
      <td class="sv-obs">${obs ? escapeHtml(obs) : '—'}</td>
      <td class="sv-row-actions">
        <button type="button" class="btn btn--ghost btn--sm" data-edit-control="${v.id}">Editar</button>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-del-control="${v.id}">Eliminar</button>
      </td>
    </tr>
  `;
}

/* ---------------- Clasificación dinámica de signos vitales ---------------- */

function numericStatus(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
const SIN_DATO = { cls: 'is-neutral', label: 'Sin dato' };
const NORMAL = { cls: 'is-ok', label: 'Normal' };
const ELEVADO = { cls: 'is-warn', label: 'Elevado' };
const ELEVADO_CRIT = { cls: 'is-crit', label: 'Elevado' };
const BAJO = { cls: 'is-warn', label: 'Bajo' };
const BAJO_CRIT = { cls: 'is-crit', label: 'Bajo' };

/* Rangos de referencia adulto: T 35–37.5 °C · PA 90–130/60–80 mmHg ·
   FC 60–100 lpm · FR 10–20 rpm · SpO₂ ≥ 95 %. */
function tempStatus(t) {
  const n = numericStatus(t);
  if (n == null) return SIN_DATO;
  if (n < 35) return n < 34 ? BAJO_CRIT : BAJO;
  if (n > 37.5) return n >= 39 ? ELEVADO_CRIT : ELEVADO;
  return NORMAL;
}

function paStatus(sys, dia) {
  const s = numericStatus(sys);
  const d = numericStatus(dia);
  if (s == null || d == null) return SIN_DATO;
  if (s < 90 || d < 60) return (s < 80 || d < 50) ? BAJO_CRIT : BAJO;
  if (s > 130 || d > 80) return (s >= 180 || d >= 120) ? ELEVADO_CRIT : ELEVADO;
  return NORMAL;
}

function pulseStatus(fc) {
  const n = numericStatus(fc);
  if (n == null) return SIN_DATO;
  if (n < 60) return n < 50 ? BAJO_CRIT : BAJO;
  if (n > 100) return n > 120 ? ELEVADO_CRIT : ELEVADO;
  return NORMAL;
}

function respStatus(fr) {
  const n = numericStatus(fr);
  if (n == null) return SIN_DATO;
  if (n < 10) return n < 8 ? BAJO_CRIT : BAJO;
  if (n > 20) return n > 30 ? ELEVADO_CRIT : ELEVADO;
  return NORMAL;
}

function spo2Status(s) {
  const n = numericStatus(s);
  if (n == null) return SIN_DATO;
  if (n < 95) return n < 90 ? BAJO_CRIT : BAJO;
  return NORMAL;
}

/* ---------------- Modales (reutilizables) ---------------- */

function openModal({ title, body, okLabel = 'Guardar', validate = null }) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <form class="modal" novalidate>
        <div class="modal__head">
          <h2>${title}</h2>
          <button type="button" class="modal__close" data-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body">
          ${body}
          <p class="auth__error" data-modal-err hidden></p>
        </div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cancel>Cancelar</button>
          <button type="submit" class="btn btn--primary">${okLabel}</button>
        </div>
      </form>
    `;
    const close = (value) => {
      overlay.remove();
      document.body.style.overflow = '';
      resolve(value);
    };
    const errEl = overlay.querySelector('[data-modal-err]');
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-close]') || e.target.closest('[data-cancel]')) {
        close(null);
      }
    });
    overlay.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(overlay.querySelector('form'));
      if (validate) {
        const res = validate(fd);
        if (!res.ok) {
          errEl.textContent = res.error;
          errEl.hidden = false;
          notify(res.error, 'error');
          return;
        }
      }
      close(fd);
    });
    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);
    const first = overlay.querySelector('input, select, textarea');
    if (first) first.focus();
  });
}

/* ---------------- Paciente: alta / edición ---------------- */

function patientFormBody(p = null) {
  const v = (key, fallback = '') => escapeHtml(p?.[key] ?? fallback);
  return `
    <div class="field-row">
      <div class="field"><label for="p-dni">DNI</label><input id="p-dni" name="dni" type="text" value="${v('dni')}" placeholder="Ej. 12345678" /></div>
      <div class="field"><label for="p-hc">N.º Historia clínica</label><input id="p-hc" name="hc" type="text" value="${v('hc')}" placeholder="Ej. 123456" /></div>
    </div>
    <div class="field"><label for="p-nombres">Nombres completos</label><input id="p-nombres" name="nombres" type="text" value="${v('nombres')}" placeholder="Ej. María Fernanda" /></div>
    <div class="field-row">
      <div class="field"><label for="p-apat">Apellido paterno</label><input id="p-apat" name="apellidoPaterno" type="text" value="${v('apellidoPaterno')}" /></div>
      <div class="field"><label for="p-amat">Apellido materno</label><input id="p-amat" name="apellidoMaterno" type="text" value="${v('apellidoMaterno')}" /></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="p-sexo">Sexo</label><select id="p-sexo" name="sexo"><option value="">—</option><option value="F" ${p?.sexo === 'F' ? 'selected' : ''}>Femenino</option><option value="M" ${p?.sexo === 'M' ? 'selected' : ''}>Masculino</option><option value="O" ${p?.sexo === 'O' ? 'selected' : ''}>Otro</option></select></div>
      <div class="field"><label for="p-fnac">Fecha de nacimiento</label><input id="p-fnac" name="fechaNacimiento" type="date" value="${v('fechaNacimiento')}" /></div>
    </div>
    <div class="field-row">
      <div class="field"><label for="p-cel">Celular</label><input id="p-cel" name="celular" type="tel" value="${v('celular')}" /></div>
      <div class="field"><label for="p-seguro">Tipo de seguro</label><input id="p-seguro" name="seguro" type="text" value="${v('seguro')}" placeholder="Ej. SIS, EsSalud" /></div>
    </div>
    <div class="field"><label for="p-estab">Establecimiento de salud</label><input id="p-estab" name="establecimiento" type="text" value="${v('establecimiento')}" /></div>
    <div class="field-row">
      <div class="field"><label for="p-cama">N.º Cama</label><input id="p-cama" name="cama" type="text" value="${v('cama')}" placeholder="Ej. 203-A" /></div>
      <div class="field"><label for="p-servicio">Servicio de hospitalización</label><input id="p-servicio" name="servicio" type="text" value="${v('servicio')}" /></div>
    </div>
    <div class="field"><label for="p-diagmed">Diagnóstico médico</label><textarea id="p-diagmed" name="diagnosticoMedico" rows="2">${escapeHtml(p?.diagnosticoMedico || '')}</textarea></div>
    <div class="field"><label for="p-diagenf">Diagnóstico de enfermería</label><textarea id="p-diagenf" name="diagnosticoEnfermeria" rows="2">${escapeHtml(p?.diagnosticoEnfermeria || '')}</textarea></div>
    <div class="field"><label for="p-alergias">Alergias</label><textarea id="p-alergias" name="alergias" rows="2">${escapeHtml(p?.alergias || '')}</textarea></div>
    <div class="field"><label for="p-antec">Antecedentes relevantes</label><textarea id="p-antec" name="antecedentes" rows="2">${escapeHtml(p?.antecedentes || '')}</textarea></div>
    <div class="field-row">
      <div class="field"><label for="p-peso">Peso (kg)</label><input id="p-peso" name="peso" type="number" step="0.1" value="${v('peso')}" /></div>
      <div class="field"><label for="p-talla">Talla (cm)</label><input id="p-talla" name="talla" type="number" step="0.1" value="${v('talla')}" /></div>
    </div>
    <div class="field"><label for="p-religion">Religión (si corresponde)</label><input id="p-religion" name="religion" type="text" value="${v('religion')}" /></div>
    <div class="field-row">
      <div class="field"><label for="p-ingreso">Fecha y hora de ingreso</label><input id="p-ingreso" name="fechaIngreso" type="datetime-local" value="${v('fechaIngreso')}" /></div>
      <div class="field"><label for="p-egreso">Fecha y hora de egreso</label><input id="p-egreso" name="fechaEgreso" type="datetime-local" value="${v('fechaEgreso')}" /></div>
    </div>
    <div class="field"><label for="p-obs">Observaciones</label><textarea id="p-obs" name="observaciones" rows="2">${escapeHtml(p?.observaciones || '')}</textarea></div>
  `;
}

function collectPatient(fd) {
  const get = (name) => String(fd.get(name) || '').trim();
  const num = (name) => {
    const v = fd.get(name);
    if (v === null || v === '' || v === undefined) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  return {
    dni: get('dni'),
    hc: get('hc'),
    cama: get('cama'),
    nombres: get('nombres'),
    apellidoPaterno: get('apellidoPaterno'),
    apellidoMaterno: get('apellidoMaterno'),
    sexo: get('sexo'),
    fechaNacimiento: get('fechaNacimiento'),
    celular: get('celular'),
    seguro: get('seguro'),
    establecimiento: get('establecimiento'),
    servicio: get('servicio'),
    diagnosticoMedico: get('diagnosticoMedico'),
    diagnosticoEnfermeria: get('diagnosticoEnfermeria'),
    alergias: get('alergias'),
    antecedentes: get('antecedentes'),
    peso: num('peso'),
    talla: num('talla'),
    religion: get('religion'),
    fechaIngreso: get('fechaIngreso'),
    fechaEgreso: get('fechaEgreso'),
    observaciones: get('observaciones'),
  };
}

async function newPatient(container) {
  const fd = await openModal({
    title: 'Nuevo paciente',
    body: patientFormBody(),
    okLabel: 'Registrar paciente',
  });
  if (!fd) return;

  upsertPatient(collectPatient(fd));
  renderList(container);
  await sincronizarAhora(['pacientes']);
  notify('Paciente registrado.', 'ok');
}

async function editPatient(container, id) {
  const patient = getPatients().find((p) => p.id === id);
  if (!patient) return;
  const fd = await openModal({
    title: 'Editar paciente',
    body: patientFormBody(patient),
    okLabel: 'Guardar cambios',
  });
  if (!fd) return;

  upsertPatient({ id, ...collectPatient(fd) });
  if (selectedPatientId === id) renderDetail(container);
  else renderList(container);
  await sincronizarAhora(['pacientes']);
  notify('Paciente actualizado.', 'ok');
}

async function removePatient(container, id) {
  const patient = getPatients().find((p) => p.id === id);
  if (!patient) return;
  const fd = await openModal({
    title: 'Eliminar paciente',
    body: `<p>¿Seguro que deseas eliminar a <strong>${escapeHtml(fullName(patient))}</strong> y todo su historial de signos vitales?</p>`,
    okLabel: 'Sí, eliminar',
  });
  if (!fd) return;
  deletePatient(id);
  selectedPatientId = null;
  renderList(container);
  await sincronizarAhora(['pacientes', 'vitals']);
  notify('Paciente eliminado.', 'info');
}

/* ---------------- Controles de signos ---------------- */

function nowParts() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return { fecha: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, hora: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

function controlFormBody(v = null) {
  const now = nowParts();
  const val = (k, fallback = '') => (v && v[k] != null ? v[k] : fallback);
  const num = (k, min, max, step = 'any', unit, fallback = '') => `
    <div class="field">
      <label for="c-${k}">${unit}</label>
      <input id="c-${k}" name="${k}" type="number" min="${min}" max="${max}" step="${step}" value="${val(k, fallback)}" />
    </div>
  `;
  return `
    <div class="field-row">
      <div class="field"><label for="c-fecha">Fecha *</label><input id="c-fecha" name="fecha" type="date" value="${val('fecha', now.fecha)}" /></div>
      <div class="field"><label for="c-hora">Hora *</label><input id="c-hora" name="hora" type="time" value="${val('hora', now.hora)}" /></div>
    </div>
    <div class="sv-form-grid">
      ${num('temperatura', 30, 45, '0.1', 'Temperatura (°C)')}
      <div class="field"><label>Presión arterial (mmHg)</label>
        <div class="field-row">
          <input id="c-paSistolica" name="paSistolica" type="number" min="50" max="260" placeholder="Sist." value="${val('paSistolica')}" />
          <input id="c-paDiastolica" name="paDiastolica" type="number" min="30" max="160" placeholder="Diast." value="${val('paDiastolica')}" />
        </div>
      </div>
      ${num('fc', 20, 250, '1', 'Frec. cardíaca (lpm)')}
      ${num('fr', 4, 80, '1', 'Frec. respiratoria (rpm)')}
      ${num('spo2', 50, 100, '1', 'Saturación O₂ (%)')}
      ${num('peso', 1, 300, '0.1', 'Peso (kg) — opcional')}
    </div>
    <div class="field"><label for="c-obs">Observaciones / detalles</label><textarea id="c-obs" name="observaciones" rows="3" placeholder="Detalles adicionales del control…">${escapeHtml(val('observaciones', ''))}</textarea></div>
    <p class="muted">* Obligatorios.</p>
  `;
}

async function newControl(container, patient) {
  const fd = await openModal({
    title: `Nuevo control · ${fullName(patient)}`,
    body: controlFormBody(),
    okLabel: 'Guardar control',
    validate: validateControl,
  });
  if (!fd) return;
  const result = validateControl(fd);
  if (!result.ok) {
    notify(result.error, 'error');
    return;
  }
  upsertVital({ ...result.data, patientId: patient.id });
  renderDetail(container);
  await sincronizarAhora(['vitals']);
  notify('Control guardado.', 'ok');
}

async function editControl(container, patient, id) {
  const vitals = getVitalsForPatient(patient.id);
  const vital = vitals.find((v) => v.id === id);
  if (!vital) return;
  const fd = await openModal({
    title: `Editar control · ${fullName(patient)}`,
    body: controlFormBody(vital),
    okLabel: 'Guardar cambios',
    validate: validateControl,
  });
  if (!fd) return;
  const result = validateControl(fd);
  if (!result.ok) {
    notify(result.error, 'error');
    return;
  }
  upsertVital({ ...result.data, id, patientId: patient.id });
  renderDetail(container);
  await sincronizarAhora(['vitals']);
  notify('Control actualizado.', 'ok');
}

function validateControl(fd) {
  const data = {
    fecha: String(fd.get('fecha') || '').trim(),
    hora: String(fd.get('hora') || '').trim(),
    temperatura: numOrNull(fd.get('temperatura')),
    paSistolica: numOrNull(fd.get('paSistolica')),
    paDiastolica: numOrNull(fd.get('paDiastolica')),
    fc: numOrNull(fd.get('fc')),
    fr: numOrNull(fd.get('fr')),
    spo2: numOrNull(fd.get('spo2')),
    peso: numOrNull(fd.get('peso')),
    observaciones: String(fd.get('observaciones') || '').trim(),
  };

  if (!data.fecha) return { ok: false, error: 'La fecha es obligatoria.' };
  if (!data.hora) return { ok: false, error: 'La hora es obligatoria.' };
  if (data.temperatura != null && (data.temperatura < 30 || data.temperatura > 45))
    return { ok: false, error: 'Temperatura fuera del rango posible (30–45 °C).' };
  if (data.paSistolica != null && (data.paSistolica < 50 || data.paSistolica > 260))
    return { ok: false, error: 'Presión sistólica fuera del rango (50–260).' };
  if (data.paDiastolica != null && (data.paDiastolica < 30 || data.paDiastolica > 160))
    return { ok: false, error: 'Presión diastólica fuera del rango (30–160).' };
  if (data.paSistolica != null && data.paDiastolica != null && data.paSistolica <= data.paDiastolica)
    return { ok: false, error: 'La presión sistólica debe ser mayor que la diastólica.' };
  if (data.fc != null && (data.fc < 20 || data.fc > 250))
    return { ok: false, error: 'Frecuencia cardíaca fuera del rango (20–250).' };
  if (data.fr != null && (data.fr < 4 || data.fr > 80))
    return { ok: false, error: 'Frecuencia respiratoria fuera del rango (4–80).' };
  if (data.spo2 != null && (data.spo2 < 50 || data.spo2 > 100))
    return { ok: false, error: 'Saturación fuera del rango (50–100 %).' };
  if (data.peso != null && (data.peso < 1 || data.peso > 300))
    return { ok: false, error: 'Peso fuera del rango (1–300 kg).' };

  return { ok: true, data };
}

function numOrNull(v) {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}