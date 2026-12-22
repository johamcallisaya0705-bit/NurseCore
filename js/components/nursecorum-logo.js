/* ============================================
   components/NurseCorum-logo.js
   Logo animado de NurseCorum (SVG + replay).
   Reutilizable en login, headers o demos.
   ============================================ */

const DEFAULT_TITLE = 'NurseCorum';

/**
 * Devuelve el markup SVG del logo.
 * @param {object} opts
 * @param {boolean} [opts.animate=true] - inicia la animación.
 * @param {boolean} [opts.showWordmark=true] - muestra el texto "NurseCorum".
 * @param {string} [opts.className=''] - clases extra para el <svg>.
 * @param {string} [opts.title='NurseCorum'] - etiqueta accesible.
 */
export function NurseCorumLogoMarkup(opts = {}) {
  const {
    animate = true,
    showWordmark = true,
    className = '',
    title = DEFAULT_TITLE,
  } = opts;

  const classes = ['nc-logo__svg', animate ? 'is-playing' : '', className]
    .filter(Boolean)
    .join(' ');

  const wordmark = showWordmark
    ? '<text class="nc-logo__word" x="254" y="124">NurseCorum</text>'
    : '';

  /* viewBox recortado cuando no hay wordmark para que el isotipo quede centrado */
  const viewBox = showWordmark ? '0 0 640 190' : '70 20 178 168';

  return `
<svg class="${classes}" viewBox="${viewBox}" role="img" aria-label="${escapeAttr(title)}" xmlns="http://www.w3.org/2000/svg">
  <circle class="nc-logo__disc" cx="159" cy="104" r="69"/>
  <circle class="nc-logo__ring" cx="159" cy="104" r="69"/>
  <g class="nc-logo__cross">
    <rect class="nc-logo__bar nc-logo__bar--v" x="149" y="66" width="20" height="80" rx="6"/>
    <rect class="nc-logo__bar nc-logo__bar--h" x="119" y="94" width="80" height="20" rx="6"/>
  </g>
  ${wordmark}
</svg>`.trim();
}

/**
 * Bloque completo: logo + botón opcional de repetición.
 * @param {object} opts
 * @param {boolean} [opts.animate=true]
 * @param {boolean} [opts.showWordmark=true]
 * @param {boolean} [opts.showReplay=false]
 * @param {string} [opts.replayLabel='Repetir animación']
 * @param {string} [opts.className=''] - clases extra para el contenedor.
 * @param {string} [opts.size=''] - variante de tamaño: 'sm' | 'md' | 'lg'.
 */
export function NurseCorumLogoBlock(opts = {}) {
  const {
    animate = true,
    showWordmark = true,
    showReplay = false,
    replayLabel = 'Repetir animación',
    className = '',
    size = '',
  } = opts;

  const sizeClass = size ? `nc-logo--${size}` : '';
  const replay = showReplay
    ? `
      <button type="button" class="nc-logo__replay" data-nc-logo-replay aria-label="${escapeAttr(replayLabel)}">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7"/>
          <path d="M3 4v5h5"/>
        </svg>
        <span>${escapeHtml(replayLabel)}</span>
      </button>`
    : '';

  return `
<div class="nc-logo ${sizeClass} ${className}" data-nc-logo>
  ${NurseCorumLogoMarkup({ animate, showWordmark })}
  ${replay}
</div>`.trim();
}

/** Reinicia la animación de un SVG del logo. */
export function replayNurseCorumLogo(svg) {
  if (!svg) return;
  svg.classList.remove('is-playing');
  // Forzar reflow para reiniciar animaciones CSS.
  void svg.getBoundingClientRect();
  svg.classList.add('is-playing');
}

/**
 * Conecta los botones de replay dentro de `root`.
 * @param {ParentNode} [root=document]
 */
export function initNurseCorumLogo(root = document) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll('[data-nc-logo-replay]').forEach((btn) => {
    if (btn.dataset.ncLogoBound === '1') return;
    btn.dataset.ncLogoBound = '1';
    btn.addEventListener('click', () => {
      const wrap = btn.closest('[data-nc-logo]');
      const svg = wrap ? wrap.querySelector('.nc-logo__svg') : null;
      replayNurseCorumLogo(svg);
    });
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/`/g, '&#96;');
}

