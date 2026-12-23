/* ============================================
   smoke-test.mjs
   Suite de pruebas de humo sobre la lógica de
   NurseCore (login, sesión, KPIs, biblioteca,
   signos vitales, eventos, paleta, guardia de rol,
   prácticas + cronómetro de estudio, exportar/importar,
   sincronía con la API).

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
  /* Acepta valor o función: si la función lanza, la prueba falla
     en vez de abortar la suite a la mitad. */
  let ok = false;
  let texto = label;
  try {
    ok = typeof cond === 'function' ? !!cond() : !!cond;
  } catch (e) {
    texto = `${label} (lanzó: ${e.message})`;
  }
  if (ok) {
    pass += 1;
    console.log(`  \u2713 ${texto}`);
  } else {
    fail += 1;
    failures.push(texto);
    console.log(`  \u2717 ${texto}`);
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
  assert(payload && String(payload.app).toLowerCase() === 'nursecorum' && payload.data, 'exportAll produce un respaldo JSON válido');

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

/* ==========================================================
   9. Sincronía con el servidor (fetch simulado)
   ========================================================== */
logBlock('Sincronía con la base de datos (fetch simulado)');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

{
  const cuenta = { id: 'c-1', nombre: 'Estudiante Demo', email: 'estudiante@nursecore.pe', rol: 'estudiante' };
  const datosServidor = {
    perfil: { universidad: 'UNFV', semestre: '7.º', docente: '', codigo: '', foto: '' },
    practicas: [{ id: 'pra-s', lugar: 'Hospital Rebagliati', area: 'Medicina', fecha: '2026-10-01', horas: 6, docente: '', notas: '' }],
    estudio: [],
    evalua: [],
    events: [],
    flashcards: [],
    mood: [],
    casos: [],
    pacientes: [],
    vitals: [],
    customLib: [],
    lib: { favs: ['NANDA-001'], recents: [], downloads: [], downloadedTs: {} },
  };

  const llamadas = [];
  const respuestaMed = { estado: 401, cuerpo: { error: 'Sin sesión' } };
  const enServidor = datosServidor;

  globalThis.fetch = async (url, opts = {}) => {
    const metodo = opts.method || 'GET';
    const cuerpo = opts.body ? JSON.parse(opts.body) : undefined;
    llamadas.push({ url: String(url), metodo, cuerpo });
    const responder = (estado, obj) => ({ ok: estado < 400, status: estado, json: async () => obj });
    if (url === '/api/auth/med') return responder(respuestaMed.estado, respuestaMed.cuerpo);
    if (url === '/api/datos' && metodo === 'GET') return responder(200, enServidor);
    if (url === '/api/datos' && metodo === 'POST') {
      Object.assign(enServidor, cuerpo);
      return responder(200, { sincronizado: Object.keys(cuerpo || {}) });
    }
    if (url === '/api/auth/login') return responder(200, { cuenta });
    if (url === '/api/auth/salir') return responder(200, { ok: true });
    return responder(404, { error: 'no existe' });
  };

  const s = await freshCleanStore();
  const sync = await import('./js/sync.js');

  assert((await sync.arrancarSincronia()) === false, 'sin sesión local el arranque no baja datos');
  assert(!llamadas.some((l) => l.url === '/api/auth/med'), 'arrancar sin sesión no prueba la red');
  assert(s.currentUser() === null, 'sin cookie no hay sesión local');

  const inicio = await sync.iniciarSesion('estudiante@nursecore.pe', '1234');
  assert(llamadas.some((l) => l.url === '/api/auth/med'), 'el primer intento de acceso sí averigua si hay servidor');
  assert(inicio.ok === true && s.currentUser().id === 'c-1', 'iniciar sesión usa la API y no la lista local');
  assert(s.getPracticas().length === 1 && s.getPracticas()[0].lugar === 'Hospital Rebagliati', 'el arranque baja los datos del servidor');
  assert(s.isFav('NANDA-001') && s.getProfile().universidad === 'UNFV', 'favoritos y perfil llegan desde la base de datos');
  assert(!llamadas.some((l) => l.metodo === 'POST' && l.url === '/api/datos'), 'bajar datos no los vuelve a subir');

  s.addPractica({ lugar: 'CPS Santa Anita', area: 'Atención primaria', fecha: '2026-10-03', horas: 4 });
  s.addPractica({ lugar: 'Hospital Arzobispo', area: 'Emergencia', fecha: '2026-10-04', horas: 3 });
  await sleep(1400);
  const envios = llamadas.filter((l) => l.url === '/api/datos' && l.metodo === 'POST' && l.cuerpo.practicas);
  assert(envios.length === 1, 'dos escrituras seguidas se agrupan en un solo envío');
  assert(() => envios[0].cuerpo.practicas.length === 3, 'el envío lleva la colección completa, no el parche');

  s.toggleFav('NOC-005');
  await sleep(1400);
  assert(
    llamadas.some((l) => l.url === '/api/datos' && l.metodo === 'POST' && l.cuerpo.lib && l.cuerpo.lib.favs.includes('NOC-005')),
    'los favoritos se empujan aparte'
  );

  /* Regresión: al cerrar sesión lo pendiente debe viajar ANTES de vaciar la sesión.
     Si se enviara después, cada colección saldría vacía y el servidor borraría todo. */
  const antes = JSON.stringify(enServidor.practicas);
  s.addPractica({ lugar: 'Hospital Cayetano Heredia', area: 'Medicina', fecha: '2026-10-05', horas: 2 });
  sync.cerrarSesion();
  await sleep(30);
  assert(s.currentUser() === null, 'cerrar sesión deja la app sin cuenta');
  assert(llamadas.some((l) => l.url === '/api/auth/salir'), 'se avisa al servidor al salir');
  const ultimoEnvio = [...llamadas].reverse().find((l) => l.url === '/api/datos' && l.metodo === 'POST');
  assert(() => ultimoEnvio.cuerpo.practicas.length === 4, 'lo pendiente se envía con la sesión aún viva');
  assert(() => JSON.stringify(enServidor.practicas) !== antes, 'la práctica del último minuto no se pierde al salir');

  /* Recarga con sesión local: ahí sí conviene probar la red al arrancar. */
  await sync.iniciarSesion('estudiante@nursecore.pe', '1234');
  respuestaMed.estado = 200;
  respuestaMed.cuerpo = { cuenta };
  const antesDelArranque = llamadas.filter((l) => l.url === '/api/auth/med').length;
  const recarga = await import('./js/sync.js?recarga=1');
  assert((await recarga.arrancarSincronia()) === true, 'con sesión local el arranque restituye la cuenta');
  assert(
    llamadas.filter((l) => l.url === '/api/auth/med').length === antesDelArranque + 1,
    'arrancar con sesión hace una sola prueba de red'
  );
  sync.cerrarSesion();

  /* Sin servidor (doble clic en index.html) todo sigue siendo local.
     Se importa una instancia nueva de api.js para que olvide que antes
     hubo backend, como ocurriría en una carga fresca. */
  s.suscribirCambios(null);
  globalThis.fetch = async () => {
    throw new Error('no hay red');
  };
  const apiFresco = await import('./js/api.js?sinfines=1');
  assert((await apiFresco.detectarServidor()) === false, 'sin respuesta del servidor la app trabaja offline');
  const s2 = await freshCleanStore();
  seedAndLogin(s2);
  s2.addPractica({ lugar: 'Hospital Dos', area: 'Medicina', fecha: '2026-10-06', horas: 1 });
  await sleep(1300);
  assert(s2.getPracticas().length === 1 && s2.totalHoras() === 1, 'en modo offline las prácticas se guardan en el navegador');
}

/* ==========================================================
   10. Migración de los listados que antes eran del dispositivo
   ========================================================== */
logBlock('Pacientes y signos pasan a ser por cuenta');

{
  localStorage.clear();
  store.resetAll();
  await resetDB();

  /* Así se ve un navegador con datos del esquema anterior. */
  localStorage.setItem('nc_users', JSON.stringify([
    { id: 'lg2', nombre: 'Legacy', email: 'legacy2@nursecore.pe', rol: 'estudiante' },
  ]));
  localStorage.setItem('nc_session', JSON.stringify({ userId: 'lg2' }));
  localStorage.setItem('nc_patients', JSON.stringify([
    { id: 'pac-viejo', hc: 'HC-9', cama: '301', nombres: 'Ana', apellidoPaterno: 'Rojas', apellidoMaterno: 'Paz' },
  ]));
  localStorage.setItem('nc_vitals', JSON.stringify([
    { id: 'sv-viejo', patientId: 'pac-viejo', fecha: '2026-09-01', hora: '08:00', temperatura: 36.5, paSistolica: 110, paDiastolica: 70, fc: 80, fr: 18, spo2: 97 },
  ]));
  localStorage.setItem('nc_library_custom', JSON.stringify([
    { id: 'custom-viejo', type: 'manual', code: 'OLD-1', title: 'Procedimiento guardado', tags: [], sections: [] },
  ]));

  await store.initStorage();

  assert(store.currentUser().id === 'lg2', 'la sesión migrada sigue vigente');
  assert(store.getPatients().some((p) => p.id === 'pac-viejo'), 'los pacientes del esquema anterior se adoptan en la cuenta activa');
  assert(store.getVitalsForPatient('pac-viejo').length === 1, 'los signos vitales viajan con su paciente');
  assert(store.getCustomEntries().some((c) => c.id === 'custom-viejo'), 'el contenido propio de biblioteca también se adopta');

  const respaldo = store.exportAll().data;
  assert(!('nc_patients' in respaldo) && !('nc_vitals' in respaldo) && !('nc_library_custom' in respaldo), 'las claves compartidas del dispositivo desaparecen');
  assert(Object.keys(respaldo).some((k) => k === 'nc_pacientes_lg2'), 'el listado vive ahora bajo la clave por cuenta');

  /* Otra cuenta en el mismo navegador empieza de cero */
  store.logout();
  store.register({ nombre: 'Segunda', email: 'segunda@nursecore.pe', password: '1234', rol: 'estudiante' });
  store.login('segunda@nursecore.pe', '1234');
  assert(store.getPatients().length === 0 && store.getVitals().length === 0, 'otra cuenta no hereda los pacientes ajenos');
  assert(store.getCustomEntries().length === 0, 'ni el contenido propio de otra cuenta');
}

await resetDB();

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