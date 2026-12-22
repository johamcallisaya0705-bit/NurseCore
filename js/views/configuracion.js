/* ============================================
   views/configuracion.js
   Configuración unificada (Estudiante / Profesional)
   - Aspecto (tema, paleta, tamaño y tipo de fuente)
   - Historial
   - Idioma (app / chat IA / notificaciones)
   - Notificaciones (Primario / Secundario)
   ============================================ */

import { getPrefs, savePrefs, getSearchHistory, clearSearchHistory, getProfile, getClinicalRecords, exportAll, importAll, resetAll } from '../store.js';
import { cerrarSesion, borrarDatosServidor, empujarTodo } from '../sync.js';
import { conServidor } from '../api.js';
import { setTheme, PALETTES, getAccentState, setAccent, resetAccent, applyAccentVars, applyPrefs } from '../theme.js';
import { escapeHtml } from '../router.js';
import { notify } from '../toast.js';
import { currentUser } from '../store.js';

const SECTIONS = [
  { id: 'aspecto', label: 'Aspecto' },
  { id: 'historial', label: 'Historial' },
  { id: 'idioma', label: 'Idioma' },
  { id: 'notificaciones', label: 'Notificaciones' },
];

export function render(container) {
  const user = currentUser();
  if (!user) return;
  let section = container.__cfgSection || 'aspecto';
  if (!SECTIONS.some(s => s.id === section)) section = 'aspecto';

  const prefs = getPrefs();
  const accent = getAccentState();
  const theme = prefs.theme || 'auto';
  const fontScale = Number(prefs.fontScale) || 100;
  const fontFamily = prefs.fontFamily || 'default';

  const THEME_OPTS = [
    { key: 'auto', nombre: 'Automático', desc: 'Sigue la preferencia del sistema' },
    { key: 'light', nombre: 'Claro', desc: 'Paleta clara de NurseCorum' },
    { key: 'dark', nombre: 'Oscuro', desc: 'Paleta oscura para la noche' },
  ];

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Configuración</span>
      <h1>Ajustes</h1>
      <p>Personaliza la experiencia de tu cuenta.</p>
    </div>

    <div class="config-layout">
      <aside class="config-nav stu-panel">
        <h2 class="h2-inline">Secciones</h2>
        <div class="config-nav__list">
          ${SECTIONS.map(s => `
            <button type="button" class="config-nav__item ${s.id === section ? 'is-active' : ''}" data-cfg-section="${s.id}">
              <span>${s.label}</span>
            </button>`).join('')}
        </div>
      </aside>

      <div class="config-content">
        ${section === 'aspecto' ? renderAspecto(theme, accent, fontScale, fontFamily, THEME_OPTS) : ''}
        ${section === 'historial' ? renderHistorial(user) : ''}
        ${section === 'idioma' ? renderIdioma(prefs) : ''}
        ${section === 'notificaciones' ? renderNotificaciones(prefs) : ''}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-cfg-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      container.__cfgSection = btn.dataset.cfgSection;
      render(container);
    });
  });

  if (section === 'aspecto') bindAspecto(container);
  if (section === 'historial') bindHistorial(container);
  if (section === 'idioma') bindIdioma(container);
  if (section === 'notificaciones') bindNotificaciones(container);
}

function renderAspecto(theme, accent, fontScale, fontFamily, THEME_OPTS) {
  const PALETTE_KEYS = Object.keys(PALETTES);
  return `
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Aspecto</h2>
        <span class="stu-hint" data-tema-actual>${escapeHtml(THEME_OPTS.find((t) => t.key === theme)?.nombre || 'Automático')}</span>
      </div>

      <h3 class="stu-subhead" style="margin-top:0">Modo oscuro / claro</h3>
      <div class="theme-opts" data-theme-opts>
        ${THEME_OPTS.map((t) => `
          <button type="button" class="theme-opt${t.key === theme ? ' is-active' : ''}" data-theme="${t.key}">
            <span class="theme-opt__swatch theme-opt__swatch--${t.key}" aria-hidden="true"></span>
            <div>
              <strong>${t.nombre}</strong>
              <small>${t.desc}</small>
            </div>
          </button>`).join('')}
      </div>

      <h3 class="stu-subhead">Paleta</h3>
      <p class="stu-hint">Elige una combinación por defecto o crea la tuya.</p>
      <div class="pal-grid" data-pal-grid>
        ${PALETTE_KEYS.map((key) => `
          <button type="button" class="pal-sw${(accent.preset || 'petrol') === key ? ' is-active' : ''}" data-pal="${key}" style="--sw-a:${PALETTES[key].accent};--sw-b:${PALETTES[key].accent2}">
            <span class="pal-sw__dot" aria-hidden="true"></span>
            <small>${PALETTES[key].nombre}</small>
          </button>`).join('')}
      </div>

      <h3 class="stu-subhead">Paleta personalizada</h3>
      <div class="field-row">
        <div class="field">
          <label for="pal-a">Color principal</label>
          <span class="pal-pick">
            <input type="color" id="pal-a" data-pal-a value="${(accent.accent || PALETTES.petrol.accent).toUpperCase()}" />
            <code data-pal-a-hex>${(accent.accent || PALETTES.petrol.accent).toUpperCase()}</code>
          </span>
        </div>
        <div class="field">
          <label for="pal-b">Color cálido</label>
          <span class="pal-pick">
            <input type="color" id="pal-b" data-pal-b value="${(accent.accent2 || PALETTES.petrol.accent2).toUpperCase()}" />
            <code data-pal-b-hex>${(accent.accent2 || PALETTES.petrol.accent2).toUpperCase()}</code>
          </span>
        </div>
      </div>
      <button type="button" class="btn btn--ghost btn--sm" data-pal-restore>Restablecer paleta por defecto</button>

      <h3 class="stu-subhead">Tamaño y tipo</h3>
      <div class="field-row">
        <div class="field">
          <label for="cfg-font-size">Tamaño de letra: <strong data-font-size-value>${fontScale}%</strong></label>
          <input id="cfg-font-size" type="range" min="90" max="125" step="5" value="${fontScale}" />
        </div>
        <div class="field">
          <label for="cfg-font-family">Tipo de fuente</label>
          <select id="cfg-font-family">
            <option value="default" ${fontFamily === 'default' ? 'selected' : ''}>Predeterminada (NurseCorum)</option>
            <option value="sans" ${fontFamily === 'sans' ? 'selected' : ''}>Sans (IBM Plex Sans)</option>
            <option value="serif" ${fontFamily === 'serif' ? 'selected' : ''}>Serif (Georgia)</option>
            <option value="mono" ${fontFamily === 'mono' ? 'selected' : ''}>Monoespaciada (IBM Plex Mono)</option>
          </select>
        </div>
      </div>
    </section>

    <section class="stu-panel">
      <h2 class="h2-inline">Datos y respaldo</h2>
      <p class="muted">${conServidor()
        ? 'Tus datos se guardan en la base de datos de NurseCorum y este navegador guarda una copia de trabajo. Descarga una copia de seguridad o restaura un respaldo anterior en JSON.'
        : 'Tus datos se guardan en este navegador (IndexedDB/localStorage). Descarga una copia de seguridad o restaura un respaldo anterior en JSON.'}</p>
      <div class="cfg-data-actions">
        <button type="button" class="btn btn--primary btn--sm" data-export>Exportar mis datos</button>
        <label class="btn btn--ghost btn--sm">
          Importar respaldo
          <input type="file" accept="application/json,.json" data-import hidden />
        </label>
        <button type="button" class="btn btn--ghost btn--sm btn--danger-text" data-import-clear>Restablecer todo</button>
      </div>
    </section>
  `;
}

function renderHistorial(user) {
  const profile = getProfile();
  const accountHistory = Array.isArray(profile.historialCuenta) ? profile.historialCuenta : [];
  const searches = getSearchHistory().slice(0, 15);
  let clinical = [];
  try { clinical = (getClinicalRecords() || []).slice(0, 10); } catch (_) { clinical = []; }

  return `
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Historial</h2>
        <span class="stu-hint">Base conectada al almacenamiento local de la app</span>
      </div>
      <p class="muted">Aquí verás actividad reciente de tu cuenta y uso dentro de NurseCorum. La sincronización completa con servidor queda pendiente para eventos avanzados.</p>

      <h3 class="stu-subhead">Actividad de cuenta</h3>
      ${accountHistory.length ? `<ul class="cfg-history-list">${accountHistory.slice(0, 10).map(h => `
        <li class="cfg-history-item">
          <strong>${escapeHtml(h.detalle || h.tipo || 'Actividad')}</strong>
          <span>${h.fecha ? new Date(h.fecha).toLocaleString('es-PE') : ''}</span>
        </li>`).join('')}</ul>` : '<p class="muted">Aún no hay actividad de cuenta registrada.</p>'}

      <h3 class="stu-subhead">Búsquedas recientes</h3>
      ${searches.length ? `<ul class="cfg-history-list">${searches.map(item => `
        <li class="cfg-history-item">
          <strong>${escapeHtml(item.query)}</strong>
          <span>${item.fecha ? new Date(item.fecha).toLocaleString('es-PE') : ''}</span>
        </li>`).join('')}</ul>` : '<p class="muted">Todavía no hay búsquedas registradas.</p>'}
      ${searches.length ? '<button type="button" class="btn btn--ghost btn--sm" data-clear-history>Limpiar historial de búsquedas</button>' : ''}

      <h3 class="stu-subhead">Registros recientes</h3>
      ${clinical.length ? `<ul class="cfg-history-list">${clinical.map(r => `
        <li class="cfg-history-item">
          <strong>${escapeHtml(r.titulo || r.tipo || 'Registro')}</strong>
          <span>${escapeHtml(r.fecha || '')}</span>
        </li>`).join('')}</ul>` : '<p class="muted">No hay registros clínicos/actividad reciente para mostrar.</p>'}
    </section>
  `;
}

function renderIdioma(prefs) {
  const langApp = prefs.langApp || prefs.lang || 'es';
  const langChat = prefs.langChat || 'es';
  const langNotif = prefs.langNotif || 'es';
  const opt = (v, label) => `<option value="${v}">${label}</option>`;
  const langs = `
    ${opt('es', 'Español')}
    ${opt('en', 'English')}
  `;
  return `
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Idioma</h2>
        <span class="stu-hint">Preferencias guardadas por cuenta</span>
      </div>
      <p class="muted">El idioma de la app se aplica al guardar. Los idiomas de chat IA y notificaciones quedan guardados y listos para conectarse cuando esos módulos los consuman.</p>

      <div class="field">
        <label for="cfg-lang-app">Idioma de la app</label>
        <select id="cfg-lang-app">${langs.replace(`value="${langApp}"`, `value="${langApp}" selected`)}</select>
      </div>
      <div class="field">
        <label for="cfg-lang-chat">Idioma del chat IA</label>
        <select id="cfg-lang-chat">${langs.replace(`value="${langChat}"`, `value="${langChat}" selected`)}</select>
      </div>
      <div class="field">
        <label for="cfg-lang-notif">Idioma de notificaciones</label>
        <select id="cfg-lang-notif">${langs.replace(`value="${langNotif}"`, `value="${langNotif}" selected`)}</select>
      </div>

      <button type="button" class="btn btn--primary btn--sm" data-save-langs>Guardar idioma</button>
    </section>
  `;
}

function renderNotificaciones(prefs) {
  const n = prefs.notifications || { primary: {}, secondary: {} };
  const p = n.primary || {};
  const s = n.secondary || {};
  const row = (id, label, desc, checked) => `
    <label class="cfg-toggle">
      <div class="cfg-toggle__text">
        <strong>${label}</strong>
        <small>${desc}</small>
      </div>
      <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} />
    </label>`;

  return `
    <section class="stu-panel">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Notificaciones</h2>
        <span class="stu-hint">Estructura local lista para preferencias</span>
      </div>
      <p class="muted">Configura tus preferencias. El guardado es local por cuenta; el envío push/servidor queda pendiente de integración.</p>

      <h3 class="stu-subhead">Primario</h3>
      <div class="cfg-toggle-list">
        ${row('n-p-enabled', 'Activar notificaciones primarias', 'Avisos importantes de la cuenta y del uso diario.', p.enabled !== false)}
        ${row('n-p-recordatorios', 'Recordatorios', 'Recordatorios y tareas pendientes.', p.recordatorios !== false)}
        ${row('n-p-actualizaciones', 'Actualizaciones importantes', 'Cambios relevantes dentro de NurseCorum.', p.actualizaciones !== false)}
        ${row('n-p-cuenta', 'Seguridad y cuenta', 'Avisos sobre cuenta, acceso y cambios importantes.', p.cuenta !== false)}
      </div>

      <h3 class="stu-subhead">Secundario</h3>
      <div class="cfg-toggle-list">
        ${row('n-s-enabled', 'Activar notificaciones secundarias', 'Comunicaciones opcionales y recomendaciones.', !!s.enabled)}
        ${row('n-s-promociones', 'Novedades y promociones', 'Comunicaciones promocionales (opcional).', !!s.promociones)}
        ${row('n-s-consejos', 'Consejos y recomendaciones', 'Sugerencias de uso y bienestar.', s.consejos !== false)}
      </div>

      <button type="button" class="btn btn--primary btn--sm" data-save-notifs>Guardar notificaciones</button>
    </section>

    <section class="stu-panel">
      <h2 class="h2-inline">Sesión</h2>
      <p class="muted">Vas a cerrar tu sesión en este navegador. Tus datos permanecen guardados.</p>
      <button type="button" class="btn btn--danger-ghost" id="cfg-logout">Cerrar sesión</button>
    </section>
  `;
}

function bindAspecto(container) {
  container.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.theme);
      container.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const actual = container.querySelector('[data-tema-actual]');
      if (actual) actual.textContent = btn.querySelector('strong').textContent;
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
    if (!input) return;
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

  container.querySelector('[data-pal-restore]')?.addEventListener('click', () => {
    resetAccent();
    render(container);
    notify('Paleta restablecida a la de NurseCorum.', 'info');
  });

  const size = container.querySelector('#cfg-font-size');
  const sizeVal = container.querySelector('[data-font-size-value]');
  size?.addEventListener('input', () => {
    const v = Number(size.value) || 100;
    if (sizeVal) sizeVal.textContent = v + '%';
    savePrefs({ ...getPrefs(), fontScale: v });
    applyPrefs();
  });
  container.querySelector('#cfg-font-family')?.addEventListener('change', (e) => {
    savePrefs({ ...getPrefs(), fontFamily: e.target.value });
    applyPrefs();
    notify('Tipo de fuente actualizado.', 'ok');
  });

  container.querySelector('[data-export]')?.addEventListener('click', () => {
    const payload = exportAll();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NurseCorum-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    notify('Respaldo descargado.', 'ok');
  });

  const fileInput = container.querySelector('[data-import]');
  fileInput?.addEventListener('change', async () => {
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
    } finally { fileInput.value = ''; }
  });

  container.querySelector('[data-import-clear]')?.addEventListener('click', async () => {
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

function bindHistorial(container) {
  container.querySelector('[data-clear-history]')?.addEventListener('click', () => {
    clearSearchHistory();
    notify('Historial de búsquedas limpiado.', 'info');
    render(container);
  });
}

function bindIdioma(container) {
  container.querySelector('[data-save-langs]')?.addEventListener('click', () => {
    const langApp = container.querySelector('#cfg-lang-app')?.value || 'es';
    const langChat = container.querySelector('#cfg-lang-chat')?.value || 'es';
    const langNotif = container.querySelector('#cfg-lang-notif')?.value || 'es';
    savePrefs({ ...getPrefs(), langApp, lang: langApp, langChat, langNotif });
    applyPrefs();
    notify('Idiomas guardados. (Idioma de chat IA y notificaciones quedan listos para módulos que los consuman.)', 'ok');
  });
}

function bindNotificaciones(container) {
  container.querySelector('[data-save-notifs]')?.addEventListener('click', () => {
    savePrefs({
      ...getPrefs(),
      notifications: {
        primary: {
          enabled: !!container.querySelector('#n-p-enabled')?.checked,
          recordatorios: !!container.querySelector('#n-p-recordatorios')?.checked,
          actualizaciones: !!container.querySelector('#n-p-actualizaciones')?.checked,
          cuenta: !!container.querySelector('#n-p-cuenta')?.checked,
        },
        secondary: {
          enabled: !!container.querySelector('#n-s-enabled')?.checked,
          promociones: !!container.querySelector('#n-s-promociones')?.checked,
          consejos: !!container.querySelector('#n-s-consejos')?.checked,
        },
      },
    });
    notify('Preferencias de notificaciones guardadas.', 'ok');
  });

  container.querySelector('#cfg-logout')?.addEventListener('click', () => {
    cerrarSesion();
    notify('Sesión cerrada. ¡Hasta pronto!', 'info');
    window.location.hash = '/login';
  });
}

