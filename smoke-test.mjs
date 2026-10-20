/* ============================================
   smoke-test.mjs
   Suite de pruebas de humo sobre la lógica de
   NurseCore (login, sesión, KPIs, biblioteca,
   signos vitales, eventos, paleta, guardia de rol,
   prácticas + cronómetro de estudio, exportar/importar).

   Ejecutar con:  npm test
   ============================================ */

import { JSDOM } from 'jsdom';
import * as fakeIndexedDB from 'fake-indexeddb';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });

// Polyfills de navegador sobre el sandbox
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.localStorage = dom.window.localStorage;
globalThis.FormData = dom.window.FormData;
globalThis.Event = dom.window.Event;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.indexedDB = fakeIndexedDB.indexedDB;
globalThis.IDBKeyRange = fakeIndexedDB.IDBKeyRange;
globalThis.self = globalThis;

let pass = 0;
let fail = 0;
const failures = [];

/* Limpia IndexedDB y localStorage al arrancar (proceso aislado) */
await new Promise((resolve) => {
  const req = fakeIndexedDB.indexedDB.deleteDatabase('nursecore');
  req.onsuccess = req.onerror = req.onblocked = () => resolve();
});
dom.window.localStorage.clear();

function assert(cond, label) {
  if (cond) {
    pass += 1;
    console.log(`  \u2713 ${label}`);
  } else {
    fail += 1;
    failures.push(label);
    console.log(`  \u2717 ${label}`);
  }
}

// Import único del store real (comparte el cache de db.js)
const store = await import('./js/store.js');

// Limpia IndexedDB entre bloques
async function resetDB() {
  await new Promise((resolve) => {
    const req = indexedDB.deleteDatabase('nursecore');
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}

// Vuelve el store al estado de "navegador fresco" en el MISMO módulo.
async function freshCleanStore() {
  localStorage.clear();
  store.resetAll(); // sincrónico: vacía el cache en memoria de db.js
  await resetDB();
  await store.initStorage();
  return store;
}

// Siembra las cuentas demo e inicia sesión con el estudiante.
function seedAndLogin(s) {
  s.seedUsers();
  const res = s.login('estudiante@nursecore.pe', '1234');
  if (!res.ok) throw new Error('No se pudo iniciar sesión demo: ' + res.error);
  return res;
}

function logBlock(title) {
  console.log(`\n\u25a1 ${title}`);
}

/* ==========================================================
   1. Inicialización y migración desde localStorage
   ========================================================== */
logBlock('Inicialización y migración desde localStorage');

{
  // Datos legacy en localStorage simulando una instalación previa
  localStorage.setItem('nc_users', JSON.stringify([
    { id: 'lg', nombre: 'Legacy', email: 'legacy@nursecore.pe', rol: 'estudiante', password: '1234' },
  ]));
  localStorage.setItem('nc_session', JSON.stringify({ userId: 'lg' }));

  const session = await store.initStorage();
  assert(session && session.userId === 'lg', 'initStorage migra la sesión desde localStorage');
  assert(store.getUsers().some((u) => u.email === 'legacy@nursecore.pe'), 'usuarios migrados desde localStorage');
  assert(typeof store.getUsers === 'function', 'store se carga correctamente');
}

await resetDB();

/* ==========================================================
   2. seedUsers demo, login y guardia de rol
   ========================================================== */
logBlock('seedUsers demo, login y guardia de rol');

{
  const s = await freshCleanStore();
  s.seedUsers();
  const users = s.getUsers();
  assert(users.length >= 2, 'seedUsers crea al menos 2 cuentas demo');
  const estudiante = users.find((u) => u.rol === 'estudiante');
  const profesional = users.find((u) => u.rol === 'profesional');
  assert(!!estudiante && !!profesional, 'existen cuentas demo de estudiante y profesional');

  const okLogin = s.login(estudiante.email, '1234');
  assert(!!okLogin && currentUserId(s) === estudiante.id, 'login correcto como estudiante');

  s.logout();
  const badLogin = s.login('no@existe.pe', 'nope');
  assert(!badLogin.ok, 'login rechaza credenciales inválidas');

  const rolProf = s.login(profesional.email, '1234');
  assert(!!rolProf && s.currentUser().rol === 'profesional', 'login como profesional respeta su rol');
}

function currentUserId(s) {
  return s.currentUser ? s.currentUser().id : null;
}

await resetDB();

/* ==========================================================
   3. KPIs del dashboard por usuario y persistencia
   ========================================================== */
logBlock('KPIs y persistencia de datos por usuario');

{
  const s = await freshCleanStore();
  const loginS = seedAndLogin(s);
  // Crea paciente y signos vitales
  s.upsertPatient({ nombre: 'Paciente A', cama: '101', hc: 'HC-1' });
  const patient = s.findPatientByHc('HC-1');
  assert(!!patient, 'se registra un paciente');
  s.upsertVital({ patientId: patient.id, ta: '120/80', fc: 72, t: 36.5, fr: 16, spo2: 98, fecha: '2026-09-03', hora: '10:00' });
  assert(s.getVitalsForPatient(patient.id).length >= 1, 'se registra un signo vital (EN11)');
  const last = s.lastVital(patient.id);
  assert(last && last.patientId === patient.id, 'lastVital devuelve el último registro del paciente');
}

await resetDB();

/* ==========================================================
   4. Eventos (modal de agenda) y criterios EN
   ========================================================== */
logBlock('Eventos de la agenda');

{
  const s = await freshCleanStore();
  seedAndLogin(s);
  s.upsertEvent({ titulo: 'Turno', fecha: '2026-09-05', iso: '2026-09-05', hora: '08:00' });
  s.upsertEvent({ titulo: 'Repaso', fecha: '2026-09-05', iso: '2026-09-05', hora: '10:00' });
  assert(s.getEvents().length === 2, 'se agregan eventos');
  assert(s.eventsOn('2026-09-05').length === 2, 'eventsOn filtra por día');
  const one = s.getEvents()[0];
  s.deleteEvent(one.id);
  assert(s.eventsOn('2026-09-05').length === 1, 'se elimina un evento (modal de agenda)');
}

await resetDB();

/* ==========================================================
   5. Biblioteca: favoritos y recientes
   ========================================================== */
logBlock('Biblioteca');

{
  const s = await freshCleanStore();
  seedAndLogin(s);
  s.toggleFav('NANDA-001');
  assert(s.isFav('NANDA-001'), 'toggleFav marca favorito');
  s.toggleFav('NANDA-001');
  assert(!s.isFav('NANDA-001'), 'toggleFav desmarca favorito');
  s.pushRecent('NOC-005');
  assert(s.getRecents().includes('NOC-005'), 'pushRecent registra reciente');
}

await resetDB();

/* ==========================================================
   6. Exportar / Importar respaldo
   ========================================================== */
logBlock('Backup (exportar / importar)');

{
  const s = await freshCleanStore();
  const loginS = seedAndLogin(s);
  s.upsertEvent({ titulo: 'Respaldo', fecha: '2026-09-10', iso: '2026-09-10' });
  assert(s.getEvents().length >= 1, 'existe un evento para respaldar');

  const payload = s.exportAll();
  assert(payload && payload.app === 'nursecore' && payload.data, 'exportAll produce un respaldo JSON válido');

  const hadEvents = payload.data[`nc_events_${loginS.user.id}`] || [];
  s.resetAll();
  seedAndLogin(s);
  assert(s.getEvents().length === 0, 'resetAll vacía los datos');

  const n = await s.importAll(payload);
  assert(n > 0, 'importAll restaura las secciones');
  assert(s.getEvents().length === hadEvents.length, 'tras importar, los datos vuelven a estar presentes');
}

/* ==========================================================
   7. Prácticas clínicas y sesiones de estudio
   ========================================================== */
logBlock('Prácticas y sesiones de estudio');

{
  const s = await freshCleanStore();
  seedAndLogin(s);

  const p = s.addPractica({ lugar: 'Hospital Loayza', area: 'Medicina', fecha: '2026-09-12', horas: 6 });
  assert(!!p && !!p.id, 'se registra una práctica clínica');
  s.addPractica({ lugar: 'CPS Santa Anita', area: 'Atención primaria', fecha: '2026-09-15', horas: 4.5 });
  assert(s.getPracticas().length === 2, 'el listado acumula prácticas');
  assert(s.totalHoras() === 10.5, 'totalHoras suma las horas clínicas');
  s.updatePractica(p.id, { horas: 8 });
  assert(s.totalHoras() === 12.5, 'updatePractica corrige una práctica');
  s.deletePractica(p.id);
  assert(s.getPracticas().length === 1, 'deletePractica elimina una práctica');

  const ses = s.addEstudio({ ms: 1500000, nota: 'Farmacología', fecha: '2026-09-20' });
  const ses2 = s.addEstudio({ ms: 900000, nota: '', fecha: '2026-09-21' });
  assert(s.getEstudio()[0].id === ses2.id, 'addEstudio pone la sesión más reciente primero');
  assert(s.totalEstudioMs() === 2400000, 'totalEstudioMs acumula el tiempo cronometrado');
  s.deleteEstudio(ses.id);
  assert(s.getEstudio().length === 1 && s.totalEstudioMs() === 900000, 'deleteEstudio quita solo esa sesión');
  assert(s.getPracticas().length === 1, 'el registro de estudio no toca las horas clínicas');
}

await resetDB();

/* ==========================================================
   8. Vista de Prácticas y estudio (render + acciones)
   ========================================================== */
logBlock('Vista Prácticas y estudio');

{
  const s = await freshCleanStore();
  seedAndLogin(s);
  const view = await import('./js/views/estudiante/practicas.js');

  const container = document.createElement('div');
  document.body.appendChild(container);
  const cleanup = view.render(container);

  const display = container.querySelector('[data-cron-display]');
  assert(!!display && display.textContent === '00:00:00', 'la vista muestra el cronómetro a cero');
  assert(!!container.querySelector('[data-practicas-list]'), 'la vista lista las prácticas');

  container.querySelector('[data-cron-toggle]').click();
  assert(container.querySelector('[data-cron-estado]').classList.contains('is-running'), 'Iniciar pone el cronómetro en marcha');
  container.querySelector('[data-cron-toggle]').click();
  assert(!container.querySelector('[data-cron-estado]').classList.contains('is-running'), 'Pausar detiene el cronómetro');

  container.querySelector('[data-nueva-practica]').click();
  const modal = container.querySelector('#prc-modal');
  const form = container.querySelector('#prc-form');
  assert(!modal.hidden, '«Nueva práctica» abre el modal');
  form.querySelector('#prc-lugar').value = 'Hospital Rebagliati';
  form.querySelector('#prc-horas').value = '7';
  form.querySelector('#prc-fecha').value = '2026-09-18';
  form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  assert(s.getPracticas().length === 1 && s.totalHoras() === 7, 'el formulario del modal guarda la práctica');
  assert(modal.hidden, 'el modal se cierra al guardar');

  const editar = container.querySelector('[data-editar]');
  assert(!!editar, 'la práctica listada ofrece edición');
  editar.click();
  assert(!modal.hidden && modal.querySelector('[data-prc-modal-titulo]').textContent === 'Editar práctica', 'Editar reabre el modal con la práctica');
  assert(form.querySelector('#prc-lugar').value === 'Hospital Rebagliati', 'el modal precarga los datos de la práctica');
  modal.querySelector('[data-prc-cerrar]').click();

  /* Guardar una sesión de estudio simulando 5 minutos de cronómetro */
  container.querySelector('[data-cron-toggle]').click();
  const realNow = Date.now;
  Date.now = () => realNow() + 5 * 60 * 1000;
  container.querySelector('#prc-nota').value = 'Simulacro de dosis';
  container.querySelector('[data-cron-save]').click();
  Date.now = realNow;
  const sesGuardada = s.getEstudio()[0];
  assert(!!sesGuardada && sesGuardada.ms >= 299000 && sesGuardada.nota === 'Simulacro de dosis', 'Guardar sesión registra el tiempo cronometrado');
  assert(container.querySelectorAll('[data-borrar-sesion]').length === 1, 'el historial lista la sesión guardada');
  container.querySelector('[data-borrar-sesion]').click();
  assert(s.getEstudio().length === 0, 'se elimina una sesión del historial');
  assert(s.getPracticas().length === 1 && s.totalHoras() === 7, 'el cronómetro no suma horas clínicas');

  /* El conteo sobrevive a desmontar y volver a montar la vista */
  container.querySelector('[data-cron-toggle]').click();
  const displayActivo = container.querySelector('[data-cron-display]');
  cleanup();
  view.render(container);
  assert(container.querySelector('[data-cron-estado]').textContent === 'En marcha', 'el cronómetro sigue corriendo al volver a la vista');
  assert(container.querySelector('[data-cron-display]') !== displayActivo, 'la vista nueva monta su propio display');

  /* Otra cuenta no hereda el conteo */
  s.logout();
  s.login('profesional@nursecore.pe', '1234');
  const cleanup3 = view.render(container);
  assert(
    container.querySelector('[data-cron-display]').textContent === '00:00:00' &&
      container.querySelector('[data-cron-estado]').textContent === 'En pausa',
    'el conteo del cronómetro no pasa a otra cuenta'
  );
  cleanup3();
  container.remove();
}

/* ============================================================
   Resultado
   ============================================================ */
console.log(`\n\nResumen: ${pass} pas\u00f3 / ${fail} fall\u00f3`);
if (fail > 0) {
  console.log('Fallos:');
  failures.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
console.log('Suite de humo aprobada.');