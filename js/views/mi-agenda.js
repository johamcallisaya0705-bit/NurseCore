/* ============================================
   views/mi-agenda.js
   Vista «Mi Agenda» para Estudiante y Profesional:
   - Pestañas Mi Agenda / Calendario Epidemiológico
   - Calendario mensual interactivo (+ Evento)
   - Modal completo de creación / edición
   - Notas por fecha (texto o audio) y Reloj (Profesional)
   Los eventos se leen/escriben en store.js, la misma
   fuente que usan las tarjetas compactas del Panel.
   ============================================ */

import {
  currentUser, getEvents, getAgendaNotesForDate,
  saveAgendaNote, deleteAgendaNote,
} from '../store.js';
import { bindQuickSearch } from '../router.js';
import { notify } from '../toast.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  agendaItemMarkup, todayIso, isoOf, prettyDate, pad,
  normPriority, prioridadLabel, escapeHtml,
} from '../components/agenda.js';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];
const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

const EPIDE_REFERENCE = [
  { fecha: '04-07', titulo: 'Día Mundial de la Salud', texto: 'Promoción de hábitos saludables y prevención.' },
  { fecha: '05-31', titulo: 'Día Mundial sin Tabaco', texto: 'Concienciación sobre el consumo de tabaco.' },
  { fecha: '06-05', titulo: 'Día Mundial del Medio Ambiente', texto: 'Determinantes ambientales de la salud.' },
  { fecha: '12-01', titulo: 'Día Mundial del SIDA', texto: 'Prevención, tamizaje y acompañamiento.' },
];

function formatElapsed(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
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
  };

  const roleLabelText = isProf ? 'Panel profesional' : 'Panel estudiantil';

  container.innerHTML = `
    <div class="view-head stu-dash-head mi-agenda-head">
      <div class="stu-dash-head__title">
        <span class="eyebrow">${roleLabelText} · Mi Agenda</span>
        <h1>Tu día a día comienza aquí</h1>
      </div>
      <div class="stu-dash-head__subrow">
        <p class="stu-dash-head__sub">Organiza tus eventos, notas y recordatorios en un solo lugar.</p>
        <div class="app-consult app-consult--dash">
          <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos..." autocomplete="off" />
          <div class="app-consult__results" hidden></div>
        </div>
      </div>
    </div>

    <div class="mi-agenda-tabs" role="tablist" aria-label="Secciones de Mi Agenda">
      <button type="button" class="mi-agenda-tab is-active" data-ag-tab="agenda" role="tab" aria-selected="true">Mi Agenda</button>
      <button type="button" class="mi-agenda-tab" data-ag-tab="epide" role="tab" aria-selected="false">Calendario Epidemiológico</button>
    </div>

    <div class="mi-agenda-layout">
      <div class="mi-agenda-main">
        <section class="stu-panel mi-cal-panel" data-ag-panel="agenda">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Calendario</h2>
            <div class="mi-cal__tools">
              ${isProf ? '<span class="mi-cal__clock" data-prof-clock aria-label="Hora local del profesional">--:--:--</span>' : ''}
              <button type="button" class="mi-cal__nav" data-month="-1" aria-label="Mes anterior">‹</button>
              <strong data-cal-label></strong>
              <button type="button" class="mi-cal__nav" data-month="1" aria-label="Mes siguiente">›</button>
              <button type="button" class="btn btn--warm btn--sm" data-add-event>+ Evento</button>
            </div>
          </div>
          <div class="calc-weekdays">${WEEKDAYS.map((w) => `<span>${w}</span>`).join('')}</div>
          <div class="calc-grid" data-cal-grid></div>
          <div data-day-detail></div>
        </section>

        <section class="stu-panel mi-epide-panel" data-ag-panel="epide" hidden>
          <div class="stu-panel__head">
            <h2 class="h2-inline">Calendario Epidemiológico</h2>
            <button type="button" class="btn btn--warm btn--sm" data-add-alerta>+ Agregar alerta</button>
          </div>
          <p class="stu-hint">Consultar alertas, campañas y fechas epidemiológicas. También puedes crear tus propios eventos con el tipo «Epidemiológico».</p>
          <div data-epide-list></div>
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

    ${eventDialogMarkup({ idPrefix: 'agenda-ev', role: user.rol, title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'agenda-detail' })}
  `;

  const $ = (sel) => container.querySelector(sel);
  const $$ = (sel, root = container) => Array.from(root.querySelectorAll(sel));

  /* ---------- Diálogos ---------- */
  const refreshAgendaViews = () => {
    renderCalendar();
    renderDayDetail();
    renderEpide();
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

  /* ---------- Calendario ---------- */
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
    const offset = (first.getDay() + 6) % 7;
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
    const d = new Date(state.year, state.month + 1 + delta, 1);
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

  /* ---------- Calendario epidemiológico ---------- */
  function renderEpide() {
    const wrap = $('[data-epide-list]');
    if (!wrap) return;
    const alerts = getEvents()
      .filter((e) => e.tipo === 'Epidemiológico')
      .sort((a, b) => String(a.fecha || '').localeCompare(String(b.fecha || '')));
    wrap.innerHTML = `
      <h3 class="mi-epide__subtitle">Alertas y campañas (referencia)</h3>
      <div class="mi-epide__grid">
        ${EPIDE_REFERENCE.map((r) => `<article class="mi-epide__card">
          <span class="mi-epide__date">${escapeHtml(r.fecha)}</span>
          <div><strong>${escapeHtml(r.titulo)}</strong><p>${escapeHtml(r.texto)}</p></div>
        </article>`).join('')}
      </div>
      <h3 class="mi-epide__subtitle">Tus alertas registradas (${alerts.length})</h3>
      ${alerts.length
        ? `<ul class="agenda-compact__list">${alerts.map((e) => agendaItemMarkup(e, { compact: false })).join('')}</ul>`
        : '<p class="stu-hint">Aún no registras alertas epidemiológicas. Usa «+ Agregar alerta».</p>'}
    `;
    wrap.querySelectorAll('[data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
    }));
  }
  $('[data-add-alerta]')?.addEventListener('click', () => dialog.open({ fecha: state.selected, event: { tipo: 'Epidemiológico' } }));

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
    $('[data-note-text]').hidden = mode !== 'texto';
    $('[data-note-audio]').hidden = mode !== 'audio';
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
      $('[data-audio-record]').disabled = true;
      $('[data-audio-stop]').disabled = false;
      if (audioStatus) audioStatus.textContent = 'Grabando… pulsa «Detener» cuando termines.';
    } catch (e) {
      notify('No se pudo acceder al micrófono. Puedes simular la nota de voz.', 'info');
    }
  });

  $('[data-audio-stop]')?.addEventListener('click', () => {
    stopRecording();
    $('[data-audio-record]').disabled = false;
    $('[data-audio-stop]').disabled = true;
  });

  $('[data-audio-simular]')?.addEventListener('click', () => {
    state.pendingAudio = { simulada: true, nombre: 'Nota de voz (simulada)' };
    if (audioPreview) { audioPreview.hidden = true; audioPreview.removeAttribute('src'); }
    if (audioStatus) audioStatus.textContent = 'Nota de voz simulada lista para guardar (persistencia local).';
  });

  /* ---------- Reloj (Profesional) ---------- */
  if (isProf) {
    const profClockEl = $('[data-prof-clock]');
    const timeEl = $('[data-clock-time]');
    const dateEl = $('[data-clock-date]');
    const elapsedEl = $('[data-clock-elapsed]');
    const toggleBtn = $('[data-clock-toggle]');

    const tick = () => {
      const now = new Date();
      const clockText = now.toLocaleTimeString('es-PE', { hour12: false });
      if (profClockEl) profClockEl.textContent = clockText;
      if (timeEl) timeEl.textContent = clockText;
      if (dateEl) dateEl.textContent = prettyDate(isoOf(now));
      if (state.running) state.elapsed = state.baseElapsed + Math.floor((Date.now() - state.startTs) / 1000);
      if (elapsedEl) elapsedEl.textContent = formatElapsed(state.elapsed);
    };
    state.clockTimer = setInterval(tick, 1000);
    tick();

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
      if (toggleBtn) toggleBtn.textContent = 'Iniciar';
      tick();
    });
  }

  renderCalendar();
  renderDayDetail();
  renderEpide();
  loadNoteDraft();
  renderNotes();
  bindQuickSearch(container);

  return () => {
    if (state.clockTimer) clearInterval(state.clockTimer);
    stopRecording();
  };
}
