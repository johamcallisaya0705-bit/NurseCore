/* ============================================
   views/dashboard.js
   Panel del profesional (nuevo layout 3 filas,
   misma línea visual del Panel Estudiante):
   Fila 1: Paciente por atender | Mi agenda
   Fila 2: Reto del día | Gráfico semanal | State of mind
   Fila 3: Noticias de la comunidad | Cosas secundarias
   ============================================ */

import {
  currentUser, getPatients, getVitalsForPatient,
  getMood, getEvents, getClinicalRecords, logMood,
} from '../store.js';
import { bindQuickSearch } from '../router.js';
import { notify } from '../toast.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  agendaItemMarkup, eventsForDate, isHighPriority, isLowPriority,
  todayIso, isoOf, prettyDate, formatHora, normPriority,
  prioridadLabel, escapeHtml,
} from '../components/agenda.js';
import { dailyChallengeMarkup, mountDailyChallenge, hashDay } from '../components/daily-challenge.js';
import { communityFeedMarkup, createCommunityFeed } from '../components/community-feed.js';

const WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MOTIVATIONAL = [
  'Cada pequeño avance cuenta. Hoy también estás construyendo tu futuro profesional.',
  'Estudiar enfermería es aprender a cuidar con ciencia y humanidad.',
  'No tienes que saberlo todo hoy; tienes que seguir aprendiendo.',
  'Tu esfuerzo de hoy será la seguridad de un paciente mañana.',
  'Respira, enfócate en un paso a la vez. Vas bien.',
];
const MOOD_OPTIONS = [
  { emoji: '😄', label: 'Genial' },
  { emoji: '🙂', label: 'Bien' },
  { emoji: '😐', label: 'Neutro' },
  { emoji: '😟', label: 'Estresado' },
  { emoji: '😢', label: 'Triste' },
  { emoji: '😴', label: 'Agotado' },
];
const moodLabel = (emoji) => MOOD_OPTIONS.find((m) => m.emoji === emoji)?.label || 'Sin registro';

function patientFullName(p) {
  return [p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ').trim() || 'Paciente';
}

function patientPriority(p, highIds) {
  const known = ['baja', 'media', 'alta', 'critica'];
  if (known.includes(p.prioridad)) return p.prioridad;
  if (highIds.has(p.id)) return 'alta';
  const text = `${p.diagnosticoMedico || ''} ${p.diagnosticoEnfermeria || ''} ${p.observaciones || ''}`.toLowerCase();
  if (/cr[ií]tic|urg|emerg|inestable|alerta/i.test(text)) return 'critica';
  if (/riesgo|dolor|fiebre|disfunci/i.test(text)) return 'alta';
  return 'media';
}

export function render(container) {
  const user = currentUser();
  if (!user) return () => {};

  const today = todayIso();
  const firstName = (user.nombre || 'Profesional').trim().split(/\s+/)[0];
  const patients = getPatients();
  const active = patients.filter((p) => !String(p.fechaEgreso || '').trim());
  const toAttend = (active.length ? active : patients).slice(0, 4);

  const highEvents = eventsForDate(today).filter(isHighPriority);
  const lowEvents = eventsForDate(today).filter(isLowPriority);
  const reminders = getClinicalRecords().filter((r) => r.tipo === 'recordatorio').slice(0, 4);
  const todayMood = getMood().find((e) => e.fecha === today) || null;
  const quote = MOTIVATIONAL[hashDay(today) % MOTIVATIONAL.length];

  const highIds = new Set();
  getEvents().filter(isHighPriority).forEach((e) => { if (e.pacienteId) highIds.add(e.pacienteId); });

  /* Gráfico semanal: barra por día con color de la prioridad más alta. */
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const rank = { baja: 0, media: 1, alta: 2, critica: 3 };
  const week = WEEK.map((label, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    const evs = eventsForDate(isoOf(day));
    const top = evs.reduce((acc, e) => (rank[normPriority(e.prioridad)] > rank[acc] ? normPriority(e.prioridad) : acc), 'baja');
    return { label, iso: isoOf(day), count: evs.length, priority: evs.length ? top : 'baja', high: evs.filter(isHighPriority).length };
  });
  const maxCount = Math.max(1, ...week.map((d) => d.count));
  const totalWeek = week.reduce((s, d) => s + d.count, 0);
  const highWeek = week.reduce((s, d) => s + d.high, 0);

  container.innerHTML = `
    <div class="view-head stu-dash-head prof-dash-head">
      <div class="stu-dash-head__title">
        <span class="eyebrow">Panel profesional</span>
        <h1>Hola, ${escapeHtml(firstName)}</h1>
      </div>
      <div class="stu-dash-head__subrow">
        <p class="stu-dash-head__sub">Tus pacientes, tu agenda y tu bienestar en un solo lugar.</p>
        <div class="app-consult app-consult--dash">
          <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="quick-search" type="search" placeholder="Consulta rápida: NANDA, NIC, fármacos, procedimientos..." autocomplete="off" />
          <div class="app-consult__results" hidden></div>
        </div>
      </div>
    </div>

    <div class="stu-dash-grid-v2 prof-dash-grid">
      <section class="stu-panel prof-card-patients">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Paciente por atender</h2>
          <span class="stu-hint">${active.length || patients.length ? 'Pendientes y próximos' : 'Sin pacientes registrados'}</span>
        </div>
        ${toAttend.length ? `
          <ul class="patient-list">
            ${toAttend.map((p) => {
              const pr = patientPriority(p, highIds);
              return `<li>
                <button type="button" class="patient-item" data-patient="${escapeHtml(p.id)}">
                  <span class="patient-prio patient-prio--${pr}" aria-label="Prioridad ${escapeHtml(prioridadLabel(pr))}"></span>
                  <span class="patient-item__body">
                    <strong>${escapeHtml(patientFullName(p))}</strong>
                    <small>HC ${escapeHtml(p.hc || '—')} · ${escapeHtml(p.cama || '—')}</small>
                  </span>
                  <span class="patient-item__meta">
                    <small>${escapeHtml(p.servicio || 'Atención')}</small>
                    <span class="stu-inline-link">Ver ficha</span>
                  </span>
                </button>
              </li>`;
            }).join('')}
          </ul>` : '<p class="stu-hint">Registra pacientes en «Pacientes y controles» para verlos aquí.</p>'}
        <a href="#/signos-vitales" class="stu-inline-link prof-card__more">Ver todos los pacientes →</a>
      </section>

      <section class="stu-panel prof-card-agenda">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Mi agenda</h2>
          <button type="button" class="btn btn--ghost btn--sm agenda-add-btn" data-prof-add>+ Agregar evento</button>
        </div>
        <div data-prof-agenda>
          <p class="agenda-compact__date">Hoy · ${escapeHtml(prettyDate(today))}</p>
          ${highEvents.length
            ? `<p class="agenda-group__label agenda-group__label--prio">Prioritarias de hoy</p>
               <ul class="agenda-compact__list">${highEvents.map((e) => agendaItemMarkup(e)).join('')}</ul>`
            : '<p class="stu-hint">No tienes tareas prioritarias para hoy. Usa «+ Agregar evento» para crear una.</p>'}
        </div>
        <a href="#/mi-agenda" class="stu-inline-link prof-card__more">Abrir Mi Agenda →</a>
      </section>

      <section class="stu-panel prof-card-problem">
        ${dailyChallengeMarkup({ today, idPrefix: 'prof-daily' })}
      </section>

      <section class="stu-panel prof-card-chart">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Actividad semanal</h2>
          <span class="stu-hint">${totalWeek} eventos · ${highWeek} prioritarios</span>
        </div>
        <div class="week-chart">
          ${week.map((d) => `
            <div class="week-chart__col">
              <div class="week-chart__track">
                <div class="week-chart__bar week-chart__bar--${d.priority}" style="height:${d.count ? Math.max(14, Math.round((d.count / maxCount) * 100)) : 3}%" title="${d.count} eventos"></div>
              </div>
              <span>${d.label}</span>
              <small>${d.count}</small>
            </div>`).join('')}
        </div>
      </section>

      <section class="stu-panel prof-card-mood">
        <div class="stu-panel__head">
          <h2 class="h2-inline">State of mind</h2>
          <a href="#/estado-animo" class="stu-inline-link">Ver más</a>
        </div>
        <div class="mood-mini" data-mood-mini>
          <div class="mood-mini__state">
            <span class="mood-mini__emoji" data-mood-emoji>${todayMood ? escapeHtml(todayMood.emoji || '🙂') : '😊'}</span>
            <div>
              <strong data-mood-title>${todayMood ? escapeHtml(moodLabel(todayMood.emoji)) : '¿Cómo te sientes hoy?'}</strong>
              <small data-mood-sub>${todayMood ? 'Registrado hoy' : 'Aún no registras tu estado de hoy.'}</small>
            </div>
          </div>
          <p class="mood-mini__quote">“${escapeHtml(quote)}”</p>
          <div class="mood-mini__picker" data-mood-picker hidden>
            ${MOOD_OPTIONS.map((m) => `
              <button type="button" class="mood-mini__option${todayMood?.emoji === m.emoji ? ' is-active' : ''}" data-mood-choice="${m.emoji}" title="${m.label}" aria-label="${m.label}">
                <span>${m.emoji}</span><small>${m.label}</small>
              </button>`).join('')}
            <button type="button" class="btn btn--primary btn--sm" data-mood-save disabled>Guardar estado</button>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" data-mood-toggle>${todayMood ? 'Cambiar estado de ánimo' : 'Registrar estado de ánimo'}</button>
        </div>
      </section>

      <section class="stu-panel prof-card-news">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Noticias de la comunidad</h2>
          <span class="stu-hint">Más apoyadas por la comunidad</span>
        </div>
        ${communityFeedMarkup()}
      </section>

      <section class="stu-panel prof-card-secondary">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Cosas secundarias</h2>
          <a href="#/recordatorios" class="stu-inline-link">Recordatorios</a>
        </div>
        <p class="stu-hint">Pendientes de menor prioridad, fuera de tu agenda principal.</p>
        ${lowEvents.length || reminders.length ? `
          <ul class="secondary-list">
            ${lowEvents.map((e) => `
              <li class="secondary-item" data-open-event="${escapeHtml(e.id)}">
                <span class="secondary-item__tag">Agenda</span>
                <div><strong>${escapeHtml(e.titulo)}</strong><small>${escapeHtml(formatHora(e.hora))} · ${escapeHtml(e.lugar || 'Sin lugar')}</small></div>
                <span class="agenda-prio agenda-prio--${normPriority(e.prioridad)}">${escapeHtml(prioridadLabel(e.prioridad))}</span>
              </li>`).join('')}
            ${reminders.map((r) => `
              <li class="secondary-item">
                <span class="secondary-item__tag">Recordatorio</span>
                <div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')} ${escapeHtml(r.datos?.hora || '')}</small></div>
              </li>`).join('')}
          </ul>` : '<p class="stu-hint">Sin pendientes secundarios por ahora.</p>'}
      </section>
    </div>

    ${eventDialogMarkup({ idPrefix: 'prof-ev', role: 'profesional', title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'prof-detail' })}

    <div class="modal-overlay" id="prof-patient-modal" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 id="prof-patient-title">Ficha del paciente</h2>
          <button type="button" class="modal__close" data-patient-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" id="prof-patient-body"></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-patient-close>Cerrar</button>
          <a href="#/signos-vitales" class="btn btn--primary" data-patient-open>Abrir en Pacientes y controles</a>
        </div>
      </div>
    </div>
  `;

  const $ = (sel) => container.querySelector(sel);

  /* Agenda compacta: se vuelve a leer del store tras cada cambio. */
  const agendaWrap = $('[data-prof-agenda]');
  function renderCompactAgenda() {
    if (!agendaWrap) return;
    const highs = eventsForDate(today).filter(isHighPriority);
    agendaWrap.innerHTML = `
      <p class="agenda-compact__date">Hoy · ${escapeHtml(prettyDate(today))}</p>
      ${highs.length
        ? `<p class="agenda-group__label agenda-group__label--prio">Prioritarias de hoy</p>
           <ul class="agenda-compact__list">${highs.map((e) => agendaItemMarkup(e)).join('')}</ul>`
        : '<p class="stu-hint">No tienes tareas prioritarias para hoy. Usa «+ Agregar evento» para crear una.</p>'}`;
    bindCompactAgenda();
  }
  function bindCompactAgenda() {
    agendaWrap.querySelectorAll('[data-open-event]').forEach((el) => el.addEventListener('click', () => {
      const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
      if (ev) detail.open(ev);
    }));
  }
  bindCompactAgenda();

  const dialog = createEventDialog({
    root: container,
    idPrefix: 'prof-ev',
    role: 'profesional',
    onSaved: renderCompactAgenda,
    onDeleted: renderCompactAgenda,
  });
  const detail = createEventDetail({
    root: container,
    idPrefix: 'prof-detail',
    onEdit: (ev) => dialog.open({ event: ev }),
    onDelete: renderCompactAgenda,
  });
  $('[data-prof-add]')?.addEventListener('click', () => dialog.open({ fecha: today }));

  container.querySelectorAll('.prof-card-secondary [data-open-event]').forEach((el) => el.addEventListener('click', () => {
    const ev = getEvents().find((e) => e.id === el.getAttribute('data-open-event'));
    if (ev) detail.open(ev);
  }));

  /* Ficha rápida del paciente. */
  const patientModal = $('#prof-patient-modal');
  let patientId = null;
  container.querySelectorAll('[data-patient]').forEach((btn) => btn.addEventListener('click', () => {
    const p = getPatients().find((x) => x.id === btn.getAttribute('data-patient'));
    if (!p) return;
    patientId = p.id;
    const vital = getVitalsForPatient(p.id)[0];
    $('#prof-patient-title').textContent = patientFullName(p);
    $('#prof-patient-body').innerHTML = `
      <dl class="stu-academic">
        <dt>Historia clínica</dt><dd>${escapeHtml(p.hc || '—')}</dd>
        <dt>Cama / habitación</dt><dd>${escapeHtml(p.cama || '—')}</dd>
        <dt>Servicio</dt><dd>${escapeHtml(p.servicio || '—')}</dd>
        <dt>Prioridad</dt><dd><span class="agenda-prio agenda-prio--${patientPriority(p, highIds)}">${escapeHtml(prioridadLabel(patientPriority(p, highIds)))}</span></dd>
        <dt>Diagnóstico médico</dt><dd>${escapeHtml(p.diagnosticoMedico || '—')}</dd>
        <dt>Diagnóstico de enfermería</dt><dd>${escapeHtml(p.diagnosticoEnfermeria || '—')}</dd>
        <dt>Alergias</dt><dd>${escapeHtml(p.alergias || '—')}</dd>
        <dt>Últimos signos</dt><dd>${vital ? escapeHtml(`${vital.fecha || ''} ${vital.hora || ''} · FC ${vital.fc ?? '—'} · PA ${vital.pa || '—'}`.trim()) : 'Sin controles registrados.'}</dd>
      </dl>`;
    patientModal.hidden = false;
  }));
  patientModal?.querySelectorAll('[data-patient-close]').forEach((b) => b.addEventListener('click', () => { patientModal.hidden = true; patientId = null; }));
  patientModal?.addEventListener('click', (e) => { if (e.target === patientModal) { patientModal.hidden = true; patientId = null; } });
  patientModal?.querySelector('[data-patient-open]')?.addEventListener('click', () => {
    if (patientId) window.sessionStorage.setItem('nc_patient_focus', patientId);
    patientModal.hidden = true;
  });

  /* State of mind: selección y registro en pantalla */
  const moodPicker = $('[data-mood-picker]');
  const moodToggle = $('[data-mood-toggle]');
  const moodSave = $('[data-mood-save]');
  let selectedMood = todayMood?.emoji || null;
  moodToggle?.addEventListener('click', () => {
    moodPicker.hidden = !moodPicker.hidden;
    if (!moodPicker.hidden) moodToggle.textContent = 'Cancelar';
    else moodToggle.textContent = todayMood ? 'Cambiar estado de ánimo' : 'Registrar estado de ánimo';
  });
  moodPicker?.querySelectorAll('[data-mood-choice]').forEach((btn) => btn.addEventListener('click', () => {
    selectedMood = btn.getAttribute('data-mood-choice');
    moodPicker.querySelectorAll('[data-mood-choice]').forEach((b) => b.classList.toggle('is-active', b === btn));
    if (moodSave) moodSave.disabled = false;
  }));
  moodSave?.addEventListener('click', () => {
    if (!selectedMood) return;
    logMood({ fecha: today, emoji: selectedMood, nota: '' });
    $('[data-mood-emoji]').textContent = selectedMood;
    $('[data-mood-title]').textContent = moodLabel(selectedMood);
    $('[data-mood-sub]').textContent = 'Registrado hoy';
    moodPicker.hidden = true;
    moodToggle.textContent = 'Cambiar estado de ánimo';
    notify('Estado de ánimo registrado.', 'ok');
  });

  mountDailyChallenge({ root: container, today });
  const community = createCommunityFeed({ root: container, user });
  bindQuickSearch(container);

  return () => community.destroy();
}
