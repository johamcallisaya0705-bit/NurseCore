/* ============================================
   views/estudiante/dashboard.js
   Panel académico del estudiante:
   - KPIs: casos clínicos, prácticas, guías, evaluaciones
   - Mi Agenda Académica (Mes / Semana / Hoy)
   - Panel lateral: Simulaciones Clínicas + Info académica
   ============================================ */

import {
  currentUser,
  getCasos,
  getPracticas,
  totalHoras,
  getEvaluaciones,
  promedioNotas,
  getEvents,
  upsertEvent,
  deleteEvent,
  getProfile,
} from '../../store.js';
import { allEntries } from '../../library.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isoOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function prettyDate(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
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

function eventItem(e) {
  return `
    <li class="stu-event">
      <span class="stu-event__time">${formatHora(e.hora)}</span>
      <div class="stu-event__body">
        <strong>${escapeHtml(e.titulo)}</strong>
        <span>${escapeHtml(e.tipo)}${e.lugar ? ` · ${escapeHtml(e.lugar)}` : ''}</span>
      </div>
      <button type="button" class="stu-event__del" data-del-event="${e.id}" aria-label="Eliminar">×</button>
    </li>`;
}

export function render(container) {
  const user = currentUser();
  if (!user) return;

  const perfil = getProfile();
  const casos = getCasos();
  const practicas = getPracticas();
  const evaluaciones = getEvaluaciones();
  const guiasCount = allEntries().filter((e) => e.type === 'manual').length;
  const prom = promedioNotas();
  const horas = totalHoras();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Panel académico</span>
        <h1>Hola, ${escapeHtml(user.nombre.split(' ')[0])}</h1>
        <p>Tu progreso y agenda, en un vistazo.</p>
      </div>
      <a href="#/casos" class="btn btn--warm">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Nueva simulación
      </a>
    </div>

    <div class="stu-kpis">
      <a href="#/casos" class="stu-kpi">
        <strong data-count="${casos.length}">0</strong>
        <span>Casos clínicos</span>
      </a>
      <a href="#/practicas" class="stu-kpi">
        <strong data-count="${practicas.length}">0</strong>
        <span>Prácticas</span>
        <em>${horas} h</em>
      </a>
      <a href="#/biblioteca" class="stu-kpi">
        <strong data-count="${guiasCount}">0</strong>
        <span>Guías y biblioteca</span>
      </a>
      <a href="#/perfil" class="stu-kpi">
        <strong data-count="${evaluaciones.length}">0</strong>
        <span>Evaluaciones</span>
        <em>${prom == null ? 'Sin notas' : `Prom. ${prom.toFixed(1)}`}</em>
      </a>
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        <div class="stu-panel stu-agenda">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Mi Agenda Académica</h2>
            <div class="stu-agenda__toolbar">
              <div class="stu-seg" data-agenda-view>
                <button type="button" class="stu-seg__btn is-active" data-view="mes">Mes</button>
                <button type="button" class="stu-seg__btn" data-view="semana">Semana</button>
                <button type="button" class="stu-seg__btn" data-view="hoy">Hoy</button>
              </div>
              <button type="button" class="btn btn--primary btn--sm" data-add-event>+ Agregar evento</button>
            </div>
          </div>
          <div class="stu-agenda__body" data-agenda-body></div>
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Simulaciones Clínicas</h2></div>
          <p class="muted">Practica el razonamiento diagnóstico con tus casos o del repositorio.</p>
          <a href="#/casos" class="btn btn--warm btn--block">Nueva simulación</a>
          <p class="stu-hint">Próximamente: simulaciones en vivo con IA.</p>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Información Académica</h2></div>
          <dl class="stu-academic">
            <dt>Identificador</dt>
            <dd>${perfil.codigo ? escapeHtml(perfil.codigo) : '—'}</dd>
            <dt>Universidad</dt>
            <dd>${perfil.universidad ? escapeHtml(perfil.universidad) : '—'}</dd>
            <dt>Semestre</dt>
            <dd>${perfil.semestre ? escapeHtml(perfil.semestre) : '—'}</dd>
          </dl>
          <a href="#/perfil" class="stu-inline-link">Completar mi perfil →</a>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Accesos rápidos</h2></div>
          <div class="stu-links">
            <a href="#/calculadora">Calculadora de dosis e IMC</a>
            <a href="#/biblioteca">Biblioteca y farmacología</a>
            <a href="#/practicas">Prácticas y cronómetro de estudio</a>
            <a href="#/flashcards">Flashcards de estudio</a>
            <a href="#/estado-animo">State of mind</a>
          </div>
        </div>
      </aside>
    </div>

    <div id="stu-modal-backdrop" class="modal-overlay" hidden>
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2 class="stu-modal-title">Agregar evento académico</h2>
          <button type="button" class="modal__close" data-close-modal aria-label="Cerrar">×</button>
        </div>
        <form id="stu-event-form" class="modal__body">
          <div class="field">
            <label for="stu-event-titulo">Título</label>
            <input id="stu-event-titulo" name="titulo" type="text" required placeholder="Ej. Rotación de pediatría" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="stu-event-fecha">Fecha</label>
              <input id="stu-event-fecha" name="fecha" type="date" required />
            </div>
            <div class="field">
              <label for="stu-event-hora">Hora <small>(opcional)</small></label>
              <input id="stu-event-hora" name="hora" type="time" />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="stu-event-tipo">Tipo</label>
              <select id="stu-event-tipo" name="tipo">
                <option>Clase</option>
                <option>Práctica clínica</option>
                <option>Evaluación</option>
                <option>Simulación</option>
                <option>Otro</option>
              </select>
            </div>
            <div class="field">
              <label for="stu-event-lugar">Lugar <small>(opcional)</small></label>
              <input id="stu-event-lugar" name="lugar" type="text" placeholder="Hospital, aula, virtual…" />
            </div>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="stu-event-form">Guardar evento</button>
        </div>
      </div>
    </div>
  `;

  /* ---------- Agenda: Mes / Semana / Hoy ---------- */
  const body = container.querySelector('[data-agenda-body]');
  let eventos = getEvents();
  let agenda = 'mes';
  let fechaSeleccionada = todayIso();

  const byDay = (iso) =>
    eventos.filter((e) => e.fecha === iso).sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));

  function renderList(evs, iso, back) {
    return `
      ${back ? '<button type="button" class="stu-inline-link" data-back-agenda>← Volver al mes</button>' : ''}
      ${evs.length ? `<ul class="stu-event-list">${evs.map(eventItem).join('')}</ul>` : '<p class="stu-hint">Sin eventos para este día.</p>'}
      <div class="lib-form__actions"><button type="button" class="btn btn--primary btn--sm" data-add-selected-day="${iso}">+ Agregar evento este día</button></div>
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
      if (!cell) {
        html += '<div class="calc-day calc-day--empty"></div>';
        return;
      }
      const iso = isoOf(cell);
      const evs = byDay(iso);
      html += `<div class="calc-day${iso === todayIso() ? ' calc-day--today' : ''}" data-day="${iso}">
        <span class="calc-day__num">${cell.getDate()}</span>
        ${evs.length ? `<span class="calc-day__dots">${'●'.repeat(Math.min(evs.length, 3))}</span>` : ''}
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
        ${evs.length ? `<ul class="stu-event-list">${evs.map(eventItem).join('')}</ul>` : '<p class="stu-hint">Sin eventos.</p>'}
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
      ${evs.length ? `<ul class="stu-event-list">${evs.map(eventItem).join('')}</ul>` : '<p class="stu-hint">Hoy estás libre. Algo tranquilo, ¿no?</p>'}
      <p class="stu-hint">${evs.length} ${evs.length === 1 ? 'evento' : 'eventos'} en tu agenda.</p>
    `;
    bindListActions(body);
  }

  function bindListActions(scope) {
    scope.querySelectorAll('[data-del-event]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteEvent(btn.dataset.delEvent);
        eventos = getEvents();
        notify('Evento eliminado.', 'info');
        renderAgenda();
      });
    });
  }

  const renderers = { mes: renderMes, semana: renderSemana, hoy: renderHoy };

  function renderAgenda() {
    (renderers[agenda] || renderMes)();
    container.querySelectorAll('[data-agenda-view] .stu-seg__btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.view === agenda);
    });
  }

  container.querySelectorAll('[data-agenda-view] .stu-seg__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      agenda = btn.dataset.view;
      renderAgenda();
    });
  });

  /* ---------- Modal de eventos ---------- */
  const backdrop = container.querySelector('#stu-modal-backdrop');
  const openModal = (iso = fechaSeleccionada || todayIso()) => {
    const fecha = container.querySelector('#stu-event-fecha');
    fecha.value = iso;
    backdrop.hidden = false;
  };
  const closeModal = () => {
    backdrop.hidden = true;
  };

  container.querySelector('[data-add-event]').addEventListener('click', () => openModal(fechaSeleccionada || todayIso()));
  backdrop.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  backdrop.querySelector('#stu-event-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    upsertEvent({
      titulo: String(data.get('titulo') || '').trim(),
      fecha: String(data.get('fecha') || ''),
      hora: String(data.get('hora') || ''),
      tipo: String(data.get('tipo') || 'Clase'),
      lugar: String(data.get('lugar') || '').trim(),
    });
    eventos = getEvents();
    fechaSeleccionada = String(data.get('fecha') || todayIso());
    closeModal();
    form.reset();
    notify('Evento agregado a tu agenda.', 'ok');
    renderAgenda();
  });

  renderAgenda();
}