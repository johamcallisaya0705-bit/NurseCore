/* ============================================
   views/mi-agenda.js
   Vista «Mi Agenda» para Estudiante y Profesional.
   - Pestañas Mi Agenda / Calendario Epidemiológico
   - Calendario mensual interactivo (+ Evento)
   - Modal de creación / edición de eventos
   - Notas por fecha (texto o audio) y Reloj (Profesional)
   - Calendario Epidemiológico 2026 (SE Domingo-Sábado) con
     desglose de notificación Inmediata / Semanal / Mensual (MINSA)
   Los eventos/notas se leen/escriben en store.js (IndexedDB).
   ============================================ */

import {
  currentUser, getEvents, getAgendaNotesForDate,
  saveAgendaNote, deleteAgendaNote,
  getPatients, getClinicalRecords, getAgendaNotes,
} from '../store.js';
import { bindQuickSearch } from '../router.js';
import { notify } from '../toast.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  agendaItemMarkup, todayIso, isoOf, prettyDate, pad,
  normPriority, escapeHtml,
} from '../components/agenda.js';
import {
  EPI_SOURCE, EPI_YEAR, EPI_WEEKS, getEpiWeekForDate, getEpiWeeksForMonth,
  getCurrentEpiWeek, NOTIFICATION_CATEGORIES,
} from '../data/epi-calendar-2026.js';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const WEEKDAYS_MON = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const WEEKDAYS_SUN = ['D', 'L', 'M', 'M', 'J', 'V', 'S']; // Domingo a Sábado (SE)

function formatElapsed(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
function parseIso(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function prettyRange(a, b) {
  const pa = parseIso(a); const pb = parseIso(b);
  if (!pa || !pb) return `${a} al ${b}`;
  const months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const sameMonth = pa.getMonth() === pb.getMonth() && pa.getFullYear() === pb.getFullYear();
  if (sameMonth) return `${pa.getDate()}–${pb.getDate()} ${months[pb.getMonth()]} ${pb.getFullYear()}`;
  const sameYear = pa.getFullYear() === pb.getFullYear();
  if (sameYear) return `${pa.getDate()} ${months[pa.getMonth()]} – ${pb.getDate()} ${months[pb.getMonth()]} ${pb.getFullYear()}`;
  return `${pa.getDate()} ${months[pa.getMonth()]} ${pa.getFullYear()} – ${pb.getDate()} ${months[pb.getMonth()]} ${pb.getFullYear()}`;
}

export function render(container) {
  const user = currentUser();
  if (!user) return () => {};

  const isProf = user.rol === 'profesional';
  const today = todayIso();
  const [ty, tm] = today.split('-').map(Number);
  const state = {
    year: ty,
    month: (tm || 1) - 1,
    selected: today,
    tab: 'agenda',
    noteMode: 'texto',
    drafts: {},
    pendingAudio: null,
    recorder: null,
    stream: null,
    chunks: [],
    clockTimer: null,
    running: false,
    baseElapsed: 0,
    startTs: 0,
    elapsed: 0,
    // Epidemiológico
    epiYear: 2026,
    epiMonth: 10, // Noviembre (mockup referencia) por defecto; se ajusta a mes actual si está en 2026
    epiNotif: 'inmediata',
    epiQuery: '',
  };
  // Si la fecha actual cae en 2026, mostrar el mes actual en el calendario epidemiológico.
  if (ty === 2026) state.epiMonth = (tm || 1) - 1;

  const roleLabelText = isProf ? 'Panel profesional' : 'Panel estudiantil';
  const displayName = (user.nombre || (isProf ? 'Profesional' : 'Estudiante')).trim().split(/\s+/)[0];
  const greeting = isProf ? `Hola, Lic. ${escapeHtml(displayName)}` : `Hola, ${escapeHtml(displayName)}`;

  container.innerHTML = `
    <div class="view-head stu-dash-head mi-agenda-head">
      <div class="stu-dash-head__title">
        <span class="eyebrow">${roleLabelText} · Mi Agenda</span>
        <h1>${greeting}</h1>
      </div>
      <div class="stu-dash-head__subrow">
        <p class="stu-dash-head__sub">${isProf ? 'Tu espacio de consulta, documentación y apoyo al cuidado.' : 'Organiza tus eventos, notas y recordatorios en un solo lugar.'}</p>
        <div class="app-consult app-consult--dash">
          <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos..." autocomplete="off" />
          <div class="app-consult__results" hidden></div>
        </div>
      </div>
    </div>

    <div class="mi-agenda-tabs" role="tablist" aria-label="Secciones de Mi Agenda">
      <button type="button" class="mi-agenda-tab is-active" data-ag-tab="agenda" role="tab" aria-selected="true">MI CALENDARIO</button>
      <button type="button" class="mi-agenda-tab" data-ag-tab="epide" role="tab" aria-selected="false">CALENDARIO EPIDEMIOLÓGICO</button>
    </div>

    <div class="mi-agenda-layout${isProf ? ' mi-agenda-layout--prof' : ''}">
      <div class="mi-agenda-main">
        <section class="stu-panel mi-cal-panel" data-ag-panel="agenda">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Calendario</h2>
            <div class="mi-cal__tools">
              ${isProf ? '<span class="mi-cal__clock" data-prof-clock aria-label="Hora local">--:--:--</span>' : ''}
              <button type="button" class="mi-cal__nav" data-month="-1" aria-label="Mes anterior">‹</button>
              <strong data-cal-label></strong>
              <button type="button" class="mi-cal__nav" data-month="1" aria-label="Mes siguiente">›</button>
              <button type="button" class="btn btn--warm btn--sm" data-add-event>+ Evento</button>
            </div>
          </div>
          <div class="calc-weekdays">${WEEKDAYS_MON.map((w) => `<span>${w}</span>`).join('')}</div>
          <div class="calc-grid" data-cal-grid></div>
          <div data-day-detail></div>
        </section>

        <section class="stu-panel mi-epide-panel" data-ag-panel="epide" hidden>
          <div class="stu-panel__head mi-epide__head">
            <div>
              <h2 class="h2-inline">Calendario Epidemiológico ${EPI_YEAR}</h2>
              <p class="stu-hint mi-epide__sub">Semanas epidemiológicas (SE) — inicio domingo 00:00 / fin sábado 24:00.</p>
            </div>
            <div class="mi-cal__tools">
              <button type="button" class="mi-cal__nav" data-epi-month="-1" aria-label="Mes anterior">‹</button>
              <strong data-epi-label></strong>
              <button type="button" class="mi-cal__nav" data-epi-month="1" aria-label="Mes siguiente">›</button>
            </div>
          </div>

          <div class="mi-epide-layout">
            <div class="mi-epide-calendar">
              <div class="mi-epide-weekdays">
                <span class="mi-epide-weekdays__se">SE</span>
                ${WEEKDAYS_SUN.map((w, i) => `<span${i === 0 ? ' class="is-sun"' : ''}>${w}</span>`).join('')}
              </div>
              <div data-epi-grid></div>
              <div class="mi-epide-legend">
                <span class="mi-epide-legend__item"><i class="mi-epide-legend__dot is-current"></i> SE actual</span>
                <span class="mi-epide-legend__item"><i class="mi-epide-legend__dot is-selected"></i> SE seleccionada</span>
                <span class="mi-epide-legend__item"><i class="mi-epide-legend__dot is-sun"></i> Inicio de semana (domingo)</span>
              </div>
              <p class="mi-epide__source">
                Fuente: <a href="${escapeHtml(EPI_SOURCE.pdfUrl)}" target="_blank" rel="noopener noreferrer">MINSA — Calendario Epidemiológico ${EPI_YEAR} (PDF)</a>.
                <span class="mi-epide__source-note">Cálculo por regla Domingo–Sábado; contrastar con el PDF oficial (ver aviso en código/datos).</span>
              </p>
            </div>

            <div class="mi-epide-sidepanel">
              <div class="mi-epide-status" data-epi-status></div>

              <div class="mi-epide-notif">
                <h3 class="mi-epide__subtitle">Notificación epidemiológica</h3>
                <p class="stu-hint">Selecciona una categoría para ver el desglose (referencia a verificar con normativa/PDF MINSA).</p>
                <div class="mi-notif-pills" role="tablist" aria-label="Categoría de notificación">
                  ${NOTIFICATION_CATEGORIES.map((c) => `
                    <button type="button" class="mi-notif-pill" data-notif="${c.id}" role="tab" aria-selected="false">
                      <span class="mi-notif-pill__title">${escapeHtml(c.shortTitle)}</span>
                      <small>${escapeHtml(c.schedule)}</small>
                    </button>`).join('')}
                </div>
                <div class="mi-notif-detail" data-notif-detail></div>
              </div>

              <div class="mi-epide-alerts">
                <div class="stu-panel__head mi-epide-alerts__head">
                  <h3 class="h2-inline">Mis alertas epidemiológicas</h3>
                  <button type="button" class="btn btn--warm btn--sm" data-add-alerta>+ Agregar alerta</button>
                </div>
                <div data-epide-list></div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <aside class="mi-agenda-side">
        <section class="stu-panel mi-notes-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Notas</h2>
            <span class="stu-hint" data-notes-date></span>
          </div>
          <div class="mi-notes__tabs" role="tablist" aria-label="Tipo de nota">
            <button type="button" class="is-active" data-note-mode="texto" role="tab" aria-selected="true">Escribir</button>
            <button type="button" data-note-mode="audio" role="tab" aria-selected="false">Audio</button>
          </div>
          <div data-note-text>
            <textarea data-note-textarea rows="4" placeholder="Escribe tus notas de este día..."></textarea>
          </div>
          <div data-note-audio hidden>
            <div class="mi-audio__controls">
              <button type="button" class="btn btn--ghost btn--sm" data-audio-record>● Grabar</button>
              <button type="button" class="btn btn--ghost btn--sm" data-audio-stop disabled>■ Detener</button>
              <button type="button" class="btn btn--ghost btn--sm" data-audio-simular>Simular nota de voz</button>
            </div>
            <p class="stu-hint" data-audio-status>Sin grabación. Puedes simular una nota de voz (se guarda localmente).</p>
            <audio data-audio-preview controls hidden></audio>
          </div>
          <div class="lib-form__actions">
            <button type="button" class="btn btn--primary btn--sm" data-note-save>Guardar nota</button>
          </div>
          <div data-notes-list></div>
        </section>

        ${isProf ? `
        <section class="stu-panel mi-clock-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Reloj</h2>
            <span class="stu-hint">Turno y seguimiento</span>
          </div>
          <div class="mi-clock__time" data-clock-time>--:--:--</div>
          <div class="mi-clock__date" data-clock-date></div>
          <div class="mi-clock__timer">
            <strong data-clock-elapsed>00:00:00</strong>
            <div class="mi-clock__actions">
              <button type="button" class="btn btn--ghost btn--sm" data-clock-toggle>Iniciar</button>
              <button type="button" class="btn btn--ghost btn--sm" data-clock-reset>Reiniciar</button>
            </div>
          </div>
          <p class="stu-hint">Temporizador local útil para turnos y seguimiento clínico.</p>
        </section>` : ''}
      </aside>
    </div>

    ${isProf ? `
    <div class="mi-summary-bar" aria-label="Resumen rápido">
      <div class="mi-summary-pill"><span class="mi-summary-pill__label">Pacientes registrados</span><strong data-sum-patients>0</strong></div>
      <div class="mi-summary-pill"><span class="mi-summary-pill__label">Alertas</span><strong data-sum-alerts>0</strong></div>
      <div class="mi-summary-pill"><span class="mi-summary-pill__label">Hora</span><strong data-sum-time>--:--</strong></div>
      <div class="mi-summary-pill"><span class="mi-summary-pill__label">Registros personales</span><strong data-sum-records>0</strong></div>
    </div>` : ''}

    ${eventDialogMarkup({ idPrefix: 'agenda-ev', role: user.rol, title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'agenda-detail' })}
  `;

  const $ = (sel) => container.querySelector(sel);
  const $$ = (sel, root = container) => Array.from(root.querySelectorAll(sel));

  const refreshAgendaViews = () => {
    renderCalendar();
    renderDayDetail();
    renderEpideAlerts();
    renderSummary();
  };
  const dialog = createEventDialog({
    root: container,
    idPrefix: 'agenda-ev',
    role: user.rol,
    onSaved: refreshAgendaViews,
    onDeleted: refreshAgendaViews,
  });
  const detail = createEventDetail({
    root: container,
    idPrefix: 'agenda-detail',
    onEdit: (ev) => dialog.open({ event: ev }),
    onDelete: refreshAgendaViews,
  });

  /* ---------- Calendario (Mi Agenda) ---------- */
  const grid = $('[data-cal-grid]');
  const calLabel = $('[data-cal-label]');

  function eventsOn(iso) {
    return getEvents()
      .filter((e) => e.fecha === iso)
      .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
  }

  function renderCalendar() {
    if (!grid) return;
    calLabel.textContent = `${MONTHS[state.month]} ${state.year}`;
    const first = new Date(state.year, state.month, 1);
    const offset = (first.getDay() + 6) % 7; // lunes primero
    const days = new Date(state.year, state.month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(state.year, state.month, d));
    while (cells.length % 7) cells.push(null);

    grid.innerHTML = cells.map((cell) => {
      if (!cell) return '<div class="calc-day calc-day--empty"></div>';
      const iso = isoOf(cell);
      const evs = eventsOn(iso);
      const high = evs.some((e) => ['alta', 'critica'].includes(normPriority(e.prioridad)));
      return `<div class="calc-day${iso === today ? ' calc-day--today' : ''}${iso === state.selected ? ' is-selected' : ''}${high ? ' calc-day--prio' : ''}" data-day="${iso}">
        <span class="calc-day__num">${cell.getDate()}</span>
        <span class="mi-day-dots">${evs.slice(0, 4).map((e) => `<i class="mi-day-dot mi-day-dot--${normPriority(e.prioridad)}"></i>`).join('')}</span>
      </div>`;
    }).join('');

    $$('[data-day]', grid).forEach((node) => node.addEventListener('click', () => {
      state.selected = node.dataset.day;
      renderCalendar();
      renderDayDetail();
      renderNotes();
    }));
  }

  function renderDayDetail() {
    const wrap = $('[data-day-detail]');
    if (!wrap) return;
    const evs = eventsOn(state.selected);
    wrap.innerHTML = `
      <div class="mi-day-detail__head">
        <div>
          <span class="eyebrow">Fecha seleccionada</span>
          <h2>${escapeHtml(prettyDate(state.selected))}</h2>
        </div>
        <button type="button" class="btn btn--warm btn--sm" data-add-selected>+ Agregar evento</button>
      </div>
      ${evs.length
        ? `<ul class="agenda-compact__list mi-day-list">${evs.map((e) => agendaItemMarkup(e, { compact: false })).join('')}</ul>`
        : '<p class="stu-hint">Sin eventos para este día. Usa «+ Agregar evento» para crear uno.</p>'}
      <button type="button" class="stu-inline-link" data-add-note-day>+ Escribir nota para este día</button>
    `;
    wrap.querySelectorAll('[data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
    }));
    wrap.querySelector('[data-add-selected]')?.addEventListener('click', () => dialog.open({ fecha: state.selected }));
    wrap.querySelector('[data-add-note-day]')?.addEventListener('click', () => {
      setNoteMode('texto');
      $('[data-note-textarea]')?.focus();
    });
  }

  $$('[data-month]').forEach((btn) => btn.addEventListener('click', () => {
    const delta = Number(btn.getAttribute('data-month'));
    const d = new Date(state.year, state.month + delta, 1);
    state.year = d.getFullYear();
    state.month = d.getMonth();
    const lastDay = new Date(state.year, state.month + 1, 0).getDate();
    const prevDay = Number(state.selected.split('-')[2]) || 1;
    state.selected = isoOf(new Date(state.year, state.month, Math.min(prevDay, lastDay)));
    renderCalendar();
    renderDayDetail();
    renderNotes();
  }));
  $('[data-add-event]')?.addEventListener('click', () => dialog.open({ fecha: state.selected }));

  /* ---------- Calendario Epidemiológico 2026 (SE Domingo-Sábado) ---------- */
  const epiGrid = $('[data-epi-grid]');
  const epiLabel = $('[data-epi-label]');
  const epiStatus = $('[data-epi-status]');

  function selectedEpiInfo() {
    return getEpiWeekForDate(state.selected);
  }

  function renderEpiCalendar() {
    if (!epiGrid) return;
    epiLabel.textContent = `${MONTHS[state.epiMonth]} ${state.epiYear}`;
    const year = state.epiYear;
    const month = state.epiMonth;
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const daysInMonth = last.getDate();
    // Offset para calendario que inicia en DOMINGO (D L M M J V S)
    const offset = first.getDay(); // 0=domingo
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    while (cells.length % 7) cells.push(null);

    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));

    const current = getCurrentEpiWeek(today);
    const selectedInfo = selectedEpiInfo();
    const selectedSe = selectedInfo.week?.se || null;

    epiGrid.innerHTML = rows.map((row) => {
      const sample = row.find(Boolean) || null;
      let seBadge = '';
      if (sample) {
        const info = getEpiWeekForDate(isoOf(sample));
        if (info.week) {
          const seNum = info.week.se;
          const isCurrent = current.week && current.week.se === seNum;
          const isSelectedWeek = selectedSe && selectedSe === seNum;
          let seClass = 'mi-epise-row__se';
          if (isCurrent) seClass += ' is-current';
          if (isSelectedWeek) seClass += ' is-selected';
          seBadge = `<button type="button" class="${seClass}" data-se="${seNum}" title="SE ${seNum}: ${escapeHtml(info.week.inicio)} al ${escapeHtml(info.week.fin)}">${seNum}</button>`;
        } else {
          seBadge = `<span class="mi-epise-row__se mi-epise-row__se--empty" title="${escapeHtml(info.note || 'Fuera de SE 2026')}">—</span>`;
        }
      } else {
        seBadge = `<span class="mi-epise-row__se mi-epise-row__se--empty">—</span>`;
      }

      const dayCells = row.map((cell, colIndex) => {
        if (!cell) return '<div class="mi-epise-cell mi-epise-cell--empty"></div>';
        const iso = isoOf(cell);
        const info = getEpiWeekForDate(iso);
        const inSe = Boolean(info.week);
        const isToday = iso === today;
        const isSelected = iso === state.selected;
        const isSun = colIndex === 0;
        const cls = ['mi-epise-cell'];
        if (isToday) cls.push('is-today');
        if (isSelected) cls.push('is-selected');
        if (isSun) cls.push('is-sun');
        if (!inSe) cls.push('is-out');
        const seTitle = info.week ? `SE ${info.week.se} (${info.week.inicio} al ${info.week.fin})` : (info.note || '');
        return `<button type="button" class="${cls.join(' ')}" data-epi-day="${iso}" title="${escapeHtml(seTitle)}">
          <span class="mi-epise-cell__num">${cell.getDate()}</span>
        </button>`;
      }).join('');

      return `<div class="mi-epise-row">${seBadge}<div class="mi-epise-row__days">${dayCells}</div></div>`;
    }).join('');

    epiGrid.querySelectorAll('[data-epi-day]').forEach((btn) => btn.addEventListener('click', () => {
      state.selected = btn.getAttribute('data-epi-day');
      const d = parseIso(state.selected);
      if (d) { state.year = d.getFullYear(); state.month = d.getMonth(); }
      renderEpiCalendar();
      renderCalendar();
      renderDayDetail();
      renderNotes();
      renderEpiStatus();
    }));
    epiGrid.querySelectorAll('[data-se]').forEach((btn) => btn.addEventListener('click', () => {
      const seNum = Number(btn.getAttribute('data-se'));
      const w = EPI_WEEKS.find((x) => x.se === seNum);
      if (!w) return;
      state.selected = w.inicio;
      const d = parseIso(w.inicio);
      if (d) { state.epiMonth = d.getMonth(); state.epiYear = d.getFullYear(); state.year = d.getFullYear(); state.month = d.getMonth(); }
      renderEpiCalendar();
      renderCalendar();
      renderDayDetail();
      renderNotes();
      renderEpiStatus();
    }));
  }

  function renderEpiStatus() {
    if (!epiStatus) return;
    const current = getCurrentEpiWeek(today);
    const sel = getEpiWeekForDate(state.selected);
    const currentHtml = current.week
      ? `<div class="mi-epide-status__item"><span class="mi-epide-status__label">SE actual (hoy ${escapeHtml(today)})</span><strong>SE ${current.week.se}</strong><small>${escapeHtml(prettyRange(current.week.inicio, current.week.fin))}</small></div>`
      : `<div class="mi-epide-status__item"><span class="mi-epide-status__label">SE actual (hoy ${escapeHtml(today)})</span><strong>—</strong><small>${escapeHtml(current.note || 'Fuera de rango 2026.')}</small></div>`;
    const selHtml = sel.week
      ? `<div class="mi-epide-status__item"><span class="mi-epide-status__label">SE de fecha seleccionada</span><strong>SE ${sel.week.se}</strong><small>${escapeHtml(prettyRange(sel.week.inicio, sel.week.fin))}</small></div>`
      : `<div class="mi-epide-status__item"><span class="mi-epide-status__label">SE de fecha seleccionada</span><strong>—</strong><small>${escapeHtml(sel.note || 'Sin SE (fuera de rango).')}</small></div>`;
    epiStatus.innerHTML = currentHtml + selHtml;
  }

  function getActiveCategory() {
    return NOTIFICATION_CATEGORIES.find((c) => c.id === state.epiNotif) || NOTIFICATION_CATEGORIES[0];
  }

  function renderNotifDetail() {
    const wrap = $('[data-notif-detail]');
    if (!wrap) return;
    const cat = getActiveCategory();
    const q = String(state.epiQuery || '').trim().toLowerCase();
    const items = (cat.items || []).filter((it) => {
      if (!q) return true;
      const hay = `${it.codigo} ${it.enfermedad} ${it.grupo || ''} ${it.nota || ''}`.toLowerCase();
      return hay.includes(q);
    });

    wrap.innerHTML = `
      <div class="mi-notif-detail__head">
        <div>
          <strong>${escapeHtml(cat.title)}</strong>
          <p class="stu-hint">${escapeHtml(cat.description)}</p>
        </div>
      </div>
      <div class="mi-notif-toolbar">
        <label class="sr-only" for="epi-notif-q">Filtrar enfermedades/códigos</label>
        <input id="epi-notif-q" class="mi-notif-search" type="search" placeholder="Filtrar por código o enfermedad..." value="${escapeHtml(state.epiQuery)}" />
        <span class="mi-notif-count">${items.length} ítem(s)</span>
      </div>
      <div class="mi-notif-table-wrap">
        <table class="mi-notif-table">
          <thead><tr><th>Código</th><th>Enfermedad / evento</th><th>Grupo</th><th>Estado</th></tr></thead>
          <tbody>
            ${items.length ? items.map((it) => `
              <tr>
                <td><code class="mi-code">${escapeHtml(it.codigo)}</code></td>
                <td>${escapeHtml(it.enfermedad)}</td>
                <td>${escapeHtml(it.grupo || '—')}</td>
                <td>${it.pendienteVerificacion ? '<span class="mi-verify">Por verificar</span>' : '<span class="mi-verify mi-verify--ok">Verificado</span>'}</td>
              </tr>`).join('') : `<tr><td colspan="4" class="mi-notif-empty">Sin resultados para “${escapeHtml(state.epiQuery)}”.</td></tr>`}
          </tbody>
        </table>
      </div>
      <p class="mi-notif-note">Referencia orientativa para vigilancia. Contrastar códigos y listado exacto con la <a href="${escapeHtml(EPI_SOURCE.pdfUrl)}" target="_blank" rel="noopener noreferrer">normativa/PDF MINSA ${EPI_YEAR}</a> antes de uso asistencial.</p>
    `;

    const qInput = wrap.querySelector('#epi-notif-q');
    qInput?.addEventListener('input', (e) => {
      state.epiQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderNotifDetail();
      const next = $('[data-notif-detail] #epi-notif-q');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  function renderNotifPills() {
    $$('.mi-notif-pill').forEach((btn) => {
      const active = btn.getAttribute('data-notif') === state.epiNotif;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  $$('.mi-notif-pill').forEach((btn) => btn.addEventListener('click', () => {
    state.epiNotif = btn.getAttribute('data-notif');
    renderNotifPills();
    renderNotifDetail();
  }));

  $$('[data-epi-month]').forEach((btn) => btn.addEventListener('click', () => {
    const delta = Number(btn.getAttribute('data-epi-month'));
    const d = new Date(state.epiYear, state.epiMonth + delta, 1);
    state.epiYear = d.getFullYear();
    state.epiMonth = d.getMonth();
    renderEpiCalendar();
    renderEpiStatus();
  }));

  function renderEpideAlerts() {
    const wrap = $('[data-epide-list]');
    if (!wrap) return;
    const alerts = getEvents()
      .filter((e) => e.tipo === 'Epidemiológico')
      .sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
    wrap.innerHTML = alerts.length
      ? `<ul class="agenda-compact__list">${alerts.map((e) => agendaItemMarkup(e, { compact: false })).join('')}</ul>`
      : '<p class="stu-hint">Aún no registras alertas epidemiológicas. Usa «+ Agregar alerta».</p>';
    wrap.querySelectorAll('[data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
    }));
  }

  $('[data-add-alerta]')?.addEventListener('click', () => dialog.open({ fecha: state.selected, event: { tipo: 'Epidemiológico' } }));

  function renderEpide() {
    renderEpiCalendar();
    renderEpiStatus();
    renderNotifPills();
    renderNotifDetail();
    renderEpideAlerts();
  }

  $$('[data-ag-tab]').forEach((btn) => btn.addEventListener('click', () => {
    state.tab = btn.getAttribute('data-ag-tab');
    $$('[data-ag-tab]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    $$('[data-ag-panel]').forEach((p) => { p.hidden = p.getAttribute('data-ag-panel') !== state.tab; });
    if (state.tab === 'epide') renderEpide();
  }));

  /* ---------- Notas ---------- */
  const textarea = $('[data-note-textarea]');
  const notesList = $('[data-notes-list]');
  const noteDate = $('[data-notes-date]');
  const audioStatus = $('[data-audio-status]');
  const audioPreview = $('[data-audio-preview]');

  function setNoteMode(mode) {
    state.noteMode = mode;
    $$('[data-note-mode]').forEach((b) => {
      const active = b.getAttribute('data-note-mode') === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    const txt = $('[data-note-text]');
    const aud = $('[data-note-audio]');
    if (txt) txt.hidden = mode !== 'texto';
    if (aud) aud.hidden = mode !== 'audio';
  }

  function latestTextNote() {
    return getAgendaNotesForDate(state.selected).find((n) => n.tipo === 'texto');
  }

  function loadNoteDraft() {
    if (textarea) textarea.value = state.drafts[state.selected] ?? latestTextNote()?.texto ?? '';
    state.pendingAudio = null;
    if (audioPreview) { audioPreview.hidden = true; audioPreview.removeAttribute('src'); }
    if (audioStatus) audioStatus.textContent = 'Sin grabación. Puedes simular una nota de voz (se guarda localmente).';
  }

  function renderNotes() {
    if (noteDate) noteDate.textContent = prettyDate(state.selected, { short: true });
    const notes = getAgendaNotesForDate(state.selected);
    notesList.innerHTML = notes.length
      ? `<ul class="mi-notes__list">${notes.map((n) => `
          <li class="mi-notes__item">
            <div class="mi-notes__item-head">
              <span class="mi-notes__kind mi-notes__kind--${n.tipo}">${n.tipo === 'audio' ? 'Audio' : 'Texto'}</span>
              <small>${new Date(n.creado || Date.now()).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</small>
              <button type="button" class="stu-event__del" data-del-note="${escapeHtml(n.id)}" aria-label="Eliminar nota">×</button>
            </div>
            ${n.texto ? `<p>${escapeHtml(n.texto)}</p>` : ''}
            ${n.audio?.dataUrl ? `<audio controls src="${escapeHtml(n.audio.dataUrl)}"></audio>` : ''}
            ${n.audio?.simulada ? '<p class="stu-hint">Nota de voz simulada (sin archivo de audio).</p>' : ''}
          </li>`).join('')}</ul>`
      : '<p class="stu-hint">Aún no hay notas para esta fecha.</p>';
    notesList.querySelectorAll('[data-del-note]').forEach((btn) => btn.addEventListener('click', () => {
      deleteAgendaNote(btn.getAttribute('data-del-note'));
      renderNotes();
      renderSummary();
      notify('Nota eliminada.', 'info');
    }));
  }

  $$('[data-note-mode]').forEach((b) => b.addEventListener('click', () => setNoteMode(b.getAttribute('data-note-mode'))));
  textarea?.addEventListener('input', () => { state.drafts[state.selected] = textarea.value; });

  $('[data-note-save]')?.addEventListener('click', () => {
    if (state.noteMode === 'texto') {
      const texto = String(textarea?.value || '').trim();
      if (!texto) { notify('Escribe algo antes de guardar la nota.', 'error'); return; }
      saveAgendaNote({ fecha: state.selected, tipo: 'texto', texto });
      delete state.drafts[state.selected];
      if (textarea) textarea.value = '';
    } else {
      if (!state.pendingAudio) { notify('Graba audio o simula una nota de voz.', 'error'); return; }
      saveAgendaNote({
        fecha: state.selected,
        tipo: 'audio',
        texto: String(textarea?.value || '').trim(),
        audio: state.pendingAudio,
      });
      state.pendingAudio = null;
      if (audioPreview) { audioPreview.hidden = true; audioPreview.removeAttribute('src'); }
      if (audioStatus) audioStatus.textContent = 'Nota de voz guardada localmente.';
    }
    renderNotes();
    renderSummary();
    notify('Nota guardada.', 'ok');
  });

  function stopRecording() {
    if (state.recorder && state.recorder.state !== 'inactive') state.recorder.stop();
    state.stream?.getTracks().forEach((track) => track.stop());
    state.stream = null;
  }

  $('[data-audio-record]')?.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      notify('Grabación no disponible en este navegador. Usa «Simular nota de voz».', 'info');
      return;
    }
    try {
      state.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.chunks = [];
      state.recorder = new MediaRecorder(state.stream);
      state.recorder.ondataavailable = (e) => { if (e.data?.size) state.chunks.push(e.data); };
      state.recorder.onstop = () => {
        const blob = new Blob(state.chunks, { type: state.recorder?.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          state.pendingAudio = { dataUrl: String(reader.result || ''), nombre: 'Nota de voz' };
          if (audioPreview) { audioPreview.src = state.pendingAudio.dataUrl; audioPreview.hidden = false; }
          if (audioStatus) audioStatus.textContent = 'Grabación lista. Guarda la nota para conservarla.';
        };
        reader.readAsDataURL(blob);
        state.stream?.getTracks().forEach((track) => track.stop());
        state.stream = null;
      };
      state.recorder.start();
      const recBtn = $('[data-audio-record]'); const stopBtn = $('[data-audio-stop]');
      if (recBtn) recBtn.disabled = true;
      if (stopBtn) stopBtn.disabled = false;
      if (audioStatus) audioStatus.textContent = 'Grabando… pulsa «Detener» cuando termines.';
    } catch (e) {
      notify('No se pudo acceder al micrófono. Puedes simular la nota de voz.', 'info');
    }
  });

  $('[data-audio-stop]')?.addEventListener('click', () => {
    stopRecording();
    const recBtn = $('[data-audio-record]'); const stopBtn = $('[data-audio-stop]');
    if (recBtn) recBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
  });

  $('[data-audio-simular]')?.addEventListener('click', () => {
    state.pendingAudio = { simulada: true, nombre: 'Nota de voz (simulada)' };
    if (audioPreview) { audioPreview.hidden = true; audioPreview.removeAttribute('src'); }
    if (audioStatus) audioStatus.textContent = 'Nota de voz simulada lista para guardar (persistencia local).';
  });

  /* ---------- Resumen inferior (Profesional) ---------- */
  function renderSummary() {
    if (!isProf) return;
    const patientsEl = $('[data-sum-patients]');
    const alertsEl = $('[data-sum-alerts]');
    const recordsEl = $('[data-sum-records]');
    if (patientsEl) patientsEl.textContent = String(getPatients().length);
    if (alertsEl) {
      const clinicalAlerts = getClinicalRecords().filter((r) => r.tipo === 'recordatorio').length;
      const highEvents = getEvents().filter((e) => ['alta', 'critica'].includes(normPriority(e.prioridad))).length;
      const epiAlerts = getEvents().filter((e) => e.tipo === 'Epidemiológico').length;
      alertsEl.textContent = String(clinicalAlerts + highEvents + epiAlerts);
    }
    if (recordsEl) {
      const notesCount = getAgendaNotes().length;
      const evCount = getEvents().length;
      const clinCount = getClinicalRecords().length;
      recordsEl.textContent = String(notesCount + evCount + clinCount);
    }
  }

  function tickClock() {
    const now = new Date();
    const clockText = now.toLocaleTimeString('es-PE', { hour12: false });
    const profClockEl = $('[data-prof-clock]');
    const timeEl = $('[data-clock-time]');
    const dateEl = $('[data-clock-date]');
    const elapsedEl = $('[data-clock-elapsed]');
    const sumTime = $('[data-sum-time]');
    if (profClockEl) profClockEl.textContent = clockText;
    if (timeEl) timeEl.textContent = clockText;
    if (dateEl) dateEl.textContent = prettyDate(isoOf(now));
    if (sumTime) sumTime.textContent = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
    if (state.running) state.elapsed = state.baseElapsed + Math.floor((Date.now() - state.startTs) / 1000);
    if (elapsedEl) elapsedEl.textContent = formatElapsed(state.elapsed);
  }

  if (isProf) {
    const toggleBtn = $('[data-clock-toggle]');
    state.clockTimer = setInterval(tickClock, 1000);
    tickClock();
    toggleBtn?.addEventListener('click', () => {
      if (state.running) {
        state.baseElapsed = state.elapsed;
        state.running = false;
        toggleBtn.textContent = 'Iniciar';
      } else {
        state.startTs = Date.now();
        state.running = true;
        toggleBtn.textContent = 'Pausar';
      }
    });
    $('[data-clock-reset]')?.addEventListener('click', () => {
      state.running = false;
      state.baseElapsed = 0;
      state.elapsed = 0;
      const toggleBtn2 = $('[data-clock-toggle]');
      if (toggleBtn2) toggleBtn2.textContent = 'Iniciar';
      tickClock();
    });
  }

  renderCalendar();
  renderDayDetail();
  renderEpide();
  loadNoteDraft();
  renderNotes();
  renderSummary();
  bindQuickSearch(container);

  return () => {
    if (state.clockTimer) clearInterval(state.clockTimer);
    stopRecording();
  };
}
