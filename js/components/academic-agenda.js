/* ============================================
   components/academic-agenda.js
   Agenda académica (Mes / Semana / Hoy) reutilizable.
   - Prioridad (alta/media/baja)
   - Detalle de evento al hacer clic
   ============================================ */

import { getEvents, upsertEvent, deleteEvent } from '../store.js';
import { notify } from '../toast.js';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function pad(n) { return String(n).padStart(2, '0'); }
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function isoOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function prettyDate(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return iso || '';
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}
function formatHora(hora) {
  if (!hora) return 'Todo el día';
  const [h, m] = hora.split(':');
  const hh = Number(h);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${m} ${ampm}`;
}
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function normPriority(p) {
  const v = String(p || '').toLowerCase();
  if (v === 'alta' || v === 'high') return 'alta';
  if (v === 'baja' || v === 'low') return 'baja';
  return 'media';
}
function priorityLabel(p) {
  const v = normPriority(p);
  if (v === 'alta') return 'Prioritaria';
  if (v === 'baja') return 'Baja';
  return 'Secundaria';
}

function eventItem(e) {
  const pr = normPriority(e.prioridad);
  return `
    <li class="stu-event stu-event--${pr}" data-open-event="${escapeHtml(e.id)}">
      <span class="stu-event__time">${formatHora(e.hora)}</span>
      <div class="stu-event__body">
        <strong>${escapeHtml(e.titulo)}</strong>
        <span>${escapeHtml(e.tipo || 'Evento')}${e.lugar ? ` · ${escapeHtml(e.lugar)}` : ''}</span>
      </div>
      <span class="stu-event__prio stu-event__prio--${pr}">${priorityLabel(pr)}</span>
      <button type="button" class="stu-event__del" data-del-event="${escapeHtml(e.id)}" aria-label="Eliminar">×</button>
    </li>`;
}

export function academicAgendaMarkup({ title = 'Mi Agenda Académica', addLabel = '+ Agregar evento' } = {}) {
  return `
    <div class="stu-panel stu-agenda" data-academic-agenda>
      <div class="stu-panel__head">
        <h2 class="h2-inline">${escapeHtml(title)}</h2>
        <div class="stu-agenda__toolbar">
          <div class="stu-seg" data-agenda-view>
            <button type="button" class="stu-seg__btn is-active" data-view="mes">Mes</button>
            <button type="button" class="stu-seg__btn" data-view="semana">Semana</button>
            <button type="button" class="stu-seg__btn" data-view="hoy">Hoy</button>
          </div>
          <button type="button" class="btn btn--warm btn--sm" data-add-event>${escapeHtml(addLabel)}</button>
        </div>
      </div>
      <div class="stu-agenda__body" data-agenda-body></div>
    </div>

    <div class="modal-overlay" data-agenda-modal hidden>
      <div class="modal">
        <div class="modal__head">
          <h2>Nuevo evento</h2>
          <button type="button" class="modal__close" data-close-modal aria-label="Cerrar">×</button>
        </div>
        <form id="agenda-event-form" class="modal__body" novalidate>
          <div class="field">
            <label for="ag-event-titulo">Título del evento *</label>
            <input id="ag-event-titulo" name="titulo" type="text" placeholder="Ej. Clase de farmacología" required />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="ag-event-fecha">Fecha *</label>
              <input id="ag-event-fecha" name="fecha" type="date" required />
            </div>
            <div class="field">
              <label for="ag-event-hora">Hora</label>
              <input id="ag-event-hora" name="hora" type="time" />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="ag-event-tipo">Tipo</label>
              <select id="ag-event-tipo" name="tipo">
                <option>Clase</option>
                <option>Práctica</option>
                <option>Examen</option>
                <option>Simulación</option>
                <option>Turno</option>
                <option>Reunión</option>
                <option>Personal</option>
                <option>Otro</option>
              </select>
            </div>
            <div class="field">
              <label for="ag-event-prioridad">Prioridad</label>
              <select id="ag-event-prioridad" name="prioridad">
                <option value="alta">Alta (prioritaria)</option>
                <option value="media" selected>Media</option>
                <option value="baja">Baja</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="ag-event-lugar">Lugar <small>(opcional)</small></label>
            <input id="ag-event-lugar" name="lugar" type="text" placeholder="Hospital, aula, virtual..." />
          </div>
          <div class="field">
            <label for="ag-event-nota">Detalles <small>(opcional)</small></label>
            <textarea id="ag-event-nota" name="nota" rows="3" placeholder="Indicaciones, temas, materiales..."></textarea>
          </div>
          <p class="auth__error" data-agenda-err hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="agenda-event-form">Guardar evento</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" data-agenda-detail hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 data-agenda-detail-title>Detalle del evento</h2>
          <button type="button" class="modal__close" data-close-detail aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" data-agenda-detail-body></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-detail>Cerrar</button>
          <button type="button" class="btn btn--danger-ghost" data-detail-delete>Eliminar</button>
        </div>
      </div>
    </div>
  `;
}

export function mountAcademicAgenda(root) {
  const body = root.querySelector('[data-agenda-body]');
  const backdrop = root.querySelector('[data-agenda-modal]');
  const form = root.querySelector('#agenda-event-form');
  const detail = root.querySelector('[data-agenda-detail]');
  if (!body || !backdrop || !form) return;

  let eventos = getEvents();
  let agenda = 'mes';
  let fechaSeleccionada = todayIso();
  let detailId = null;

  const byDay = (iso) =>
    eventos.filter((e) => e.fecha === iso).sort((a, b) => {
      const pa = normPriority(a.prioridad) === 'alta' ? 0 : normPriority(a.prioridad) === 'media' ? 1 : 2;
      const pb = normPriority(b.prioridad) === 'alta' ? 0 : normPriority(b.prioridad) === 'media' ? 1 : 2;
      return pa - pb || (a.hora || '').localeCompare(b.hora || '');
    });

  function openDetail(id) {
    const ev = eventos.find((e) => e.id === id);
    if (!ev || !detail) return;
    detailId = id;
    detail.querySelector('[data-agenda-detail-title]').textContent = ev.titulo || 'Evento';
    detail.querySelector('[data-agenda-detail-body]').innerHTML = `
      <dl class="stu-academic">
        <dt>Fecha</dt><dd>${escapeHtml(prettyDate(ev.fecha))}</dd>
        <dt>Hora</dt><dd>${escapeHtml(formatHora(ev.hora))}</dd>
        <dt>Tipo</dt><dd>${escapeHtml(ev.tipo || 'Evento')}</dd>
        <dt>Prioridad</dt><dd><span class="stu-event__prio stu-event__prio--${normPriority(ev.prioridad)}">${priorityLabel(ev.prioridad)}</span></dd>
        <dt>Lugar</dt><dd>${ev.lugar ? escapeHtml(ev.lugar) : '—'}</dd>
        <dt>Detalles</dt><dd>${ev.nota ? escapeHtml(ev.nota) : 'Sin detalles adicionales.'}</dd>
      </dl>`;
    detail.hidden = false;
  }
  function closeDetail() { if (detail) { detail.hidden = true; detailId = null; } }

  function bindListActions(scopeEl) {
    scopeEl.querySelectorAll('[data-open-event]').forEach((li) => {
      li.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-event]')) return;
        openDetail(li.getAttribute('data-open-event'));
      });
    });
    scopeEl.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteEvent(btn.dataset.delEvent);
        eventos = getEvents();
        notify('Evento eliminado.', 'info');
        renderAgenda();
      });
    });
  }

  function renderGrouped(evs) {
    const prio = evs.filter((e) => normPriority(e.prioridad) === 'alta');
    const sec = evs.filter((e) => normPriority(e.prioridad) !== 'alta');
    let html = '';
    if (prio.length) {
      html += `<div class="agenda-group"><p class="agenda-group__label agenda-group__label--prio">Prioritarias</p><ul class="stu-event-list">${prio.map(eventItem).join('')}</ul></div>`;
    }
    if (sec.length) {
      html += `<details class="agenda-group agenda-group--secondary" ${prio.length ? '' : 'open'}>
        <summary class="agenda-group__label">Secundarias (${sec.length})</summary>
        <ul class="stu-event-list">${sec.map(eventItem).join('')}</ul>
      </details>`;
    }
    if (!evs.length) html = '<p class="stu-hint">Sin eventos para este día.</p>';
    return html;
  }

  function renderList(evs, iso, back) {
    return `
      ${back ? '<button type="button" class="stu-inline-link" data-back-agenda>← Volver al mes</button>' : ''}
      ${renderGrouped(evs)}
      <div class="lib-form__actions"><button type="button" class="btn btn--primary btn--sm" data-add-selected-day="${escapeHtml(iso)}">+ Agregar evento este día</button></div>
      <p class="stu-hint">${prettyDate(iso)}</p>
    `;
  }

  function renderMes() {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(now.getFullYear(), now.getMonth(), d));

    let html = `<div class="calc-weekdays">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div><div class="calc-grid">`;
    cells.forEach((cell) => {
      if (!cell) { html += '<div class="calc-day calc-day--empty"></div>'; return; }
      const iso = isoOf(cell);
      const evs = byDay(iso);
      const hasPrio = evs.some((e) => normPriority(e.prioridad) === 'alta');
      html += `<div class="calc-day${iso === todayIso() ? ' calc-day--today' : ''}${hasPrio ? ' calc-day--prio' : ''}" data-day="${iso}">
        <span class="calc-day__num">${cell.getDate()}</span>
        ${evs.length ? `<span class="calc-day__dots">${'•'.repeat(Math.min(evs.length, 3))}</span>` : ''}
      </div>`;
    });
    html += '</div>';
    html += `<p class="stu-hint">${MONTHS[now.getMonth()]} de ${now.getFullYear()} · clic en un día para ver sus eventos.</p>`;
    body.innerHTML = html;

    body.querySelectorAll('.calc-day[data-day]').forEach((node) => {
      node.addEventListener('click', () => {
        const iso = node.dataset.day;
        fechaSeleccionada = iso;
        body.innerHTML = renderList(byDay(iso), iso, true);
        bindListActions(body);
        body.querySelector('[data-back-agenda]')?.addEventListener('click', renderMes);
        body.querySelector('[data-add-selected-day]')?.addEventListener('click', () => openModal(iso));
      });
    });
  }

  function renderSemana() {
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    body.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      const iso = isoOf(day);
      const evs = byDay(iso);
      const wrap = document.createElement('div');
      wrap.className = 'stu-week-day' + (iso === todayIso() ? ' is-today' : '');
      wrap.innerHTML = `
        <div class="stu-week-day__head">
          <strong>${WEEKDAYS[i]}</strong>
          <span>${day.getDate()} ${MONTHS[day.getMonth()]}</span>
        </div>
        ${renderGrouped(evs)}
      `;
      body.appendChild(wrap);
    }
    bindListActions(body);
  }

  function renderHoy() {
    const iso = todayIso();
    const evs = byDay(iso);
    body.innerHTML = `
      <h3 class="stu-today-title">Hoy, ${prettyDate(iso)}</h3>
      ${renderGrouped(evs)}
      <p class="stu-hint">${evs.length} ${evs.length === 1 ? 'evento' : 'eventos'} en tu agenda.</p>
    `;
    bindListActions(body);
  }

  const renderers = { mes: renderMes, semana: renderSemana, hoy: renderHoy };
  function renderAgenda() {
    eventos = getEvents();
    (renderers[agenda] || renderMes)();
    root.querySelectorAll('[data-agenda-view] .stu-seg__btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.view === agenda);
    });
  }

  root.querySelectorAll('[data-agenda-view] .stu-seg__btn').forEach((btn) => {
    btn.addEventListener('click', () => { agenda = btn.dataset.view; renderAgenda(); });
  });

  const openModal = (iso = fechaSeleccionada || todayIso()) => {
    const fecha = form.querySelector('#ag-event-fecha');
    const err = form.querySelector('[data-agenda-err]');
    if (err) { err.hidden = true; err.textContent = ''; }
    fecha.value = iso;
    backdrop.hidden = false;
  };
  const closeModal = () => { backdrop.hidden = true; };

  root.querySelectorAll('[data-add-event]').forEach((el) => el.addEventListener('click', () => openModal(fechaSeleccionada || todayIso())));
  backdrop.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
  if (detail) {
    detail.querySelectorAll('[data-close-detail]').forEach((el) => el.addEventListener('click', closeDetail));
    detail.addEventListener('click', (e) => { if (e.target === detail) closeDetail(); });
    detail.querySelector('[data-detail-delete]')?.addEventListener('click', () => {
      if (!detailId) return;
      deleteEvent(detailId);
      eventos = getEvents();
      closeDetail();
      notify('Evento eliminado.', 'info');
      renderAgenda();
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const titulo = String(fd.get('titulo') || '').trim();
    const fecha = String(fd.get('fecha') || '');
    const err = form.querySelector('[data-agenda-err]');
    if (!titulo || !fecha) {
      if (err) { err.textContent = 'Completa el título y la fecha del evento.'; err.hidden = false; }
      return;
    }
    upsertEvent({
      titulo,
      fecha,
      hora: String(fd.get('hora') || ''),
      tipo: String(fd.get('tipo') || 'Clase'),
      prioridad: String(fd.get('prioridad') || 'media'),
      lugar: String(fd.get('lugar') || '').trim(),
      nota: String(fd.get('nota') || '').trim(),
    });
    eventos = getEvents();
    fechaSeleccionada = fecha;
    closeModal();
    form.reset();
    notify('Evento agregado a tu agenda.', 'ok');
    renderAgenda();
  });

  renderAgenda();
}
