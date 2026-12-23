/* ============================================
   views/estudiante/flashcards.js
   Flashcards:
   - Crear flashcard (pregunta / respuesta / tema / formato multimedia)
   - Formatos soportados: Texto, PDF, YouTube, Audio, Imagen
   - Tablero Mis Flashcards: Pendientes y Estudiadas
   - Girar tarjeta para ver la respuesta
   ============================================ */

import { getFlashcards, addFlashcard, updateFlashcard, deleteFlashcard } from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const FORMATOS = [
  { id: 'texto', label: 'Texto' },
  { id: 'pdf', label: 'PDF' },
  { id: 'youtube', label: 'Vídeo de YouTube' },
  { id: 'audio', label: 'Audio' },
  { id: 'imagen', label: 'Imagen' },
];

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function extractYouTubeId(url) {
  const raw = String(url || '').trim();
  if (!raw) return null;
  const m = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function safeHref(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|data:(application\/pdf|image\/|audio\/))/i.test(raw)) return raw;
  return '';
}

function formatoBadge(tipo) {
  const found = FORMATOS.find((f) => f.id === tipo);
  return found ? found.label : 'Texto';
}

function mediaMarkup(c) {
  const tipo = c.formato || 'texto';
  if (tipo === 'texto') return '';
  const data = safeHref(c.mediaData);
  const url = safeHref(c.mediaUrl);
  const name = escapeHtml(c.mediaName || 'Archivo adjunto');

  if (tipo === 'imagen') {
    const src = data || url;
    if (!src) return '';
    return `<div class="fc-media"><img src="${src}" alt="${name}" class="fc-media__img" loading="lazy" /></div>`;
  }
  if (tipo === 'audio') {
    const src = data || url;
    if (!src) return '';
    return `<div class="fc-media"><audio controls preload="metadata" src="${src}" class="fc-media__audio"></audio></div>`;
  }
  if (tipo === 'pdf') {
    const src = data || url;
    if (!src) return '';
    return `<div class="fc-media"><a href="${src}" target="_blank" rel="noopener noreferrer" download="${name}" class="fc-media__link">📄 ${name}</a></div>`;
  }
  if (tipo === 'youtube') {
    const id = extractYouTubeId(c.mediaUrl);
    if (!id) {
      return url ? `<div class="fc-media"><a href="${url}" target="_blank" rel="noopener noreferrer" class="fc-media__link">▶ Ver vídeo en YouTube</a></div>` : '';
    }
    return `
      <div class="fc-media">
        <a href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}" target="_blank" rel="noopener noreferrer" class="fc-media__link">▶ Ver vídeo en YouTube</a>
      </div>`;
  }
  return '';
}

function flipHtml(c) {
  const tipo = c.formato || 'texto';
  const showBadge = tipo !== 'texto';
  return `
    <div class="flip" data-id="${escapeHtml(c.id)}">
      <div class="flip__inner">
        <div class="flip__face flip__face--front">
          <span class="ficha__sub">${escapeHtml(c.tema || 'General')}${showBadge ? ` · ${escapeHtml(formatoBadge(tipo))}` : ''}</span>
          <p>${escapeHtml(c.pregunta)}</p>
          ${mediaMarkup(c)}
          <small>toca para ver respuesta</small>
        </div>
        <div class="flip__face flip__face--back">
          <p>${escapeHtml(c.respuesta)}</p>
        </div>
      </div>
      <div class="flip__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-del-fc="${escapeHtml(c.id)}">Eliminar</button>
        <button type="button" class="btn btn--primary btn--sm" data-state-fc="${escapeHtml(c.id)}">${c.estudiada ? 'Marcar pendiente' : 'Estudiada ✓'}</button>
      </div>
    </div>
  `;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

export function render(container) {
  let cards = getFlashcards();

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Flashcards</span>
        <h1>Estudio con tarjetas</h1>
        <p>Repasa conceptos con tarjetas de memoria en texto, PDF, YouTube, audio o imágenes.</p>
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
            <label for="fc-formato">Formato de contenido</label>
            <select id="fc-formato" name="formato">
              ${FORMATOS.map((f) => `<option value="${f.id}">${escapeHtml(f.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="fc-pregunta">Pregunta / frente</label>
            <input id="fc-pregunta" name="pregunta" type="text" required placeholder="Ej. ¿Qué valora la escala de Glasgow?" />
          </div>
          <div class="field">
            <label for="fc-respuesta">Respuesta / reverso</label>
            <textarea id="fc-respuesta" name="respuesta" rows="3" required placeholder="Nivel de conciencia: apertura ocular, respuesta verbal y motora…"></textarea>
          </div>
          <div class="field" data-fc-media-group="pdf" hidden>
            <label for="fc-pdf-file">Adjuntar PDF <small>(máx. 5 MB)</small></label>
            <input id="fc-pdf-file" type="file" accept="application/pdf,.pdf" />
            <label for="fc-pdf-url" style="margin-top:8px;">O enlace directo al PDF <small>(opcional)</small></label>
            <input id="fc-pdf-url" name="pdfUrl" type="url" placeholder="https://ejemplo.com/guia.pdf" />
          </div>
          <div class="field" data-fc-media-group="youtube" hidden>
            <label for="fc-yt-url">URL del vídeo de YouTube</label>
            <input id="fc-yt-url" name="ytUrl" type="url" placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div class="field" data-fc-media-group="audio" hidden>
            <label for="fc-audio-file">Adjuntar audio <small>(MP3, WAV, M4A, OGG · máx. 5 MB)</small></label>
            <input id="fc-audio-file" type="file" accept="audio/*" />
            <label for="fc-audio-url" style="margin-top:8px;">O enlace directo de audio <small>(opcional)</small></label>
            <input id="fc-audio-url" name="audioUrl" type="url" placeholder="https://ejemplo.com/audio.mp3" />
          </div>
          <div class="field" data-fc-media-group="imagen" hidden>
            <label for="fc-img-file">Adjuntar imagen <small>(PNG, JPG, WebP · máx. 5 MB)</small></label>
            <input id="fc-img-file" type="file" accept="image/*" />
            <label for="fc-img-url" style="margin-top:8px;">O enlace directo de imagen <small>(opcional)</small></label>
            <input id="fc-img-url" name="imgUrl" type="url" placeholder="https://ejemplo.com/imagen.png" />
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
  const form = backdrop.querySelector('#fc-form');
  const formatoSelect = form.querySelector('#fc-formato');

  function syncMediaFields() {
    const tipo = formatoSelect.value || 'texto';
    form.querySelectorAll('[data-fc-media-group]').forEach((el) => {
      el.hidden = el.dataset.fcMediaGroup !== tipo;
    });
  }

  formatoSelect.addEventListener('change', syncMediaFields);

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
          if (e.target.closest('button, a, audio, iframe, video')) return;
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
          updateFlashcard(c.id, { estudiada: !c.estudiada, repasos: (c.repasos || 0) + (c.estudiada ? 0 : 1) });
          notify(c.estudiada ? 'Marcada como pendiente.' : '¡Estudiada! Sigue así.', 'ok');
          renderCards();
        });
      });
    });
  }

  container.querySelector('[data-nueva-fc]').addEventListener('click', () => {
    form.reset();
    syncMediaFields();
    backdrop.hidden = false;
  });
  backdrop.querySelectorAll('[data-cerrar-fc]').forEach((btn) =>
    btn.addEventListener('click', () => {
      backdrop.hidden = true;
    })
  );
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.hidden = true;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const formato = String(data.get('formato') || 'texto');
    let mediaData = '';
    let mediaUrl = '';
    let mediaName = '';

    try {
      if (formato === 'pdf') {
        const file = form.querySelector('#fc-pdf-file')?.files?.[0];
        if (file) {
          if (file.size > MAX_FILE_BYTES) {
            notify('El PDF supera los 5 MB permitidos.', 'error');
            return;
          }
          mediaData = await readFileAsDataUrl(file);
          mediaName = file.name;
        } else {
          mediaUrl = String(data.get('pdfUrl') || '').trim();
          mediaName = mediaUrl ? 'Documento PDF' : '';
        }
      } else if (formato === 'youtube') {
        mediaUrl = String(data.get('ytUrl') || '').trim();
        if (mediaUrl && !extractYouTubeId(mediaUrl) && !/^https?:\/\//i.test(mediaUrl)) {
          notify('Ingresa una URL válida de YouTube.', 'error');
          return;
        }
        mediaName = 'Vídeo de YouTube';
      } else if (formato === 'audio') {
        const file = form.querySelector('#fc-audio-file')?.files?.[0];
        if (file) {
          if (file.size > MAX_FILE_BYTES) {
            notify('El audio supera los 5 MB permitidos.', 'error');
            return;
          }
          mediaData = await readFileAsDataUrl(file);
          mediaName = file.name;
        } else {
          mediaUrl = String(data.get('audioUrl') || '').trim();
          mediaName = mediaUrl ? 'Audio' : '';
        }
      } else if (formato === 'imagen') {
        const file = form.querySelector('#fc-img-file')?.files?.[0];
        if (file) {
          if (file.size > MAX_FILE_BYTES) {
            notify('La imagen supera los 5 MB permitidos.', 'error');
            return;
          }
          mediaData = await readFileAsDataUrl(file);
          mediaName = file.name;
        } else {
          mediaUrl = String(data.get('imgUrl') || '').trim();
          mediaName = mediaUrl ? 'Imagen' : '';
        }
      }
    } catch (err) {
      notify(err?.message || 'No se pudo adjuntar el archivo.', 'error');
      return;
    }

    addFlashcard({
      pregunta: String(data.get('pregunta') || '').trim(),
      respuesta: String(data.get('respuesta') || '').trim(),
      tema: String(data.get('tema') || '').trim(),
      formato,
      mediaData,
      mediaUrl,
      mediaName,
    });
    form.reset();
    syncMediaFields();
    backdrop.hidden = true;
    notify('Flashcard creada.', 'ok');
    renderCards();
  });

  renderCards();
}