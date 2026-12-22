/**
 * Componente NurseCorum Logo (Animado y Estático)
 */
export function renderNurseCorumLogo({
  animate = true,
  iconOnly = false,
  className = '',
  width = null
} = {}) {
  const viewBox = iconOnly ? '80 25 160 160' : '0 0 680 190';
  const stateClass = animate ? 'play' : 'nc-static';
  const styleAttr = width ? `style="width:${width};"` : '';

  return `
    <svg class="nc-logo-svg ${stateClass} ${className}" viewBox="${viewBox}" ${styleAttr} role="img" aria-label="NurseCorum">
      <circle class="disc" cx="159" cy="104" r="69"/>
      <circle class="ring" cx="159" cy="104" r="69"/>
      <g class="cross">
        <rect class="bar bar-v" x="149" y="66" width="20" height="80" rx="6"/>
        <rect class="bar bar-h" x="119" y="94" width="80" height="20" rx="6"/>
      </g>
      ${iconOnly ? '' : '<text class="word" x="254" y="124">NurseCorum</text>'}
    </svg>
  `.trim();
}

/**
 * Permite reiniciar la animación en un contenedor específico
 */
export function replayNurseCorumLogo(container = document) {
  const svgs = container.querySelectorAll('.nc-logo-svg');
  svgs.forEach((svg) => {
    svg.classList.remove('nc-static', 'play');
    void svg.getBoundingClientRect();
    svg.classList.add('play');
  });
}

/**
 * Reemplaza automáticamente cualquier contenedor con data-nc-logo
 */
export function mountNurseCorumLogos(root = document) {
  root.querySelectorAll('[data-nc-logo]').forEach((el) => {
    const animate = el.dataset.ncAnimate !== 'false';
    const iconOnly = el.dataset.ncIcon === 'true';
    const width = el.dataset.ncWidth || null;
    el.innerHTML = renderNurseCorumLogo({ animate, iconOnly, width });
  });
}

// Compatibilidad con API anterior
export function NurseCorumLogoBlock(opts = {}) {
  const { animate = true, showWordmark = true, showReplay = false, size = '', className = '' } = opts;
  const width = size === 'sm' ? '180px' : size === 'md' ? '280px' : size === 'lg' ? '420px' : null;
  return renderNurseCorumLogo({ animate, iconOnly: !showWordmark, className, width });
}

export function initNurseCorumLogo(root = document) {
  // Compat: el nuevo componente no usa botón de replay.
  return root;
}

export function NurseCorumLogoMarkup(opts = {}) {
  return NurseCorumLogoBlock(opts);
}
