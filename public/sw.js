const CACHE_NAME = 'NurseCorum-shell-v8';
const APP_SHELL = [
  '/',
  '/index.html',
  '/dev.html',
  '/manifest.webmanifest',
  '/sw.js',
  '/assets/NurseCorum-icon.png',
  '/css/app.css',
  '/css/landing.css',
  '/css/nursecorum-logo.css',
  '/js/anatomia-3d.js',
  '/js/anim.js',
  '/js/api.js',
  '/js/components/academic-agenda.js',
  '/js/components/nursecorum-logo.js',
  '/js/data/library-data.js',
  '/js/data/library-extra.js',
  '/js/db.js',
  '/js/hero-particles.js',
  '/js/library.js',
  '/js/main.js',
  '/js/router.js',
  '/js/scroll-animations.js',
  '/js/store.js',
  '/js/sync.js',
  '/js/theme.js',
  '/js/toast.js',
  '/js/views/biblioteca.js',
  '/js/views/configuracion.js',
  '/js/views/cuenta.js',
  '/js/views/dashboard.js',
  '/js/views/estudiante/anatomia.js',
  '/js/views/estudiante/biblioteca.js',
  '/js/views/estudiante/calculadora.js',
  '/js/views/estudiante/casos.js',
  '/js/views/estudiante/configuracion.js',
  '/js/views/estudiante/dashboard.js',
  '/js/views/estudiante/estado.js',
  '/js/views/estudiante/estudio.js',
  '/js/views/estudiante/flashcards.js',
  '/js/views/estudiante/perfil.js',
  '/js/views/estudiante/practicas.js',
  '/js/views/login.js',
  '/js/views/profesional/actualizacion.js',
  '/js/views/profesional/calculadoras.js',
  '/js/views/profesional/common.js',
  '/js/views/profesional/cred.js',
  '/js/views/profesional/documentacion.js',
  '/js/views/profesional/farmacologia.js',
  '/js/views/profesional/guias.js',
  '/js/views/profesional/pae.js',
  '/js/views/profesional/preferencias.js',
  '/js/views/profesional/signos-etapas.js',
  '/js/views/profesional/terminologia.js',
  '/js/views/signos-vitales.js',
  '/js/views/sobre-nosotros.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    /* cache: 'reload' evita que una copia vieja del caché HTTP quede
       guardada como si fuera la nueva versión del shell. */
    await cache.addAll(
      APP_SHELL.map((url) =>
        new Request(url, {
          cache: 'reload',
          headers: url.endsWith('.css') ? { Accept: 'text/css,*/*;q=0.1' } : undefined,
        })
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('NurseCorum-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, fresh.clone()).catch(() => {});
        return fresh;
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request)) || (await cache.match('/')) || (await cache.match('/index.html')) || (await cache.match('/dev.html'));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});

