import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

const MODES = [
  { value: 'asistente', label: 'Asistente clínico' },
  { value: 'pae', label: 'Apoyo PAE' },
  { value: 'caso', label: 'Caso simulado' },
  { value: 'medicamentos', label: 'Medicamentos' },
  { value: 'nanda-noc-nic', label: 'NANDA / NOC / NIC' },
];

const FAV_KEY = 'nursecorum_ai_favs';
function getFavs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } }
function saveFavs(items) { localStorage.setItem(FAV_KEY, JSON.stringify(items.slice(0, 30))); }

function defaultRefs(mode) {
  if (mode === 'nanda-noc-nic' || mode === 'pae') return ['NANDA-I (2021-2023), Diagnósticos enfermeros', 'NOC (Resultados de Enfermería), indicadores', 'NIC (Intervenciones de Enfermería), actividades'];
  if (mode === 'medicamentos') return ['Vademécum / ficha técnica del medicamento', 'Protocolos institucionales de administración segura', 'Guía de farmacología clínica'];
  if (mode === 'caso') return ['Guías de práctica clínica', 'Valoración por patrones funcionales', 'Razonamiento clínico de enfermería'];
  return ['NANDA-I (2021-2023), Diagnóstico enfermero', 'Protocolos y guías clínicas vigentes', 'Biblioteca NurseCorum'];
}

export function render(container) {
  container.innerHTML = `
    <div class="ai-page">
      <div class="view-head" style="margin-bottom:10px;">
        <span class="eyebrow">Inteligencia artificial</span>
        <h1>NURSE CORE AI</h1>
        <p>Asistente de apoyo clínico y académico. Verifica siempre con supervisión humana.</p>
      </div>

      <div class="ai-shell">
        <div class="ai-mode-row">
          <label class="ai-mode-label" for="ai-mode">Modo:</label>
          <select id="ai-mode" class="ai-mode-select">
            ${MODES.map((m) => `<option value="${escapeHtml(m.value)}">${escapeHtml(m.label)}</option>`).join('')}
          </select>
          <span class="ai-mode-hint">Elige el tipo de consulta</span>
        </div>

        <div class="ai-input-row">
          <input id="ai-prompt" class="ai-input" type="text" placeholder="Consulta..." aria-label="Consulta" />
          <button class="ai-send-btn" type="button" id="ai-send" aria-label="Enviar consulta">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/></svg>
          </button>
        </div>
        <p class="stu-hint" id="ai-attach-note" style="margin-top:8px;">Puedes preguntar por diagnósticos, intervenciones, medicamentos o casos. No envíes datos identificables de pacientes.</p>

        <div class="ai-response-box">
          <div class="ai-response-box__head">
            <h2>Respuesta de Nurse Core AI</h2>
            <div class="ai-response-actions">
              <button type="button" class="ai-action-btn" id="ai-copy" title="Copiar" aria-label="Copiar"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copiar</span></button>
              <button type="button" class="ai-action-btn" id="ai-fav" title="Favoritos" aria-label="Guardar en favoritos"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9L12 3z"/></svg><span>Favoritos</span></button>
              <button type="button" class="ai-action-btn" id="ai-share" title="Compartir" aria-label="Compartir"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5 8.6 10.5"/></svg><span>Compartir</span></button>
            </div>
          </div>
          <div id="ai-response" class="ai-response-box__body muted">Sin consultas aún. Escribe una consulta y presiona enviar.</div>
        </div>

        <div class="ai-refs">
          <h3 class="ai-refs__title">Referencias sugeridas:</h3>
          <ul id="ai-refs-list" class="ai-refs__list">
            ${defaultRefs('asistente').map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="notice notice--copy" style="margin-top:14px;">
        <strong>Supervisión humana obligatoria:</strong> las respuestas de Nurse Core AI pueden contener errores. Verifícalas con criterio profesional y fuentes oficiales antes de usarlas.
      </div>
      ${disclaimer('La IA puede cometer errores. Verifica con fuentes oficiales y tu criterio profesional. No envíes datos identificables de pacientes.')}
    </div>
  `;

  const promptEl = container.querySelector('#ai-prompt');
  const modeEl = container.querySelector('#ai-mode');
  const out = container.querySelector('#ai-response');
  const refsList = container.querySelector('#ai-refs-list');
  let lastAnswer = '';
  let lastPrompt = '';

  const savedMode = window.sessionStorage.getItem('nc_ai_mode');
  if (savedMode && MODES.some((m) => m.value === savedMode)) {
    modeEl.value = savedMode;
    window.sessionStorage.removeItem('nc_ai_mode');
  }
  const prefill = window.sessionStorage.getItem('nc_ai_prefill');
  if (prefill) {
    promptEl.value = prefill;
    window.sessionStorage.removeItem('nc_ai_prefill');
    setTimeout(() => promptEl.focus(), 50);
  }

  function setRefs(mode) {
    refsList.innerHTML = defaultRefs(mode).map((r) => `<li>${escapeHtml(r)}</li>`).join('');
  }
  modeEl.addEventListener('change', () => setRefs(modeEl.value));

  async function send() {
    const prompt = String(promptEl.value || '').trim();
    if (!prompt) { notify('Escribe una consulta.', 'error'); promptEl.focus(); return; }
    const mode = modeEl.value;
    lastPrompt = prompt;
    out.textContent = 'Consultando...';
    out.classList.add('muted');
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, mode }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastAnswer = data.error || 'El servicio de IA necesita configuración (OPENAI_API_KEY) en el servidor.';
        out.classList.remove('muted');
        out.innerHTML = `<p class="muted">${escapeHtml(lastAnswer)}</p>`;
        return;
      }
      lastAnswer = data.answer || 'Sin respuesta.';
      out.classList.remove('muted');
      const refs = Array.isArray(data.references) && data.references.length ? data.references : defaultRefs(mode);
      refsList.innerHTML = refs.map((r) => `<li>${escapeHtml(String(r))}</li>`).join('');
      out.innerHTML = `<p style="white-space:pre-wrap;">${escapeHtml(lastAnswer)}</p>${data.source ? `<p class="stu-hint" style="margin-top:10px;">Fuente: ${escapeHtml(data.source)}</p>` : ''}<p class="stu-hint" style="margin-top:10px;">Respuesta de apoyo. Requiere supervisión humana.</p>`;
    } catch (e) {
      lastAnswer = 'No se pudo conectar con el servidor. Modo offline: servicio de IA no disponible.';
      out.classList.remove('muted');
      out.innerHTML = `<p class="muted">${escapeHtml(lastAnswer)}</p>`;
    }
  }

  container.querySelector('#ai-send').addEventListener('click', send);
  promptEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); send(); }
  });

  container.querySelector('#ai-copy').addEventListener('click', async () => {
    const text = lastAnswer || out.textContent || '';
    if (!text.trim() || text.includes('Sin consultas')) { notify('No hay respuesta para copiar.', 'error'); return; }
    try { await navigator.clipboard.writeText(text); notify('Respuesta copiada.', 'ok'); }
    catch { notify('No se pudo copiar automáticamente.', 'error'); }
  });

  container.querySelector('#ai-fav').addEventListener('click', () => {
    if (!lastPrompt || !lastAnswer) { notify('Realiza una consulta para guardarla en favoritos.', 'error'); return; }
    const favs = getFavs();
    favs.unshift({ id: Date.now(), prompt: lastPrompt, answer: lastAnswer, mode: modeEl.value, fecha: new Date().toISOString() });
    saveFavs(favs);
    notify('Guardado en favoritos (local).', 'ok');
  });

  container.querySelector('#ai-share').addEventListener('click', async () => {
    const text = lastAnswer ? `Nurse Core AI\nConsulta: ${lastPrompt}\n\nRespuesta:\n${lastAnswer}` : '';
    if (!text) { notify('No hay respuesta para compartir.', 'error'); return; }
    if (navigator.share) {
      try { await navigator.share({ title: 'Nurse Core AI', text }); return; } catch (_) { /* fallback */ }
    }
    try { await navigator.clipboard.writeText(text); notify('Contenido copiado para compartir.', 'ok'); }
    catch { notify('No se pudo compartir en este dispositivo.', 'error'); }
  });
}
