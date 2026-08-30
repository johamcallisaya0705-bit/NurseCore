/* ============================================
   anim.js
   Animaciones de interfaz:
   - Contadores animados ([data-count])
   - Entrada escalonada de tarjetas (--i por elemento)
   ============================================ */

export function animateCount(el, to, duration = 700) {
  const decimals = Math.round(to) !== to;
  const from = 0;
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = from + (to - from) * eased;
    el.textContent = decimals ? val.toFixed(1) : String(Math.round(val));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function animateCounters(root) {
  root.querySelectorAll('[data-count]').forEach((el) => {
    animateCount(el, Number(el.dataset.count) || 0);
  });
}

const STAGGER_SELECTOR = [
  '.lib-grid .lib-card',
  '.mod-grid .mod-card',
  '.mod-grid .ficha',
  '.stu-kpis .stu-kpi',
  '.dash-stats .stat',
  '.dash-grid .dash-card',
  '.mood-hist li',
  '.stu-week-day',
  '.flip',
  '.tecnica',
  '.enferteca',
].join(', ');

export function staggerCards(root) {
  root.querySelectorAll(STAGGER_SELECTOR).forEach((el, i) => {
    el.style.setProperty('--i', String(Math.min(i, 24)));
  });
}