/* ============================================
   hero-particles.js
   Fondo animado del hero: motas de luz suaves
   que flotan lento, como polvo iluminado por la
   lámpara. Sin dependencias, respeta
   prefers-reduced-motion, y se pausa si la
   pestaña no está visible (ahorro de batería).

   Exporta initHero() para montarlo cuando la
   vista "Sobre nosotros" se inyecta en el DOM.
   ============================================ */

export function initHero(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d", { alpha: false });
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width, height, dpr;
  let particles = [];
  let rafId = null;
  let resizeTimer = null;
  let running = false;
  const BG_COLOR = "#073234";

  const COLORS = ["rgba(227, 169, 59, ALPHA)", "rgba(27, 156, 151, ALPHA)", "rgba(251, 248, 241, ALPHA)"];

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticle() {
    const radius = 1 + Math.random() * 2.2;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      baseAlpha: 0.15 + Math.random() * 0.35,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      speedX: (Math.random() - 0.5) * 0.12,
      speedY: -0.05 - Math.random() * 0.12,
      drift: Math.random() * Math.PI * 2,
      driftSpeed: 0.002 + Math.random() * 0.003,
    };
  }

  function initParticles() {
    const density = Math.min(60, Math.floor((width * height) / 14000));
    particles = Array.from({ length: density }, makeParticle);
  }

  function drawStatic() {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, width, height);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.fillStyle = p.color.replace("ALPHA", (p.baseAlpha * 0.6).toFixed(2));
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function tick() {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, width, height);

    particles.forEach((p) => {
      p.drift += p.driftSpeed;
      p.x += p.speedX + Math.sin(p.drift) * 0.05;
      p.y += p.speedY;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const flicker = 0.7 + 0.3 * Math.sin(p.drift * 1.7);
      ctx.beginPath();
      ctx.fillStyle = p.color.replace("ALPHA", (p.baseAlpha * flicker).toFixed(2));
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    initParticles();
    if (prefersReducedMotion) {
      drawStatic();
      return;
    }
    if (!rafId) tick();
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const onVisibility = () => {
    if (prefersReducedMotion) return;
    if (document.hidden) stop();
    else if (!running) start();
  };

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      initParticles();
    }, 150);
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", onResize);
  start();

  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    clearTimeout(resizeTimer);
    stop();
  };
}