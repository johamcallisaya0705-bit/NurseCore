/* ============================================
   views/estudiante/flashcards.js
   Flashcards:
   - Crear flashcard (pregunta / respuesta / tema)
   - Tablero Mis Flashcards: Pendientes y Estudiadas
   - Girar tarjeta para ver la respuesta
   ============================================ */

import { getFlashcards, addFlashcard, updateFlashcard, deleteFlashcard } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

function flipHtml(c) {
  return `
    <div class="flip" data-id="${c.id}">
      <div class="flip__inner">
        <div class="flip__face flip__face--front">
          <span class="ficha__sub">${escapeHtml(c.tema || 'General')}</span>
          <p>${escapeHtml(c.pregunta)}</p>
          <small>toca para ver respuesta</small>
        </div>
        <div class="flip__face flip__face--back">
          <p>${escapeHtml(c.respuesta)}</p>
        </div>
      </div>
      <div class="flip__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-del-fc="${c.id}">Eliminar</button>
        <button type="button" class="btn btn--primary btn--sm" data-state-fc="${c.id}">${c.estudiada ? 'Marcar pendiente' : 'Estudiada ✓'}</button>
      </div>
    </div>
  `;
}

export function render(container) {
  let cards = getFlashcards();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Flashcards</span>
        <h1>Estudio con tarjetas</h1>
        <p>Repasa conceptos con tarjetas de memoria.</p>
      </div>
      <button type="button" class="btn btn--warm" data-nueva-fc>+ Crear flashcard</button>
    </div>

    <div id="fc-backdrop" class="modal-overlay" hidden>
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal__head">
          <h2>Crear flashcard</h2>
          <button type="button" class="modal__close" data-cerrar-fc aria-label="Cerrar">×</button>
        </div>
        <form id="fc-form" class="modal__body">
          <div class="field">
            <label for="fc-pregunta">Pregunta / frente</label>
            <input id="fc-pregunta" name="pregunta" type="text" required placeholder="Ej. ¿Qué valora la escala de Glasgow?" />
          </div>
          <div class="field">
            <label for="fc-respuesta">Respuesta / reverso</label>
            <textarea id="fc-respuesta" name="respuesta" rows="3" required placeholder="Nivel de conciencia: apertura ocular, respuesta verbal y motora…"></textarea>
          </div>
          <div class="field">
            <label for="fc-tema">Tema <small>(opcional)</small></label>
            <input id="fc-tema" name="tema" type="text" placeholder="Ej. Valoración neurológica" />
          </div>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-cerrar-fc>Cancelar</button>
          <button type="submit" class="btn btn--primary" form="fc-form">Guardar</button>
        </div>
      </div>
    </div>

    <div class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Mis flashcards</h2>
        <span class="stu-hint"><span data-fc-total>${cards.length}</span> tarjetas</span>
      </div>
      <div class="stu-boards">
        <div class="stu-board">
          <h3 class="stu-board__title">Pendientes <span data-fc-count="pend"></span></h3>
          <div class="flip-grid" data-board="pend"></div>
        </div>
        <div class="stu-board">
          <h3 class="stu-board__title">Estudiadas <span data-fc-count="estd"></span></h3>
          <div class="flip-grid" data-board="estd"></div>
        </div>
      </div>
    </div>
  `;

  const backdrop = container.querySelector('#fc-backdrop');

  function renderCards() {
    cards = getFlashcards();
    const pend = cards.filter((c) => !c.estudiada);
    const estd = cards.filter((c) => c.estudiada);
    const boards = { pend, estd };
    container.querySelector('[data-fc-total]').textContent = cards.length;
    container.querySelectorAll('[data-fc-count]').forEach((el) => {
      const key = el.dataset.fcCount;
      el.textContent = boards[key].length;
    });

    Object.entries(boards).forEach(([key, list]) => {
      const boardEl = container.querySelector(`[data-board="${key}"]`);
      boardEl.innerHTML = list.length
        ? list.map(flipHtml).join('')
        : `<p class="stu-hint">${key === 'pend' ? 'Sin tarjetas pendientes.' : 'Aún no estudias ninguna.'}</p>`;

      boardEl.querySelectorAll('.flip').forEach((cardEl) => {
        cardEl.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          cardEl.classList.toggle('is-flipped');
        });
      });
      boardEl.querySelectorAll('[data-del-fc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          deleteFlashcard(btn.dataset.delFc);
          notify('Flashcard eliminada.', 'info');
          renderCards();
        });
      });
      boardEl.querySelectorAll('[data-state-fc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const c = cards.find((x) => x.id === btn.dataset.stateFc);
          if (!c) return;
          updateFlashcard(c.id, { estudiada: !c.estudiada, repasos: c.repasos + (c.estudiada ? 0 : 1) });
          notify(c.estudiada ? 'Marcada como pendiente.' : '¡Estudiada! Sigue así.', 'ok');
          renderCards();
        });
      });
    });
  }

  container.querySelector('[data-nueva-fc]').addEventListener('click', () => {
    backdrop.hidden = false;
    backdrop.querySelector('#fc-form').reset();
  });
  backdrop.querySelectorAll('[data-cerrar-fc]').forEach((btn) =>
    btn.addEventListener('click', () => {
      backdrop.hidden = true;
    })
  );
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });
  backdrop.querySelector('#fc-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    addFlashcard({
      pregunta: String(data.get('pregunta') || '').trim(),
      respuesta: String(data.get('respuesta') || '').trim(),
      tema: String(data.get('tema') || '').trim(),
    });
    e.currentTarget.reset();
    backdrop.hidden = true;
    notify('Flashcard creada.', 'ok');
    renderCards();
  });

  renderCards();
}