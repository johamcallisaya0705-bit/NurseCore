/* =====================================================
   Centro de estudio del estudiante
   Integra prácticas, flashcards y métodos de estudio.
   ===================================================== */

import * as practicasView from './practicas.js';
import * as flashcardsView from './flashcards.js';
import { currentUser, getFlashcards, updateFlashcard, addEstudio, getClinicalRecords, addClinicalRecord, deleteClinicalRecord } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

let pomo = { userId: null, modo: 'trabajo', fin: null, restante: 25 * 60 * 1000, trabajo: 25, descanso: 5 };
let pomoInterval = null;

function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function pad(n) { return String(n).padStart(2, '0'); }
function reloj(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
function restantePomo() { return pomo.fin ? Math.max(0, pomo.fin - Date.now()) : pomo.restante; }

export function render(container, params = {}) {
  const user = currentUser();
  if (pomo.userId !== user?.id) {
    pomo = { userId: user?.id || null, modo: 'trabajo', fin: null, restante: 25 * 60 * 1000, trabajo: 25, descanso: 5 };
  }
  const tab = ['practicas', 'flashcards', 'metodos'].includes(params.tab) ? params.tab : 'practicas';
  container.innerHTML = `
    <div class="view-head view-head--row">
      <div><span class="eyebrow">Aprendizaje</span><h1>Prácticas y estudio</h1><p>Un espacio para registrar prácticas, repasar y organizar tus sesiones de aprendizaje.</p></div>
      <a href="#/biblioteca" class="btn btn--warm">Abrir biblioteca</a>
    </div>
    <nav class="study-tabs" aria-label="Secciones de estudio">
      <a class="study-tab ${tab === 'practicas' ? 'is-active' : ''}" href="#/estudio/practicas">Prácticas</a>
      <a class="study-tab ${tab === 'flashcards' ? 'is-active' : ''}" href="#/estudio/flashcards">Flashcards</a>
      <a class="study-tab ${tab === 'metodos' ? 'is-active' : ''}" href="#/estudio/metodos">Métodos de estudio</a>
    </nav>
    <section data-study-content></section>
  `;
  const content = container.querySelector('[data-study-content]');
  if (tab === 'practicas') return practicasView.render(content);
  if (tab === 'flashcards') return flashcardsView.render(content);
  renderMethods(content);
  return () => {
    if (pomoInterval) clearInterval(pomoInterval);
    pomoInterval = null;
  };
}

function renderMethods(container) {
  const summaries = getClinicalRecords().filter((r) => r.tipo === 'resumen-estudio');
  container.innerHTML = `
    <div class="study-method-grid">
      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Pomodoro</h2><span class="pill" data-pomo-state>${pomo.modo === 'trabajo' ? 'Enfoque' : 'Descanso'}</span></div>
        <p class="muted">Alterna periodos de concentración y pausas. Personaliza la duración de cada ciclo.</p>
        <div class="field-row">
          <div class="field"><label for="pomo-work">Enfoque (min)</label><input id="pomo-work" type="number" min="1" max="180" value="${pomo.trabajo}" /></div>
          <div class="field"><label for="pomo-break">Descanso (min)</label><input id="pomo-break" type="number" min="1" max="60" value="${pomo.descanso}" /></div>
        </div>
        <div class="pomo-clock" data-pomo-clock>${reloj(restantePomo())}</div>
        <div class="study-actions">
          <button class="btn btn--primary" type="button" data-pomo-toggle>${pomo.fin ? 'Pausar' : 'Iniciar'}</button>
          <button class="btn btn--ghost" type="button" data-pomo-reset>Reiniciar</button>
          <button class="btn btn--ghost" type="button" data-pomo-switch>Cambiar a ${pomo.modo === 'trabajo' ? 'descanso' : 'enfoque'}</button>
        </div>
        <p class="stu-hint">Al completar un ciclo de enfoque, la sesión se registra en tu historial de estudio.</p>
      </section>

      <section class="stu-panel">
        <div class="stu-panel__head"><h2 class="h2-inline">Cuestionario rápido</h2><span class="pill">Basado en tus flashcards</span></div>
        <p class="muted">Genera preguntas de opción múltiple usando las tarjetas que ya creaste.</p>
        <div class="study-actions"><button class="btn btn--primary" type="button" data-quiz-start>Generar cuestionario</button><span class="stu-hint" data-quiz-status>${getFlashcards().length} tarjetas disponibles</span></div>
        <div data-quiz-area class="quiz-area"><p class="stu-hint">Necesitas al menos dos flashcards con respuesta para generar preguntas.</p></div>
      </section>
    </div>

    <section class="stu-panel study-summary-panel">
      <div class="stu-panel__head"><h2 class="h2-inline">Resúmenes personales</h2><span class="pill">Guardado local y sincronizable</span></div>
      <form data-summary-form>
        <div class="field"><label for="summary-title">Tema</label><input id="summary-title" name="titulo" required maxlength="120" placeholder="Ej. Cuidados de enfermería en neumonía" /></div>
        <div class="field"><label for="summary-body">Resumen</label><textarea id="summary-body" name="contenido" rows="5" required placeholder="Ideas clave, conceptos, relaciones, dudas pendientes…"></textarea></div>
        <button class="btn btn--primary" type="submit">Guardar resumen</button>
      </form>
      <div data-summary-list class="study-summary-list"></div>
    </section>
  `;

  bindPomodoro(container);
  bindQuiz(container);
  bindSummaries(container);
}

function bindPomodoro(container) {
  const clock = container.querySelector('[data-pomo-clock]');
  const state = container.querySelector('[data-pomo-state]');
  const toggle = container.querySelector('[data-pomo-toggle]');
  const work = container.querySelector('#pomo-work');
  const rest = container.querySelector('#pomo-break');

  const paint = () => {
    const remaining = restantePomo();
    clock.textContent = reloj(remaining);
    state.textContent = pomo.modo === 'trabajo' ? 'Enfoque' : 'Descanso';
    toggle.textContent = pomo.fin ? 'Pausar' : 'Iniciar';
  };
  const stopTicker = () => { if (pomoInterval) clearInterval(pomoInterval); pomoInterval = null; };
  const updateTicker = () => {
    stopTicker();
    if (!pomo.fin) return;
    pomoInterval = setInterval(() => {
      if (!clock.isConnected) { stopTicker(); return; }
      const left = restantePomo();
      clock.textContent = reloj(left);
      if (left <= 0) {
        const ended = pomo.modo;
        pomo.fin = null;
        if (ended === 'trabajo') {
          addEstudio({ ms: pomo.trabajo * 60000, nota: 'Pomodoro · sesión de enfoque', fecha: localDate() });
          notify('Ciclo Pomodoro completado. Tu sesión quedó registrada.', 'ok');
          pomo.modo = 'descanso';
          pomo.restante = pomo.descanso * 60000;
        } else {
          notify('Pausa completada. Puedes iniciar otro ciclo.', 'info');
          pomo.modo = 'trabajo';
          pomo.restante = pomo.trabajo * 60000;
        }
        stopTicker();
        paint();
      }
    }, 250);
  };

  toggle.addEventListener('click', () => {
    if (pomo.fin) {
      pomo.restante = restantePomo();
      pomo.fin = null;
      stopTicker();
    } else {
      pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
      pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
      if (pomo.restante <= 0) pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
      pomo.fin = Date.now() + pomo.restante;
      updateTicker();
    }
    paint();
  });
  container.querySelector('[data-pomo-reset]').addEventListener('click', () => {
    stopTicker(); pomo.fin = null; pomo.modo = 'trabajo';
    pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
    pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
    pomo.restante = pomo.trabajo * 60000; paint();
  });
  container.querySelector('[data-pomo-switch]').addEventListener('click', () => {
    stopTicker(); pomo.fin = null;
    pomo.modo = pomo.modo === 'trabajo' ? 'descanso' : 'trabajo';
    pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
    paint();
  });
  [work, rest].forEach((input) => input.addEventListener('change', () => {
    pomo.trabajo = Math.min(180, Math.max(1, Number(work.value) || 25));
    pomo.descanso = Math.min(60, Math.max(1, Number(rest.value) || 5));
    if (!pomo.fin) {
      pomo.restante = (pomo.modo === 'trabajo' ? pomo.trabajo : pomo.descanso) * 60000;
      paint();
    }
  }));
  if (pomo.fin) updateTicker(); else paint();
}

function bindQuiz(container) {
  const area = container.querySelector('[data-quiz-area]');
  const status = container.querySelector('[data-quiz-status]');
  let questions = [];
  let index = 0;
  let score = 0;
  const cards = () => getFlashcards().filter((card) => card.pregunta?.trim() && card.respuesta?.trim());

  function renderQuestion() {
    if (!questions.length) {
      area.innerHTML = '<p class="stu-hint">No hay suficientes tarjetas válidas. Crea al menos dos desde la pestaña Flashcards.</p>';
      return;
    }
    if (index >= questions.length) {
      area.innerHTML = `<div class="quiz-feedback"><strong>Cuestionario finalizado</strong><p>Resultado: ${score} de ${questions.length} respuestas correctas.</p><button type="button" class="btn btn--ghost btn--sm" data-quiz-again>Intentar otro</button></div>`;
      area.querySelector('[data-quiz-again]').addEventListener('click', start);
      return;
    }
    const q = questions[index];
    area.innerHTML = `
      <div class="quiz-progress">Pregunta ${index + 1} de ${questions.length}</div>
      <h3>${escapeHtml(q.pregunta)}</h3>
      <div class="quiz-options">${q.opciones.map((opt, i) => `<button type="button" class="quiz-option" data-answer="${i}">${escapeHtml(opt.texto)}</button>`).join('')}</div>
      <div data-quiz-feedback aria-live="polite"></div>
    `;
    area.querySelectorAll('[data-answer]').forEach((btn) => btn.addEventListener('click', () => {
      if (area.dataset.answered) return;
      area.dataset.answered = '1';
      const choice = q.opciones[Number(btn.dataset.answer)];
      const correct = choice.id === q.id;
      if (correct) {
        score += 1;
        updateFlashcard(q.id, { estudiada: true, repasos: (getFlashcards().find((c) => c.id === q.id)?.repasos || 0) + 1 });
      }
      btn.classList.add(correct ? 'is-correct' : 'is-wrong');
      const feedback = area.querySelector('[data-quiz-feedback]');
      feedback.innerHTML = `<p class="quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}">${correct ? 'Correcto.' : 'No es correcto.'} Respuesta: ${escapeHtml(q.respuesta)}</p><button type="button" class="btn btn--primary btn--sm" data-quiz-next>${index + 1 === questions.length ? 'Ver resultado' : 'Siguiente'}</button>`;
      feedback.querySelector('[data-quiz-next]').addEventListener('click', () => { index += 1; area.dataset.answered = ''; renderQuestion(); });
    }));
  }
  function start() {
    const available = cards();
    if (available.length < 2) { status.textContent = `${available.length} tarjetas válidas`; area.innerHTML = '<p class="stu-hint">Agrega al menos dos flashcards con pregunta y respuesta para practicar.</p>'; return; }
    const pool = [...available].sort(() => Math.random() - 0.5).slice(0, Math.min(5, available.length));
    questions = pool.map((card) => {
      const distractors = available.filter((other) => other.id !== card.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [{ id: card.id, texto: card.respuesta }, ...distractors.map((other) => ({ id: other.id, texto: other.respuesta }))].sort(() => Math.random() - 0.5);
      return { id: card.id, pregunta: card.pregunta, respuesta: card.respuesta, opciones: options };
    });
    index = 0; score = 0; status.textContent = `${questions.length} preguntas`; area.dataset.answered = ''; renderQuestion();
  }
  container.querySelector('[data-quiz-start]').addEventListener('click', start);
}

function bindSummaries(container) {
  const list = container.querySelector('[data-summary-list]');
  const renderList = () => {
    const rows = getClinicalRecords().filter((r) => r.tipo === 'resumen-estudio');
    list.innerHTML = rows.length ? rows.map((r) => `
      <article class="study-summary-card"><div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha || '')}</small></div>
      <p>${escapeHtml(r.datos?.contenido || '')}</p><button type="button" class="btn btn--danger-text btn--sm" data-summary-delete="${r.id}">Eliminar</button></article>`).join('') : '<p class="stu-hint">Todavía no guardaste resúmenes.</p>';
    list.querySelectorAll('[data-summary-delete]').forEach((btn) => btn.addEventListener('click', () => { deleteClinicalRecord(btn.dataset.summaryDelete); renderList(); notify('Resumen eliminado.', 'info'); }));
  };
  container.querySelector('[data-summary-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    addClinicalRecord({ tipo: 'resumen-estudio', titulo: String(data.get('titulo') || '').trim(), fecha: localDate(), datos: { contenido: String(data.get('contenido') || '').trim() } });
    e.currentTarget.reset(); renderList(); notify('Resumen guardado.', 'ok');
  });
  renderList();
}
