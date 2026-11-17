import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  container.innerHTML = `${panelHead('Inteligencia artificial','NurseCore AI','Asistente clínico de apoyo. No sustituye al profesional ni genera prescripciones autónomas.')}
    <div class="notice notice--copy"><strong>Privacidad:</strong> no envíes datos identificables de pacientes. El servicio requiere configuración de API en el servidor.</div>
    <div class="clinical-form">
      <div class="field"><label for="ai-prompt">Consulta</label><textarea id="ai-prompt" rows="4" placeholder="Ej. Diferencias entre diagnósticos NANDA para dolor agudo y crónico..."></textarea></div>
      <div class="field-row">
        <div class="field"><label for="ai-mode">Modo</label><select id="ai-mode"><option value="asistente">Asistente clínico</option><option value="pae">Apoyo PAE</option><option value="caso">Caso simulado</option></select></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="ai-send">Consultar</button></div>
      </div>
    </div>
    <div class="stu-panel"><h2 class="h2-inline">Respuesta</h2><div id="ai-response" class="muted">Sin consultas aún.</div></div>
    ${disclaimer('La IA puede cometer errores. Verifica con fuentes oficiales y tu criterio profesional.')}`;

  container.querySelector('#ai-send').addEventListener('click', async () => {
    const prompt = container.querySelector('#ai-prompt').value.trim();
    if (!prompt) { notify('Escribe una consulta.', 'error'); return; }
    const mode = container.querySelector('#ai-mode').value;
    const out = container.querySelector('#ai-response');
    out.textContent = 'Consultando...';
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, mode }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        out.innerHTML = `<p class="muted">${escapeHtml(data.error || 'El servicio de IA necesita configuración (OPENAI_API_KEY) en el servidor.')}</p>`;
        return;
      }
      out.innerHTML = `<p>${escapeHtml(data.answer || 'Sin respuesta.')}</p>${data.source ? `<p class="stu-hint">Fuente: ${escapeHtml(data.source)}</p>` : ''}`;
    } catch (e) {
      out.innerHTML = `<p class="muted">No se pudo conectar con el servidor. Modo offline: servicio de IA no disponible.</p>`;
    }
  });
}