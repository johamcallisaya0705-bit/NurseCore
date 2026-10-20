/* ============================================
   views/estudiante/practicas.js
   Prácticas y estudio:
   - Registro de prácticas clínicas (horas, lugar, área, notas)
   - Cronómetro de estudio con historial de sesiones
   ============================================ */

import {
  currentUser,
  getPracticas,
  addPractica,
  updatePractica,
  deletePractica,
  totalHoras,
  getEstudio,
  addEstudio,
  deleteEstudio,
  totalEstudioMs,
} from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const AREAS = [
  'Medicina',
  'Cirugía',
  'Pediatría',
  'Gineco-obstetricia',
  'UCI / Cuidados críticos',
  'Emergencia',
  'Atención primaria',
  'Salud mental',
  'Otro',
];

/* Conteo del cronómetro: vive en el módulo para seguir corriendo mientras el
   usuario navega por la app. */
let cron = { userId: null, inicio: null, acumulado: 0 };
let intervalo = null;

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fechaCorta(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return '—';
  return `${d} ${MESES[m - 1]} ${String(y).slice(2)}`;
}

function hhmmss(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
}

function horasLegibles(ms) {
  const minutos = Math.round(ms / 60000);
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

function elapsed() {
  return cron.acumulado + (cron.inicio ? Date.now() - cron.inicio : 0);
}

export function render(container) {
  sincronizarCron();
  renderSkeleton(container);

  return () => {
    if (intervalo) clearInterval(intervalo);
    intervalo = null;
  };
}

/* El cronómetro es por cuenta: si el usuario cambia (o cierra sesión), el
   conteo anterior no debe quedar visible en la nueva sesión. */
function sincronizarCron() {
  const user = currentUser();
  const id = user ? user.id : null;
  if (cron.userId !== id) cron = { userId: id, inicio: null, acumulado: 0 };
}

/* ---------------- Estructura ---------------- */

function renderSkeleton(container) {
  const practicas = getPracticas();
  const sesiones = getEstudio();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Práctica y estudio</span>
        <h1>Prácticas y estudio</h1>
        <p>Anota tus prácticas clínicas y cronometra tus sesiones de estudio.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nueva-practica>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
        Nueva práctica
      </button>
    </div>

    <div class="stu-kpis">
      <div class="stu-kpi">
        <strong data-count="${practicas.length}">0</strong>
        <span>Prácticas registradas</span>
      </div>
      <div class="stu-kpi">
        <strong data-count="${totalHoras()}">0</strong>
        <span>Horas clínicas</span>
      </div>
      <div class="stu-kpi">
        <strong>${horasLegibles(totalEstudioMs())}</strong>
        <span>Tiempo de estudio</span>
      </div>
      <div class="stu-kpi">
        <strong data-count="${sesiones.length}">0</strong>
        <span>Sesiones cronometradas</span>
      </div>
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Cronómetro de estudio</h2>
            <span class="prc-estado${cron.inicio ? ' is-running' : ''}" data-cron-estado>
              ${cron.inicio ? 'En marcha' : 'En pausa'}
            </span>
          </div>

          <div class="prc-cron" data-cron-display>${hhmmss(elapsed())}</div>

          <div class="prc-cron__controls">
            <button type="button" class="btn btn--primary" data-cron-toggle>${cron.inicio ? 'Pausar' : 'Iniciar'}</button>
            <button type="button" class="btn btn--ghost" data-cron-reset>Reiniciar</button>
          </div>

          <div class="field">
            <label for="prc-nota">¿Qué estás estudiando? <small>(opcional)</small></label>
            <input id="prc-nota" type="text" placeholder="Ej. Farmacología: antibióticos y dosis" />
          </div>

          <button type="button" class="btn btn--warm btn--block" data-cron-save>Guardar sesión en el historial</button>
          <p class="stu-hint">Sigue contando mientras navegas por la app; cierra sesión o pulsa Reiniciar para volver a cero.</p>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Mis prácticas</h2>
            <span class="lib-genre__count" data-practicas-count></span>
          </div>
          <div data-practicas-list></div>
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <div class="stu-panel__head"><h2 class="h2-inline">Resumen</h2></div>
          <dl class="stu-academic">
            <dt>Horas clínicas</dt>
            <dd>${totalHoras()} h</dd>
            <dt>Tiempo de estudio</dt>
            <dd>${sesiones.length ? horasLegibles(totalEstudioMs()) : 'Sin sesiones'}</dd>
            <dt>Última práctica</dt>
            <dd>${practicas[0] ? escapeHtml(practicas[0].lugar || practicas[0].area || '—') : '—'}</dd>
            <dt>Última sesión</dt>
            <dd>${sesiones[0] ? `${fechaCorta(sesiones[0].fecha)} · ${horasLegibles(sesiones[0].ms)}` : '—'}</dd>
          </dl>
        </div>

        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Historial de estudio</h2>
            <span class="lib-genre__count" data-sesiones-count></span>
          </div>
          <div data-sesiones-list></div>
        </div>
      </aside>
    </div>

    <div id="prc-modal" class="modal-overlay" hidden>
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2 data-prc-modal-titulo>Nueva práctica</h2>
          <button type="button" class="modal__close" data-prc-cerrar aria-label="Cerrar">×</button>
        </div>
        <form id="prc-form" class="modal__body">
          <input type="hidden" name="id" value="" />
          <div class="field">
            <label for="prc-lugar">Hospital / institución</label>
            <input id="prc-lugar" name="lugar" type="text" required placeholder="Ej. Hospital Arzobispo Loayza" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="prc-area">Área o servicio</label>
              <select id="prc-area" name="area">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select>
            </div>
            <div class="field">
              <label for="prc-fecha">Fecha</label>
              <input id="prc-fecha" name="fecha" type="date" required />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="prc-horas">Horas</label>
              <input id="prc-horas" name="horas" type="number" min="0" max="24" step="0.5" required placeholder="Ej. 6" />
            </div>
            <div class="field">
              <label for="prc-docente">Docente / supervisora</label>
              <input id="prc-docente" name="docente" type="text" placeholder="Lic. …" />
            </div>
          </div>
          <div class="field">
            <label for="prc-notas">Notas <small>(procedimientos, pacientes, lo que aprendiste)</small></label>
            <textarea id="prc-notas" name="notas" rows="4" placeholder="Ej. Curación de heridas, administración de medicación IV, educación a la familia…"></textarea>
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-prc-cerrar>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="prc-form">Guardar práctica</button>
        </div>
      </div>
    </div>
  `;

  bindCron(container);
  bindPracticas(container);
  renderPracticas(container);
  renderSesiones(container);
}

/* ---------------- Cronómetro ---------------- */

function bindCron(container) {
  const display = container.querySelector('[data-cron-display]');
  const estado = container.querySelector('[data-cron-estado]');
  const toggle = container.querySelector('[data-cron-toggle]');

  function pintarEstado() {
    const corriendo = Boolean(cron.inicio);
    display.textContent = hhmmss(elapsed());
    estado.textContent = corriendo ? 'En marcha' : 'En pausa';
    estado.classList.toggle('is-running', corriendo);
    toggle.textContent = corriendo ? 'Pausar' : 'Iniciar';
    if (intervalo) {
      clearInterval(intervalo);
      intervalo = null;
    }
    if (corriendo) {
      intervalo = setInterval(() => {
        if (display.isConnected) display.textContent = hhmmss(elapsed());
      }, 1000);
    }
  }

  toggle.addEventListener('click', () => {
    if (cron.inicio) {
      cron.acumulado += Date.now() - cron.inicio;
      cron.inicio = null;
    } else {
      cron.inicio = Date.now();
    }
    pintarEstado();
  });

  container.querySelector('[data-cron-reset]').addEventListener('click', () => {
    cron = { userId: cron.userId, inicio: null, acumulado: 0 };
    pintarEstado();
    notify('Cronómetro reiniciado.', 'info');
  });

  container.querySelector('[data-cron-save]').addEventListener('click', () => {
    const ms = elapsed();
    if (ms < 60000) {
      notify('Anota sesiones de al menos 1 minuto.', 'error');
      return;
    }
    const nota = container.querySelector('#prc-nota');
    addEstudio({ ms, nota: String(nota.value || '').trim(), fecha: todayIso() });
    cron = { userId: cron.userId, inicio: null, acumulado: 0 };
    nota.value = '';
    pintarEstado();
    renderSesiones(container);
    refrescarKpis(container);
    notify(`Sesión guardada: ${horasLegibles(ms)}.`, 'ok');
  });

  pintarEstado();
}

function renderSesiones(container) {
  const sesiones = getEstudio();
  const list = container.querySelector('[data-sesiones-list]');
  const count = container.querySelector('[data-sesiones-count]');
  if (!list.isConnected) return;

  count.textContent = `${sesiones.length}`;
  list.innerHTML = sesiones.length
    ? `<ul class="prc-lista">${sesiones
        .map(
          (s) => `
        <li class="prc-item">
          <div class="prc-item__body">
            <strong>${hhmmss(s.ms)}</strong>
            <span>${escapeHtml(s.nota || 'Sesión de estudio')}</span>
            <em>${fechaCorta(s.fecha)}</em>
          </div>
          <button type="button" class="prc-item__del" data-borrar-sesion="${s.id}" aria-label="Eliminar sesión">×</button>
        </li>`
        )
        .join('')}</ul>`
    : '<div class="lib-empty"><p>Todavía no cronometras ninguna sesión.</p></div>';

  list.querySelectorAll('[data-borrar-sesion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteEstudio(btn.dataset.borrarSesion);
      renderSesiones(container);
      refrescarKpis(container);
      notify('Sesión eliminada.', 'info');
    });
  });
}

/* ---------------- Prácticas ---------------- */

function practicaHtml(p) {
  return `
    <div class="ficha">
      <span class="ficha__sub">${escapeHtml(p.area || 'Práctica')} · ${escapeHtml(p.fecha ? fechaCorta(p.fecha) : 'sin fecha')}</span>
      <h4>${escapeHtml(p.lugar || 'Sin institución')}</h4>
      ${p.docente ? `<p class="ficha__meta">Supervisa: ${escapeHtml(p.docente)}</p>` : ''}
      ${p.notas ? `<p>${escapeHtml(p.notas)}</p>` : '<p class="ficha__meta">Sin notas.</p>'}
      <div class="prc-item__foot">
        <strong>${Number(p.horas) || 0} h</strong>
        <span class="sv-row-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-editar="${p.id}">Editar</button>
          <button type="button" class="btn btn--danger-text btn--sm" data-borrar="${p.id}">Eliminar</button>
        </span>
      </div>
    </div>`;
}

function renderPracticas(container) {
  const practicas = getPracticas();
  const list = container.querySelector('[data-practicas-list]');
  const count = container.querySelector('[data-practicas-count]');
  if (!list.isConnected) return;

  count.textContent = `${practicas.length} · ${totalHoras()} h`;
  list.innerHTML = practicas.length
    ? `<div class="lib-grid">${practicas.map(practicaHtml).join('')}</div>`
    : '<div class="lib-empty"><p>Aún no registras prácticas clínicas.</p><p class="muted">Usa «Nueva práctica» para anotar la primera.</p></div>';

  list.querySelectorAll('[data-editar]').forEach((btn) => {
    btn.addEventListener('click', () => abrirModalPractica(container, btn.dataset.editar));
  });
  list.querySelectorAll('[data-borrar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deletePractica(btn.dataset.borrar);
      renderPracticas(container);
      refrescarKpis(container);
      notify('Práctica eliminada.', 'info');
    });
  });
}

function abrirModalPractica(container, id) {
  const modal = container.querySelector('#prc-modal');
  const form = container.querySelector('#prc-form');
  const p = id ? getPracticas().find((x) => x.id === id) : null;
  form.querySelector('[name="id"]').value = p ? p.id : '';
  form.querySelector('#prc-lugar').value = p ? p.lugar || '' : '';
  form.querySelector('#prc-area').value = p ? p.area || AREAS[0] : AREAS[0];
  form.querySelector('#prc-fecha').value = p ? p.fecha || '' : todayIso();
  form.querySelector('#prc-horas').value = p ? p.horas ?? '' : '';
  form.querySelector('#prc-docente').value = p ? p.docente || '' : '';
  form.querySelector('#prc-notas').value = p ? p.notas || '' : '';
  modal.querySelector('[data-prc-modal-titulo]').textContent = p ? 'Editar práctica' : 'Nueva práctica';
  modal.hidden = false;
}

function bindPracticas(container) {
  const modal = container.querySelector('#prc-modal');
  const form = container.querySelector('#prc-form');

  const cerrar = () => {
    modal.hidden = true;
  };

  container.querySelector('[data-nueva-practica]').addEventListener('click', () => abrirModalPractica(container));
  modal.querySelectorAll('[data-prc-cerrar]').forEach((el) => el.addEventListener('click', cerrar));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrar();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const id = String(data.get('id') || '');
    const practica = {
      lugar: String(data.get('lugar') || '').trim(),
      area: String(data.get('area') || '').trim(),
      fecha: String(data.get('fecha') || ''),
      horas: Number(data.get('horas')) || 0,
      docente: String(data.get('docente') || '').trim(),
      notas: String(data.get('notas') || '').trim(),
    };

    if (!practica.lugar) {
      notify('Escribe el hospital o la institución.', 'error');
      return;
    }

    if (id) {
      updatePractica(id, practica);
      notify('Práctica actualizada.', 'ok');
    } else {
      addPractica(practica);
      notify('Práctica registrada.', 'ok');
    }

    cerrar();
    renderPracticas(container);
    refrescarKpis(container);
  });
}

/* ---------------- KPIs ---------------- */

function refrescarKpis(container) {
  const practicas = getPracticas();
  const sesiones = getEstudio();
  const kpis = container.querySelectorAll('.stu-kpi');
  if (kpis.length < 4) return;

  kpis[0].querySelector('strong').textContent = practicas.length;
  kpis[1].querySelector('strong').textContent = totalHoras();
  kpis[2].querySelector('strong').textContent = horasLegibles(totalEstudioMs());
  kpis[3].querySelector('strong').textContent = sesiones.length;

  const resumen = container.querySelectorAll('.stu-academic dd');
  if (resumen.length >= 4) {
    resumen[0].textContent = `${totalHoras()} h`;
    resumen[1].textContent = sesiones.length ? horasLegibles(totalEstudioMs()) : 'Sin sesiones';
    resumen[2].textContent = practicas[0] ? practicas[0].lugar || practicas[0].area || '—' : '—';
    resumen[3].textContent = sesiones[0] ? `${fechaCorta(sesiones[0].fecha)} · ${horasLegibles(sesiones[0].ms)}` : '—';
  }
}
