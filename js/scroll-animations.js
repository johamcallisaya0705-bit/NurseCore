/* ============================================
   scroll-animations.js
   Animaciones de scroll para secciones usando
   Intersection Observer. Detecta cuando las
   secciones entran en viewport y agrega la
   clase 'visible' para activar las transiciones.
   ============================================ */
(function () {
  const sections = document.querySelectorAll('.section');
  
  if (!sections.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    observer.observe(section);
  });
})();
