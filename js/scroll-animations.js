/* ============================================
   scroll-animations.js
   Animaciones de scroll para secciones usando
   Intersection Observer. Detecta cuando las
   secciones entran en viewport y agrega la
   clase 'visible' para activar las transiciones.
   Incluye stagger para hijos y nav highlight.
   ============================================ */
(function () {
  const sections = document.querySelectorAll('.section');

  if (!sections.length) return;

  /* --- Sección observer: activar .visible --- */
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const children = entry.target.querySelectorAll('.feature-card, .feature-item, .objective-item, .team-card');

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
          children.forEach(child => {
            child.style.transitionDelay = '0s';
            child.classList.remove('visible');
          });
        }
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    sectionObserver.observe(section);
  });

  /* --- Nav highlight: resaltar link de la sección visible --- */
  const navLinks = document.querySelectorAll('.landing-nav__link');
  if (!navLinks.length) return;

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px'
  });

  document.querySelectorAll('.section[id]').forEach(s => navObserver.observe(s));
})();
