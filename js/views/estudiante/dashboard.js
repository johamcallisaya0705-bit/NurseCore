/* ============================================
   views/estudiante/dashboard.js
   Panel del estudiante (v2 - layout 3 filas)
   Fila 1: Estudios | Agenda (hoy/prioritaria)
   Fila 2: Reto del día | Cultura general | State of mind
   Fila 3: Noticias comunidad | Completa tu perfil
   La agenda usa el núcleo compartido de «Mi Agenda».
   ============================================ */

import {
  currentUser, getCasos, getPracticas, totalHoras, getEvaluaciones, promedioNotas,
  getFlashcards, getMood, getProfileCompletion, getEvents,
} from '../../store.js';
import { bindQuickSearch } from '../../router.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  agendaItemMarkup, eventsForDate, isHighPriority, isLowPriority,
  todayIso, prettyDate, escapeHtml,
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
const moodLabel = (emoji) => ({
  '😄': 'Genial', 'genial': 'Genial',
  '🙂': 'Bien', 'bien': 'Bien',
  '😊': 'Bien',
  '😐': 'Neutro', 'neutro': 'Neutro',
  '😟': 'Estresado', 'estres': 'Estresado', '😰': 'Estresado',
  '😢': 'Triste', 'triste': 'Triste',
  '😴': 'Agotado', 'agotado': 'Agotado', '😵': 'Agotado',
})[emoji] || 'Sin registro';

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
  const estudios = [
    { label: 'Casos clínicos', value: Math.min(100, Math.round((casos.length / 10) * 100)), detail: `${casos.length}/10` },
    { label: 'Prácticas (horas)', value: Math.min(100, Math.round((horas / 100) * 100)), detail: `${horas}/100 h` },
    { label: 'Flashcards repasadas', value: fcTotal ? Math.round((fcDone / fcTotal) * 100) : 0, detail: `${fcDone}/${fcTotal || 0}` },
    { label: 'Evaluaciones', value: Math.min(100, Math.round((evaluaciones.length / 5) * 100)), detail: prom == null ? `${evaluaciones.length} reg.` : `Prom. ${prom.toFixed(1)}` },
  ];

  const todayMood = getMood().find((e) => e.fecha === today) || null;

  function renderAgendaCompact() {
    const events = eventsForDate(today);
    const prio = events.filter(isHighPriority);
    const sec = events.filter(isLowPriority);
    const showSec = container.__showSecAgenda === true;
    const list = (arr) => arr.map((e) => agendaItemMarkup(e)).join('');

    return `
      <div class="agenda-compact">
        <div class="agenda-compact__top">
          <p class="agenda-compact__date">Hoy · ${escapeHtml(prettyDate(today))}</p>
        </div>
        ${prio.length ? `<p class="agenda-group__label agenda-group__label--prio">Prioritarias de hoy</p><ul class="agenda-compact__list">${list(prio)}</ul>` : ''}
        ${sec.length ? `
          <button type="button" class="stu-inline-link" id="agenda-toggle-sec">${showSec ? 'Ocultar' : 'Ver'} secundarias (${sec.length})</button>
          ${showSec ? `<ul class="agenda-compact__list">${list(sec)}</ul>` : ''}` : ''}
        ${!events.length ? '<p class="stu-hint">No tienes tareas para hoy. Usa <strong>+</strong> para agregar una.</p>' : ''}
      </div>`;
  }

  container.innerHTML = `
    <div class="view-head stu-dash-head">
      <div class="stu-dash-head__title">
        <span class="eyebrow">Panel estudiantil</span>
        <h1>Hola, ${escapeHtml(firstName)}</h1>
      </div>
      <div class="stu-dash-head__subrow">
        <p class="stu-dash-head__sub">Tu progreso, tu agenda y tu bienestar en un solo lugar.</p>
        <div class="app-consult app-consult--dash">
          <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos..." autocomplete="off" />
          <div class="app-consult__results" hidden></div>
        </div>
      </div>
    </div>

    <div class="stu-dash-grid-v2">
      <section class="stu-panel stu-card-estudios">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Estudios</h2>
          <span class="stu-hint">Progreso por módulo</span>
        </div>
        <div class="study-progress">
          ${estudios.map((s) => `
            <div class="study-progress__row">
              <div class="study-progress__meta"><span>${escapeHtml(s.label)}</span><strong>${s.value}%</strong></div>
              <div class="study-progress__bar" role="progressbar" aria-valuenow="${s.value}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${s.value}%"></span></div>
              <small class="study-progress__detail">${escapeHtml(s.detail)}</small>
            </div>`).join('')}
        </div>
      </section>

      <section class="stu-panel stu-card-agenda">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Agenda</h2>
          <button type="button" class="btn btn--ghost btn--sm agenda-add-btn" id="agenda-add-btn" title="Agregar evento">+ Agregar evento</button>
        </div>
        <div id="agenda-compact-wrap">${renderAgendaCompact()}</div>
        <a href="#/mi-agenda" class="stu-inline-link stu-card__more">Abrir Mi Agenda →</a>
      </section>

      <section class="stu-panel stu-card-problem">
        ${dailyChallengeMarkup({ today, idPrefix: 'stu-daily' })}
      </section>

      <section class="stu-panel stu-card-culture">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Cultura general</h2>
          <button type="button" class="stu-inline-link" id="culture-next">Otro dato</button>
        </div>
        <p class="stu-hint">¿Sabías qué...?</p>
        <div class="culture-card" id="culture-card">
          <strong>${escapeHtml(culture.titulo)}</strong>
          <p>${escapeHtml(culture.texto)}</p>
        </div>
      </section>

      <section class="stu-panel stu-card-mood">
        <div class="stu-panel__head">
          <h2 class="h2-inline">State of mind</h2>
          <a href="#/estado-animo" class="stu-inline-link">Ver más</a>
        </div>
        <div class="mood-mini">
          <div class="mood-mini__state">
            <span class="mood-mini__emoji">${todayMood ? escapeHtml(todayMood.emoji || '🙂') : '😊'}</span>
            <div>
              <strong>${todayMood ? escapeHtml(moodLabel(todayMood.emoji)) : '¿Cómo te sientes hoy?'}</strong>
              <small>${todayMood ? 'Registrado hoy' : 'Aún no registras tu estado de hoy.'}</small>
            </div>
          </div>
          <p class="mood-mini__quote">“${escapeHtml(quote)}”</p>
          <a href="#/estado-animo" class="btn btn--ghost btn--sm">Registrar estado de ánimo</a>
        </div>
      </section>

      <section class="stu-panel stu-card-news">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Noticias de la comunidad</h2>
          <span class="stu-hint">Más apoyadas por la comunidad</span>
        </div>
        ${communityFeedMarkup()}
      </section>

      <section class="stu-panel stu-card-profile">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Completa tu perfil</h2>
          <strong class="profile-pct">${completion.percent}%</strong>
        </div>
        <div class="study-progress__bar" role="progressbar" aria-valuenow="${completion.percent}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${completion.percent}%"></span></div>
        <p class="stu-hint">${completion.done}/${completion.total} datos completados.</p>
        ${completion.missing.length ? `<ul class="profile-missing">${completion.missing.slice(0, 4).map((m) => `<li>${escapeHtml(m.label)}</li>`).join('')}</ul>` : '<p class="profile-done">¡Perfil completo! 🎉</p>'}
        <p class="promo-note"><strong>Beneficio:</strong> completa tu perfil para recibir promociones y recomendaciones personalizadas.</p>
        <a href="#/cuenta" class="btn btn--primary btn--sm">Completar mi perfil</a>
      </section>
    </div>

    ${eventDialogMarkup({ idPrefix: 'stu-ev', role: 'estudiante', title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'stu-detail' })}
  `;

  const agendaWrap = container.querySelector('#agenda-compact-wrap');
  const rerenderAgenda = () => {
    if (agendaWrap) { agendaWrap.innerHTML = renderAgendaCompact(); bindAgendaList(); }
  };
  function bindAgendaList() {
    container.querySelector('#agenda-toggle-sec')?.addEventListener('click', () => {
      container.__showSecAgenda = !container.__showSecAgenda;
      rerenderAgenda();
    });
    container.querySelectorAll('#agenda-compact-wrap [data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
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

  mountDailyChallenge({ root: container, today });
  const community = createCommunityFeed({ root: container, user });

  let cultureIndex = dayIndex % CULTURA.length;
  container.querySelector('#culture-next')?.addEventListener('click', () => {
    cultureIndex = (cultureIndex + 1) % CULTURA.length;
    const c = CULTURA[cultureIndex];
    const card = container.querySelector('#culture-card');
    if (card) card.innerHTML = `<strong>${escapeHtml(c.titulo)}</strong><p>${escapeHtml(c.texto)}</p>`;
  });

  bindQuickSearch(container);

  return () => community.destroy();
}
