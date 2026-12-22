/* ============================================
   views/estudiante/configuracion.js
   Configuración:
   - Ajustar colores (Oscuro / Claro / Automático)
   - Paleta de acentos (presets + personalizada)
   - Idioma
   - Cerrar sesión
   ============================================ */

import { getPrefs } from '../../store.js';
import { exportAll, importAll, resetAll } from '../../store.js';
import { cerrarSesion, borrarDatosServidor, empujarTodo } from '../../sync.js';
import { conServidor } from '../../api.js';
import { setTheme, setLang, PALETTES, getAccentState, setAccent, resetAccent, applyAccentVars } from '../../theme.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

export function render(container) {
  const prefs = getPrefs();
  const theme = prefs.theme || 'auto';
  const lang = prefs.lang || 'es';
  const accent = getAccentState();

  const THEME_OPTS = [
    { key: 'auto', nombre: 'Automático', desc: 'Sigue la preferencia del sistema' },
    { key: 'light', nombre: 'Claro', desc: 'Paleta clara de NurseCorum' },
    { key: 'dark', nombre: 'Oscuro', desc: 'Paleta oscura para la noche' },
  ];

  const PALETTE_KEYS = Object.keys(PALETTES);

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Configuración</span>
      <h1>Ajustes</h1>
      <p>Personaliza la experiencia de tu cuenta.</p>
    </div>

    <div class="calc-layout">
      <div class="stu-panel">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Ajustar colores</h2>
          <span class="stu-hint" data-tema-actual>${escapeHtml(THEME_OPTS.find((t) => t.key === theme)?.nombre || 'Automático')}</span>
        </div>

        <h3 class="stu-subhead" style="margin-top:0">Tono del tema</h3>
        <div class="theme-opts" data-theme-opts>
          ${THEME_OPTS.map(
            (t) => `
            <button type="button" class="theme-opt${t.key === theme ? ' is-active' : ''}" data-theme="${t.key}">
              <span class="theme-opt__swatch theme-opt__swatch--${t.key}" aria-hidden="true"></span>
              <div>
                <strong>${t.nombre}</strong>
                <small>${t.desc}</small>
              </div>
            </button>`
          ).join('')}
        </div>

        <h3 class="stu-subhead">Paleta de acento</h3>
        <p class="stu-hint">Elige una combinación por defecto o crea la tuya más abajo.</p>
        <div class="pal-grid" data-pal-grid>
          ${PALETTE_KEYS.map(
            (key) => `
            <button type="button" class="pal-sw${(accent.preset || 'petrol') === key ? ' is-active' : ''}" data-pal="${key}" style="--sw-a:${PALETTES[key].accent};--sw-b:${PALETTES[key].accent2}">
              <span class="pal-sw__dot" aria-hidden="true"></span>
              <small>${PALETTES[key].nombre}</small>
            </button>`
          ).join('')}
        </div>

        <h3 class="stu-subhead">Paleta personalizada</h3>
        <div class="field-row">
          <div class="field">
            <label for="pal-a">Color principal</label>
            <span class="pal-pick">
              <input type="color" id="pal-a" data-pal-a value="${(accent.accent || PALETTES.petrol.accent).toUpperCase()}" />
              <code data-pal-a-hex>${(accent.accent || PALETTES.petrol.accent).toUpperCase()}</code>
            </span>
            <small class="stu-hint">Azul de botones, enlaces y acentos.</small>
          </div>
          <div class="field">
            <label for="pal-b">Color cálido</label>
            <span class="pal-pick">
              <input type="color" id="pal-b" data-pal-b value="${(accent.accent2 || PALETTES.petrol.accent2).toUpperCase()}" />
              <code data-pal-b-hex>${(accent.accent2 || PALETTES.petrol.accent2).toUpperCase()}</code>
            </span>
            <small class="stu-hint">Ámbar de botones cálidos y atenciones.</small>
          </div>
        </div>
        <button type="button" class="btn btn--ghost btn--sm" data-pal-restore>Restablecer paleta por defecto</button>
      </div>

      <div class="stu-panel">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Idioma</h2>
          <span class="stu-hint">${lang === 'en' ? 'Español · English' : 'Español · English'}</span>
        </div>
        <div class="theme-opts" data-lang-opts>
          <button type="button" class="theme-opt${lang === 'es' ? ' is-active' : ''}" data-lang="es">
            <span class="theme-opt__flag">🇪🇸</span>
            <div><strong>Español</strong><small>Idioma por defecto de NurseCorum</small></div>
          </button>
          <button type="button" class="theme-opt${lang === 'en' ? ' is-active' : ''}" data-lang="en">
            <span class="theme-opt__flag">🇬🇧</span>
            <div><strong>English</strong><small>English interface preference</small></div>
          </button>
        </div>
      </div>
    </div>

    <div class="stu-panel">
      <h2 class="h2-inline">Datos y respaldo</h2>
      <p class="muted">${
        conServidor()
          ? 'Tus datos se guardan en la base de datos de NurseCorum y este navegador guarda una copia de trabajo. Descarga una copia de seguridad o restaura un respaldo anterior en JSON.'
          : 'Tus datos se guardan en este navegador (IndexedDB). Descarga una copia de seguridad o restaura un respaldo anterior en JSON.'
      }</p>
      <div class="cfg-data-actions">
        <button type="button" class="btn btn--primary btn--sm" data-export>↧ Exportar mis datos</button>
        <label class="btn btn--ghost btn--sm">
          ↥ Importar respaldo
          <input type="file" accept="application/json,.json" data-import hidden />
        </label>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-import-clear>Restablecer todo</button>
      </div>
    </div>

    <div class="stu-panel stu-panel--aca">
      <h2 class="h2-inline">Aviso importante</h2>
      <p class="muted">
        NurseCorum es una herramienta de apoyo académico. El contenido de la biblioteca y
        los valores de signos vitales <strong>no sustituyen el criterio clínico profesional</strong>
        ni una atención médica real. Verifica siempre con fuentes oficiales y personal de salud.
      </p>
    </div>

    <div class="stu-panel">
      <h2 class="h2-inline">Sesión</h2>
      <p class="muted">Vas a cerrar tu sesión en este navegador. Tus datos permanecen guardados.</p>
      <button type="button" class="btn btn--danger-ghost" id="cfg-logout">Cerrar sesión</button>
    </div>
  `;

  container.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.theme);
      container.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      container.querySelector('[data-tema-actual]').textContent = btn.querySelector('strong').textContent;
      notify('Tema actualizado.', 'ok');
    });
  });

  container.querySelectorAll('[data-pal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.pal;
      setAccent({ preset: key, accent: PALETTES[key].accent, accent2: PALETTES[key].accent2 });
      render(container);
      notify(`Paleta "${PALETTES[key].nombre}" aplicada.`, 'ok');
    });
  });

  const palA = container.querySelector('[data-pal-a]');
  const palB = container.querySelector('[data-pal-b]');
  const palAHex = container.querySelector('[data-pal-a-hex]');
  const palBHex = container.querySelector('[data-pal-b-hex]');

  [palA, palB].forEach((input) => {
    input.addEventListener('input', () => {
      applyAccentVars(palA.value, palB.value);
      palAHex.textContent = palA.value.toUpperCase();
      palBHex.textContent = palB.value.toUpperCase();
    });
    input.addEventListener('change', () => {
      setAccent({ preset: 'custom', accent: palA.value, accent2: palB.value });
      render(container);
      notify('Paleta personalizada guardada.', 'ok');
    });
  });

  container.querySelector('[data-pal-restore]').addEventListener('click', () => {
    resetAccent();
    render(container);
    notify('Paleta restablecida a la de NurseCorum.', 'info');
  });

  container.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      container.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      notify('Idioma guardado.', 'ok');
    });
  });

  container.querySelector('#cfg-logout').addEventListener('click', () => {
    cerrarSesion();
    notify('Sesión cerrada. ¡Hasta pronto!', 'info');
    window.location.hash = '/login';
  });

  /* ---- Datos y respaldo ---- */

  container.querySelector('[data-export]').addEventListener('click', () => {
    const payload = exportAll();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NurseCorum-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Respaldo descargado.', 'ok');
  });

  const fileInput = container.querySelector('[data-import]');
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const n = await importAll(payload);
      await empujarTodo();
      notify(`Respaldo restaurado (${n} secciones).`, 'ok');
      render(container);
    } catch (e) {
      notify('El archivo de respaldo no es válido.', 'error');
    } finally {
      fileInput.value = '';
    }
  });

  container.querySelector('[data-import-clear]').addEventListener('click', async () => {
    const aviso = conServidor()
      ? 'Esto borrará todos tus datos en el servidor y en este navegador, y no se puede deshacer. ¿Continuar?'
      : 'Esto borrará todos tus datos en este navegador y no se puede deshacer. ¿Continuar?';
    if (!window.confirm(aviso)) return;
    await borrarDatosServidor();
    resetAll();
    window.location.hash = '/login';
    window.location.reload();
  });
}
