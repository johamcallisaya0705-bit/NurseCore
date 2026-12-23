/* ============================================
   views/estudiante/estado.js
   State of Mind:
   - "¿Cómo me siento hoy?" (diario + emoji)
   - Historial de estados de ánimo
   - Técnicas para el estrés académico
   ============================================ */

import { getMood, logMood } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const MOODS = [
  { key: 'genial', emoji: '😄', label: 'Genial', color: '#4E7A5C' },
  { key: 'bien', emoji: '🙂', label: 'Bien', color: '#7FA07F' },
  { key: 'neutro', emoji: '😐', label: 'Neutro', color: '#B59A5C' },
  { key: 'estres', emoji: '😟', label: 'Estresado', color: '#B07818' },
  { key: 'triste', emoji: '😢', label: 'Triste', color: '#4F63A8' },
  { key: 'agotado', emoji: '😴', label: 'Agotado', color: '#A64A5A' },
];

const TECNICAS = [
  {
    nombre: 'Respiración 4-7-8',
    desc: 'Inhala 4 s, sostén 7 s, exhala 8 s. Repite 4 veces para reducir la activación.',
    icon: '🌬️',
  },
  {
    nombre: 'Técnica Pomodoro',
    desc: '25 minutos de estudio enfocado + 5 de pausa. Cada 4 ciclos, pausa larga de 15-20 min.',
    icon: '🍅',
  },
  {
    nombre: 'Pausa activa',
    desc: 'Cada hora, estira cuello, hombros y espalda durante 3-5 minutos.',
    icon: '🧘',
  },
  {
    nombre: 'Diario de emociones',
    desc: 'Escribe 2-3 líneas al final del día: qué sentiste y qué te ayudó.',
    icon: '✍️',
  },
  {
    nombre: 'Contacto social',
    desc: 'Hablar con un compañero o familiar reduce la sensación de una carga individual.',
    icon: '💬',
  },
  {
    nombre: 'Higiene del sueño',
    desc: 'Horario fijo para dormir, sin pantallas 30-60 min antes y ambiente oscuro.',
    icon: '🌙',
  },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function pretty(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  return `${pad(d)}/${pad(m)}/${y}`;
}

function findMood(value) {
  if (!value) return null;
  return MOODS.find((m) => m.key === value || m.emoji === value) || null;
}

function emojiFor(value) {
  return findMood(value)?.emoji || value || '🙂';
}

function labelFor(value) {
  return findMood(value)?.label || 'Sin registro';
}

export function render(container) {
  const hoy = moodToday();
  const historial = [...getMood()].sort((a, b) => b.fecha.localeCompare(a.fecha));

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">State of Mind</span>
      <h1>¿Cómo me siento hoy?</h1>
      <p>Un minuto para ti. Registrar emociones también es parte del cuidado.</p>
    </div>

    <div class="stu-panel mood">
      <h2 class="h2-inline">Estado de hoy</h2>
      <div class="mood__picker" data-mood-picker>
        ${MOODS.map(
          (m) => `
          <button type="button" class="mood__btn${findMood(hoy?.emoji)?.key === m.key ? ' is-active' : ''}" data-mood="${m.key}" style="--c:${m.color}" title="${m.label}">
            <span>${m.emoji}</span>
            <small>${m.label}</small>
          </button>`
        ).join('')}
      </div>
      <textarea id="mood-nota" rows="2" placeholder="¿Qué está pasando? (opcional)…">${escapeHtml(hoy?.nota || '')}</textarea>
      <div class="lib-form__actions">
        <button type="button" class="btn btn--primary" id="mood-guardar">Guardar cómo me siento</button>
      </div>
      ${
        hoy
          ? `<p class="stu-hint">Registrado el día de hoy: ${emojiFor(hoy.emoji)} ${labelFor(hoy.emoji)}.</p>`
          : '<p class="stu-hint">Aún no registras tu estado de hoy.</p>'
      }
    </div>

    <div class="stu-dash-layout">
      <div class="stu-main">
        <div class="stu-panel">
          <div class="stu-panel__head">
            <h2 class="h2-inline">Historial</h2>
            <span class="stu-hint">${historial.length} registros</span>
          </div>
          ${
            historial.length
              ? `<ul class="mood-hist">
                   ${historial
                     .map(
                       (e) => `
                       <li>
                         <span class="mood-hist__emoji">${emojiFor(e.emoji)}</span>
                         <div>
                           <strong>${labelFor(e.emoji)}</strong>
                           <span class="mood-hist__nota">${escapeHtml(e.nota || '')}</span>
                         </div>
                         <time>${pretty(e.fecha)}</time>
                       </li>`
                     )
                     .join('')}
                 </ul>`
              : '<div class="lib-empty"><p>Tu diario emocional aparecerá aquí.</p></div>'
          }
        </div>
      </div>

      <aside class="stu-side">
        <div class="stu-panel">
          <h2 class="h2-inline">Técnicas para el estrés académico</h2>
          <div class="stu-links">
            ${TECNICAS.map(
              (t) => `
              <div class="tecnica">
                <span class="tecnica__icon" aria-hidden="true">${t.icon}</span>
                <div>
                  <strong>${escapeHtml(t.nombre)}</strong>
                  <small>${escapeHtml(t.desc)}</small>
                </div>
              </div>`
            ).join('')}
          </div>
          <p class="stu-hint">Si el malestar persiste, busca apoyo profesional. No estás solo(a).</p>
        </div>
      </aside>
    </div>
  `;

  const picker = container.querySelector('[data-mood-picker]');
  let seleccion = findMood(hoy?.emoji)?.key || null;
  container.querySelectorAll('[data-mood]').forEach((btn) => {
    btn.addEventListener('click', () => {
      seleccion = btn.dataset.mood;
      picker.querySelectorAll('[data-mood]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  container.querySelector('#mood-guardar').addEventListener('click', () => {
    const mood = findMood(seleccion);
    if (!mood) {
      notify('Elige un estado de ánimo primero.', 'error');
      return;
    }
    const nota = container.querySelector('#mood-nota').value.trim();
    logMood({ fecha: todayIso(), emoji: mood.emoji, nota });
    notify('Estado registrado. ¡Cuídate!', 'ok');
    render(container);
  });

  function moodToday() {
    const entries = getMood();
    return entries.find((e) => e.fecha === todayIso()) || null;
  }
}