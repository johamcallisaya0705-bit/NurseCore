/* ============================================
   scroll-animations.js
   Animaciones de scroll para secciones usando
   Intersection Observer. Detecta cuando las
   secciones entran en viewport y agrega la
   clase 'visible' para activar las transiciones.
   Incluye stagger para hijos y nav highlight.

   Exporta initScrollAnimations(root) para montarlo
   cuando la vista "Sobre nosotros" se inyecta.
   ============================================ */

const CHILDREN_SELECTOR = '.feature-card, .feature-item, .objective-item, .team-card';

export function initScrollAnimations(root = document, { navLinks = null } = {}) {
  const sections = root.querySelectorAll('.section');
  if (!sections.length) return () => {};

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1,
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const children = entry.target.querySelectorAll(CHILDREN_SELECTOR);

      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        if (children.length) {
          children.forEach((child, i) => {
            child.style.transitionDelay = `${i * 0.08}s`;
            child.classList.add('visible');
          });
        }
      } else {
        entry.target.classList.remove('visible');

        if (children.length) {
          children.forEach((child) => {
            child.style.transitionDelay = '0s';
            child.classList.remove('visible');
          });
        }
      }
    });
  }, observerOptions);

  sections.forEach((section) => sectionObserver.observe(section));

  let navObserver = null;
  const links = navLinks ? Array.prototype.slice.call(navLinks) : root.querySelectorAll('.landing-nav__link');

  if (links && links.length) {
    navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            links.forEach((link) => {
              const href = (link.getAttribute('href') || '').replace(/^#/, '');
              link.classList.toggle('active', href === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    root.querySelectorAll('.section[id]').forEach((s) => navObserver.observe(s));
  }

  return () => {
    sectionObserver.disconnect();
    if (navObserver) navObserver.disconnect();
  };
}