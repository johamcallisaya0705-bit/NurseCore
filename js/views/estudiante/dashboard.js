/* ============================================
   views/estudiante/dashboard.js
   Panel del estudiante con la estética moderna
   y limpia del perfil Profesional, manteniendo
   únicamente sus propios módulos, métricas y datos.
   ============================================ */

import {
  currentUser, getCasos, getPracticas, totalHoras, getEvaluaciones, promedioNotas,
  getFlashcards, getMood, logMood, getProfileCompletion, getEvents, upsertEvent,
} from '../../store.js';
import { notify } from '../../toast.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  eventsForDate, isHighPriority, isLowPriority,
  todayIso, formatHora, escapeHtml,
} from '../../components/agenda.js';
import { dailyChallengeMarkup, mountDailyChallenge, hashDay } from '../../components/daily-challenge.js';
import { communityFeedMarkup, createCommunityFeed } from '../../components/community-feed.js';

const CULTURA = [
  { titulo: 'Lavado de manos', texto: 'La higiene de manos puede prevenir una gran parte de las infecciones asociadas a la atención en salud.' },
  { titulo: 'Signos vitales', texto: 'La frecuencia respiratoria es uno de los signos más sensibles para detectar deterioro clínico temprano.' },
  { titulo: 'Seguridad del paciente', texto: 'Identificar correctamente al paciente (al menos dos identificadores) reduce errores de medicación y procedimientos.' },
  { titulo: 'Hidratación', texto: 'La valoración hídrica incluye ingesta, egresos, peso y signos clínicos, no solo la sed.' },
  { titulo: 'Sueño y aprendizaje', texto: 'Dormir bien consolida la memoria: estudiar y descansar mejora la retención más que estudiar sin pausa.' },
];

const MOTIVATIONAL = [
  'Cada pequeño avance cuenta. Hoy también estás construyendo tu futuro profesional.',
  'Estudiar enfermería es aprender a cuidar con ciencia y humanidad.',
  'No tienes que saberlo todo hoy; tienes que seguir aprendiendo.',
  'Tu esfuerzo de hoy será la seguridad de un paciente mañana.',
  'Respira, enfócate en un paso a la vez. Vas bien.',
];

const MOOD_FACES = [
  { key: 'muy-mal', emoji: '😞', label: 'Muy mal', bg: '#fde8e8', fg: '#dc2626', match: ['😞', '😢'] },
  { key: 'mal', emoji: '🙁', label: 'Mal', bg: '#ffedd5', fg: '#ea580c', match: ['🙁', '😟', '😴'] },
  { key: 'neutral', emoji: '😐', label: 'Neutral', bg: '#fef3c7', fg: '#ca8a04', match: ['😐'] },
  { key: 'bien', emoji: '😊', label: 'Bien', bg: '#dcfce7', fg: '#16a34a', match: ['😊', '🙂'] },
  { key: 'excelente', emoji: '😁', label: 'Excelente', bg: '#d1fae5', fg: '#059669', match: ['😁', '😄'] },
];

function findMoodFace(emoji) {
  if (!emoji) return null;
  return MOOD_FACES.find((m) => m.emoji === emoji || m.match.includes(emoji)) || null;
}

function formatCurrentDateChip() {
  const now = new Date();
  const weekday = now.toLocaleDateString('es-PE', { weekday: 'short' }).replace(/\.$/, '');
  const day = now.getDate();
  const month = now.toLocaleDateString('es-PE', { month: 'short' }).replace(/\.$/, '');
  const year = now.getFullYear();
  const cap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${cap}, ${day} de ${month}. de ${year}`;
}

export function render(container) {
  const user = currentUser();
  if (!user) return () => {};

  const today = todayIso();
  const firstName = (user.nombre || 'Estudiante').trim().split(/\s+/)[0];
  const dayIndex = hashDay(today);
  const culture = CULTURA[dayIndex % CULTURA.length];
  const quote = MOTIVATIONAL[dayIndex % MOTIVATIONAL.length];
  const completion = getProfileCompletion();

  const casos = getCasos();
  const practicas = getPracticas();
  const evaluaciones = getEvaluaciones();
  const flashcards = getFlashcards();
  const horas = totalHoras();
  const prom = promedioNotas();
  const fcTotal = flashcards.length;
  const fcDone = flashcards.filter((c) => c.estudiada || (Number(c.repasos) || 0) > 0).length;

  const todayMood = getMood().find((e) => e.fecha === today) || null;
  const activeFace = findMoodFace(todayMood?.emoji);

  function renderAgendaCompact() {
    const events = eventsForDate(today)
      .slice()
      .sort((a, b) => String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')));
    const prio = events.filter(isHighPriority);
    const sec = events.filter(isLowPriority);
    const showSec = container.__showSecAgenda === true;
    const visible = (prio.length ? (showSec ? events : prio) : events).slice(0, 5);

    if (!events.length) {
      return `
        <div class="pro-empty">
          <p>No tienes tareas para hoy.</p>
          <button type="button" class="btn btn--ghost btn--sm" data-stu-add-inline>+ Agregar evento</button>
        </div>`;
    }

    return `
      <ul class="pro-tl-list">
        ${visible.map((ev) => {
          const done = !!ev.completado;
          return `
            <li class="pro-tl-item${done ? ' is-done' : ''}">
              <span class="pro-tl-dot" aria-hidden="true"></span>
              <span class="pro-tl-time">${escapeHtml(formatHora(ev.hora) || '—')}</span>
              <button type="button" class="pro-tl-title" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.titulo || 'Actividad')}</button>
              <button type="button" class="pro-tl-check${done ? ' is-checked' : ''}" data-toggle-event="${escapeHtml(ev.id)}" aria-pressed="${done}" aria-label="${done ? 'Marcar como pendiente' : 'Marcar como completado'}">
                ${done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>' : ''}
              </button>
            </li>`;
        }).join('')}
      </ul>
      ${prio.length && sec.length ? `
        <button type="button" class="pro-card__link pro-card__link-btn stu-agenda-sec-btn" id="agenda-toggle-sec">
          ${showSec ? 'Ocultar' : 'Ver'} secundarias (${sec.length})
        </button>` : ''}
    `;
  }

  container.innerHTML = `
    <div class="pro-dash stu-pro-dash">
      <!-- Encabezado -->
      <header class="pro-dash-head">
        <div class="pro-dash-head__greet">
          <h1>¡Hola, ${escapeHtml(firstName)}! <span aria-hidden="true">👋</span></h1>
          <p>Tu progreso, tu agenda y tu bienestar en un solo lugar.</p>
        </div>

        <div class="pro-dash-head__meta">
          <div class="pro-meta-pill pro-meta-pill--date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
            <span>${escapeHtml(formatCurrentDateChip())}</span>
          </div>
        </div>
      </header>

      <!-- 4 Tarjetas KPI del Estudiante -->
      <section class="pro-kpi-row" aria-label="Métricas de estudio">
        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3.5 3.5-2.3-2.3Z"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val">${casos.length}/10</strong>
            <span class="pro-kpi-card__label">Casos clínicos</span>
          </div>
        </article>

        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.6 2.6"/><path d="M9.5 2.5h5M12 2.5v3.5"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val">${horas} h</strong>
            <span class="pro-kpi-card__label">Prácticas (${practicas.length} reg.)</span>
          </div>
        </article>

        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val">${fcDone}/${fcTotal || 0}</strong>
            <span class="pro-kpi-card__label">Guías y biblioteca</span>
          </div>
        </article>

        <article class="pro-kpi-card pro-kpi-card--accent">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val">${prom == null ? `${evaluaciones.length} reg.` : prom.toFixed(1)}</strong>
            <span class="pro-kpi-card__label">Evaluaciones (${evaluaciones.length})</span>
          </div>
        </article>
      </section>

      <!-- Fila central: 3 columnas (Mi agenda de hoy | Reto del día | Cultura general) -->
      <section class="pro-row-3">
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
              </span>
              <h2>Mi agenda de hoy</h2>
            </div>
            <div class="pro-card__head-actions">
              <button type="button" class="pro-mini-add" id="agenda-add-btn" title="Agregar evento">+</button>
              <a href="#/mi-agenda" class="pro-card__link">Ver agenda →</a>
            </div>
          </div>

          <div id="agenda-compact-wrap">${renderAgendaCompact()}</div>
        </article>

        <article class="pro-card stu-pro-challenge">
          ${dailyChallengeMarkup({ today, idPrefix: 'stu-daily' })}
        </article>

        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
              </span>
              <h2>Cultura general</h2>
            </div>
            <button type="button" class="pro-card__link pro-card__link-btn" id="culture-next">Otro dato</button>
          </div>
          <p class="stu-hint" style="margin:0;">¿Sabías qué...?</p>
          <div class="culture-card stu-culture-box" id="culture-card">
            <strong>${escapeHtml(culture.titulo)}</strong>
            <p>${escapeHtml(culture.texto)}</p>
          </div>
        </article>
      </section>

      <!-- Fila media: 2 columnas (State of mind | Completa tu perfil) -->
      <section class="pro-row-2">
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20c-4-2-7-5.5-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5c0 4-3 7.5-7 9.5Z"/></svg>
              </span>
              <h2>State of mind</h2>
            </div>
            <a href="#/estado-animo" class="pro-card__link">Ver historial →</a>
          </div>

          <div class="pro-mood-layout">
            <div class="pro-mood-picker-col">
              <p class="pro-mood-question">¿Cómo te sientes hoy?</p>
              <div class="pro-mood-faces" role="radiogroup" aria-label="Estado de ánimo de hoy">
                ${MOOD_FACES.map((m) => {
                  const isSel = activeFace?.key === m.key;
                  return `
                    <button type="button" class="pro-mood-face${isSel ? ' is-active' : ''}" data-mood-key="${m.key}" data-mood-emoji="${m.emoji}" aria-pressed="${isSel}">
                      <span class="pro-mood-face__circle" style="--mood-bg:${m.bg};--mood-fg:${m.fg}">${m.emoji}</span>
                      <small>${m.label}</small>
                    </button>`;
                }).join('')}
              </div>
            </div>

            <div class="pro-mood-note-col">
              <div class="pro-mood-note-box" data-mood-note-view>
                <p data-mood-note-text>${todayMood?.nota ? escapeHtml(todayMood.nota) : `“${escapeHtml(quote)}”`}</p>
                <button type="button" class="pro-mood-edit-btn" data-mood-note-edit aria-label="Editar nota del día" title="Editar nota">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </button>
              </div>
              <div class="pro-mood-note-editor" data-mood-note-editor hidden>
                <textarea id="pro-mood-note-input" rows="2" placeholder="Escribe cómo va tu día de estudio...">${escapeHtml(todayMood?.nota || '')}</textarea>
                <div class="pro-mood-note-actions">
                  <button type="button" class="btn btn--ghost btn--sm" data-mood-note-cancel>Cancelar</button>
                  <button type="button" class="btn btn--primary btn--sm" data-mood-note-save>Guardar</button>
                </div>
              </div>
            </div>
          </div>
        </article>

        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
              </span>
              <h2>Completa tu perfil</h2>
            </div>
            <strong class="profile-pct">${completion.percent}%</strong>
          </div>
          <div class="study-progress__bar" role="progressbar" aria-valuenow="${completion.percent}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${completion.percent}%"></span></div>
          <p class="stu-hint" style="margin:0;">${completion.done}/${completion.total} datos completados.</p>
          ${completion.missing.length ? `<ul class="profile-missing">${completion.missing.slice(0, 4).map((m) => `<li>${escapeHtml(m.label)}</li>`).join('')}</ul>` : '<p class="profile-done">¡Perfil completo! 🎉</p>'}
          <p class="promo-note" style="margin:0;"><strong>Beneficio:</strong> completa tu perfil para recibir promociones y recomendaciones personalizadas.</p>
          <a href="#/cuenta" class="btn btn--primary btn--sm" style="align-self:flex-start;">Completar mi perfil</a>
        </article>
      </section>

      <!-- Fila inferior: Noticias de la comunidad -->
      <section class="pro-card">
        <div class="pro-card__head">
          <div class="pro-card__title">
            <span class="pro-card__title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </span>
            <h2>Noticias de la comunidad</h2>
          </div>
          <span class="stu-hint">Más apoyadas por la comunidad</span>
        </div>
        ${communityFeedMarkup()}
      </section>
    </div>

    ${eventDialogMarkup({ idPrefix: 'stu-ev', role: 'estudiante', title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'stu-detail' })}
  `;

  const $ = (sel) => container.querySelector(sel);
  const agendaWrap = $('#agenda-compact-wrap');
  const rerenderAgenda = () => {
    if (agendaWrap) { agendaWrap.innerHTML = renderAgendaCompact(); bindAgendaList(); }
  };

  function bindAgendaList() {
    container.querySelector('#agenda-toggle-sec')?.addEventListener('click', () => {
      container.__showSecAgenda = !container.__showSecAgenda;
      rerenderAgenda();
    });
    container.querySelector('[data-stu-add-inline]')?.addEventListener('click', () => dialog.open({ fecha: today }));
    container.querySelectorAll('#agenda-compact-wrap [data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
    }));
    container.querySelectorAll('#agenda-compact-wrap [data-toggle-event]').forEach((btn) => btn.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === btn.getAttribute('data-toggle-event'));
      if (!ev) return;
      upsertEvent({ ...ev, completado: !ev.completado });
      rerenderAgenda();
    }));
  }
  bindAgendaList();

  const dialog = createEventDialog({
    root: container,
    idPrefix: 'stu-ev',
    role: 'estudiante',
    onSaved: rerenderAgenda,
    onDeleted: rerenderAgenda,
  });
  const detail = createEventDetail({
    root: container,
    idPrefix: 'stu-detail',
    onEdit: (ev) => dialog.open({ event: ev }),
    onDelete: rerenderAgenda,
  });
  container.querySelector('#agenda-add-btn')?.addEventListener('click', () => dialog.open({ fecha: today }));

  /* State of mind: 5 caritas + nota editable */
  let currentMoodEmoji = activeFace?.emoji || todayMood?.emoji || '😊';
  let currentMoodNote = todayMood?.nota || '';

  container.querySelectorAll('.pro-mood-face').forEach((btn) => {
    btn.addEventListener('click', () => {
      const emoji = btn.getAttribute('data-mood-emoji');
      if (!emoji) return;
      currentMoodEmoji = emoji;
      logMood({ fecha: today, emoji, nota: currentMoodNote });
      container.querySelectorAll('.pro-mood-face').forEach((b) => {
        const activeBtn = b === btn;
        b.classList.toggle('is-active', activeBtn);
        b.setAttribute('aria-pressed', activeBtn ? 'true' : 'false');
      });
      notify('Estado de ánimo guardado.', 'ok');
    });
  });

  const noteView = $('[data-mood-note-view]');
  const noteEditor = $('[data-mood-note-editor]');
  const noteInput = $('#pro-mood-note-input');
  const noteText = $('[data-mood-note-text]');

  $('[data-mood-note-edit]')?.addEventListener('click', () => {
    if (noteView) noteView.hidden = true;
    if (noteEditor) noteEditor.hidden = false;
    noteInput?.focus();
  });
  $('[data-mood-note-cancel]')?.addEventListener('click', () => {
    if (noteEditor) noteEditor.hidden = true;
    if (noteView) noteView.hidden = false;
  });
  $('[data-mood-note-save]')?.addEventListener('click', () => {
    const val = String(noteInput?.value || '').trim();
    currentMoodNote = val;
    logMood({ fecha: today, emoji: currentMoodEmoji, nota: val });
    if (noteText) noteText.textContent = val || `“${quote}”`;
    if (noteEditor) noteEditor.hidden = true;
    if (noteView) noteView.hidden = false;
    notify('Nota del día guardada.', 'ok');
  });

  mountDailyChallenge({ root: container, today });
  const community = createCommunityFeed({ root: container, user });

  let cultureIndex = dayIndex % CULTURA.length;
  container.querySelector('#culture-next')?.addEventListener('click', () => {
    cultureIndex = (cultureIndex + 1) % CULTURA.length;
    const c = CULTURA[cultureIndex];
    const card = container.querySelector('#culture-card');
    if (card) card.innerHTML = `<strong>${escapeHtml(c.titulo)}</strong><p>${escapeHtml(c.texto)}</p>`;
  });

  return () => community.destroy();
}
