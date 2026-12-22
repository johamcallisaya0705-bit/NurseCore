/* ============================================
   views/sobre-nosotros.js
   La presentación original de NurseCorum (hero,
   propuesta, objetivos, diferencia, funcionalidades
   y equipo) montada dentro de la app como vista
   de pantalla completa.
   ============================================ */

import { initHero } from '../hero-particles.js';
import { initScrollAnimations } from '../scroll-animations.js';
import { NurseCorumLogoBlock, initNurseCorumLogo } from '../components/nursecorum-logo.js';

export function render(container) {
  const tpl = document.getElementById('tpl-sobre-nosotros');
  if (!tpl) {
    container.innerHTML = '<div class="view-head"><h1>Sobre nosotros</h1></div>';
    return () => {};
  }

  container.innerHTML = '';
  container.appendChild(tpl.content.cloneNode(true));

  const logoSlot = container.querySelector('[data-sobre-logo]');
  if (logoSlot) {
    logoSlot.innerHTML = NurseCorumLogoBlock({ animate: true, showWordmark: true, size: 'lg', showReplay: false });
    initNurseCorumLogo(logoSlot);
  }

  const back = document.createElement('a');
  back.className = 'back-to-app';
  back.href = '#/inicio';
  back.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
    <span>Volver a la app</span>
  `;
  container.appendChild(back);

  /* Enlaces internos de la sección: scroll suave en lugar de cambio de ruta */
  const scroller = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const targetId = a.getAttribute('href').replace(/^#/, '');
    if (!targetId || targetId.startsWith('/')) return;
    const el = container.querySelector(`#${targetId}`);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', `#/sobre-nosotros`);
  };
  container.addEventListener('click', scroller);

  const canvas = container.querySelector('#hero-canvas');
  const stopHero = initHero(canvas);
  const stopScroll = initScrollAnimations(container);

  return () => {
    container.removeEventListener('click', scroller);
    stopHero();
    stopScroll();
  };
}

