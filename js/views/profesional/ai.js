import { panelHead, disclaimer, escapeHtml, notify } from './common.js';

export function render(container) {
  container.innerHTML = `${panelHead('Inteligencia artificial','Nurse IA','Asistente de apoyo para estudio y práctica clínica. No sustituye al profesional ni genera prescripciones autónomas.')}
    <div class="notice notice--copy" style="margin-bottom:10px;">
      <strong>Supervisión humana obligatoria:</strong> las respuestas de Nurse IA pueden contener errores. Verifícalas con criterio profesional y fuentes oficiales antes de usarlas.
    </div>
    <div class="notice notice--copy" style="margin-bottom:14px;">
      <strong>Capacidades (diseño):</strong> entiende texto, documentos, fotos, audios y videos; puede generar texto y fotos.
      <span class="muted">La entrada multimodal y la generación de imágenes requieren configuración/backend compatible; mientras tanto, usa texto y adjuntos como referencia local.</span>
    </div>

    <div class="clinical-form">
      <div class="field"><label for="ai-prompt">Consulta</label><textarea id="ai-prompt" rows="5" placeholder="Ej. Diferencias entre diagnósticos NANDA para dolor agudo y crónico..."></textarea></div>
      <div class="field-row">
        <div class="field"><label for="ai-mode">Modo</label><select id="ai-mode"><option value="asistente">Asistente clínico</option><option value="pae">Apoyo PAE</option><option value="caso">Caso simulado</option></select></div>
        <div class="field"><label for="ai-attach">Adjunto (opcional)</label><input id="ai-attach" type="file" accept="image/*,audio/*,video/*,.pdf,.txt,.doc,.docx" /></div>
      </div>
      <p class="stu-hint" id="ai-attach-note">Adjuntos: vista previa/local pendiente de procesamiento multimodal en servidor. No envíes datos identificables de pacientes.</p>
      <div class="field-row">
        <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="ai-send">Consultar</button></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn--ghost" type="button" id="ai-clear">Limpiar</button></div>
      </div>
    </div>

    <div class="stu-panel"><h2 class="h2-inline">Respuesta</h2><div id="ai-response" class="muted">Sin consultas aún.</div></div>
    ${disclaimer('La IA puede cometer errores. Verifica con fuentes oficiales y tu criterio profesional. No envíes datos identificables de pacientes.')}`;

  const attach = container.querySelector('#ai-attach');
  const note = container.querySelector('#ai-attach-note');
  attach?.addEventListener('change', () => {
    const f = attach.files?.[0];
    if (!f) { note.textContent = 'Adjuntos: vista previa/local pendiente de procesamiento multimodal en servidor. No envíes datos identificables de pacientes.'; return; }
    note.textContent = `Adjunto seleccionado: ${f.name} (${Math.ceil(f.size / 1024)} KB). El envío multimodal real está pendiente de backend; la consulta actual se enviará como texto.`;
  });

  container.querySelector('#ai-clear')?.addEventListener('click', () => {
    container.querySelector('#ai-prompt').value = '';
    if (attach) attach.value = '';
    note.textContent = 'Adjuntos: vista previa/local pendiente de procesamiento multimodal en servidor. No envíes datos identificables de pacientes.';
    container.querySelector('#ai-response').innerHTML = '<span class="muted">Sin consultas aún.</span>';
  });

  container.querySelector('#ai-send').addEventListener('click', async () => {
    const prompt = container.querySelector('#ai-prompt').value.trim();
    if (!prompt) { notify('Escribe una consulta.', 'error'); return; }
    const mode = container.querySelector('#ai-mode').value;
    const out = container.querySelector('#ai-response');
    const file = attach?.files?.[0];
    const promptToSend = file
      ? `${prompt}\n\n[Adjunto seleccionado localmente: ${file.name} (${file.type || 'tipo desconocido'}). Nota: procesamiento multimodal pendiente de backend; responde con base en el texto.]`
      : prompt;
    out.textContent = 'Consultando...';
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: promptToSend, mode }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        out.innerHTML = `<p class="muted">${escapeHtml(data.error || 'El servicio de IA necesita configuración (OPENAI_API_KEY) en el servidor.')}</p>`;
        return;
      }
      out.innerHTML = `<p style="white-space:pre-wrap;">${escapeHtml(data.answer || 'Sin respuesta.')}</p>${data.source ? `<p class="stu-hint">Fuente: ${escapeHtml(data.source)}</p>` : ''}<p class="stu-hint">Recuerda: respuesta de apoyo. Requiere supervisión humana.</p>`;
    } catch (e) {
      out.innerHTML = `<p class="muted">No se pudo conectar con el servidor. Modo offline: servicio de IA no disponible.</p>`;
    }
  });
}
