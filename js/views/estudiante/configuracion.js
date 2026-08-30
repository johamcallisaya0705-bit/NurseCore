/* ============================================
   views/estudiante/configuracion.js
   Configuración:
   - Ajustar colores (Oscuro / Claro / Automático)
   - Idioma
   - Cerrar sesión
   ============================================ */

import { logout } from '../../store.js';
import { getPrefs } from '../../store.js';
import { setTheme, setLang } from '../../theme.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

export function render(container) {
  const prefs = getPrefs();
  const theme = prefs.theme || 'auto';
  const lang = prefs.lang || 'es';

  const THEME_OPTS = [
    { key: 'auto', nombre: 'Automático', desc: 'Sigue la preferencia del sistema' },
    { key: 'light', nombre: 'Claro', desc: 'Paleta clara de NurseCore' },
    { key: 'dark', nombre: 'Oscuro', desc: 'Paleta oscura para la noche' },
  ];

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
      </div>

      <div class="stu-panel">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Idioma</h2>
          <span class="stu-hint">${lang === 'en' ? 'Español · English' : 'Español · English'}</span>
        </div>
        <div class="theme-opts" data-lang-opts>
          <button type="button" class="theme-opt${lang === 'es' ? ' is-active' : ''}" data-lang="es">
            <span class="theme-opt__flag">🇪🇸</span>
            <div><strong>Español</strong><small>Idioma por defecto de NurseCore</small></div>
          </button>
          <button type="button" class="theme-opt${lang === 'en' ? ' is-active' : ''}" data-lang="en">
            <span class="theme-opt__flag">🇬🇧</span>
            <div><strong>English</strong><small>English interface preference</small></div>
          </button>
        </div>
      </div>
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

  container.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      container.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      notify('Idioma guardado.', 'ok');
    });
  });

  container.querySelector('#cfg-logout').addEventListener('click', () => {
    logout();
    notify('Sesión cerrada. ¡Hasta pronto!', 'info');
    window.location.hash = '/login';
  });
}