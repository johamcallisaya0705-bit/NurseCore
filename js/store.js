/* ============================================
   store.js
   Persistencia en IndexedDB (a través de db.js con
   cache en memoria) + lógica de estado.
   Todas las funciones públicas mantienen una API
   SÍNCRONA: las lecturas usan el cache al instante y
   cada escritura sincroniza a IndexedDB de forma
   asíncrona.
   - Usuarios y sesión (roles Estudiante/Profesional)
   - Estado por usuario: favoritos, recientes, descargas
   - Pacientes, signos vitales y contenido propio
   - Sincronía con el servidor (sync.js) mediante
     `suscribirCambios`, sin romper la API sincrónica.
   ============================================ */

import {
  getCache,
  setSync,
  delSync,
  hydrate,
  snapshot,
  restore,
  clearAll,
} from './db.js';

const KEYS = {
  users: 'nc_users',
  session: 'nc_session',
};

/* Colecciones que viven por cuenta. El nombre es el que entiende
   el servidor (server/sincronizar.mjs), así que sync.js no traduce nada. */
export const COLECCIONES = [
  'perfil',
  'lib',
  'practicas',
  'estudio',
  'evalua',
  'events',
  'flashcards',
  'mood',
  'casos',
  'pacientes',
  'vitals',
  'customLib',
  'clinica',
];

/* Avisos de escritura hacia sync.js: `notar(nombre)` dispara el
   empujado hacia la API. Sin oyente (modo sin servidor) no pasa nada. */
let oyenteCambios = null;

export function suscribirCambios(fn) {
  oyenteCambios = typeof fn === 'function' ? fn : null;
}

function notar(nombre) {
  if (!oyenteCambios) return;
  try {
    oyenteCambios(nombre);
  } catch (e) {
    console.warn('suscriptor de cambios:', e);
  }
}

function read(key, fallback) {
  const v = getCache(key, undefined);
  return v === undefined || v === null ? fallback : v;
}

function write(key, value) {
  setSync(key, value);
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function libKey(userId) {
  return `nc_lib_${userId}`;
}

/* ---------------- Usuarios y sesión ---------------- */

export function seedUsers() {
  const users = read(KEYS.users, []);
  if (users.length) {
    // Migra correos demo antiguos -> nuevos (mantiene compatibilidad)
    const migrated = users.map((u) => {
      if (u.email === 'estudiante@nursecore.pe') return { ...u, email: 'estudiante@NurseCorum.pe' };
      if (u.email === 'profesional@nursecore.pe') return { ...u, email: 'profesional@NurseCorum.pe' };
      return u;
    });
    if (JSON.stringify(migrated) !== JSON.stringify(users)) {
      write(KEYS.users, migrated);
      return migrated;
    }
    return users;
  }
  const seed = [
    {
      id: 'u-estudiante',
      nombre: 'Estudiante Demo',
      email: 'estudiante@NurseCorum.pe',
      password: '1234',
      rol: 'estudiante',
    },
    {
      id: 'u-profesional',
      nombre: 'Profesional Demo',
      email: 'profesional@NurseCorum.pe',
      password: '1234',
      rol: 'profesional',
    },
  ];
  write(KEYS.users, seed);
  return seed;
}

export function getUsers() {
  return read(KEYS.users, []);
}

function saveUsers(users) {
  write(KEYS.users, users);
}

export function register({ nombre, email, password, rol }) {
  const users = getUsers();
  const normalized = email.trim().toLowerCase();
  if (!nombre.trim() || !normalized || !password) {
    return { ok: false, error: 'Completa todos los campos.' };
  }
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'Ya existe una cuenta con ese correo.' };
  }
  const user = { id: uid('u'), nombre: nombre.trim(), email: normalized, password, rol };
  users.push(user);
  saveUsers(users);
  return { ok: true, user };
}

export function login(email, password) {
  const users = getUsers();
  const normalized = email.trim().toLowerCase();
  const aliases = {
    'estudiante@nursecore.pe': 'estudiante@nursecorum.pe',
    'profesional@nursecore.pe': 'profesional@nursecorum.pe',
  };
  const canonical = aliases[normalized] || normalized;
  const user = users.find((u) => {
    const ue = (u.email || '').toLowerCase();
    const uCanonical = aliases[ue] || ue;
    return (ue === normalized || uCanonical === canonical) && u.password === password;
  });
  if (!user) {
    return { ok: false, error: 'Correo o contraseña incorrectos.' };
  }
  write(KEYS.session, { userId: user.id });
  return { ok: true, user };
}

export function logout() {
  delSync(KEYS.session);
}

export function currentUser() {
  const session = read(KEYS.session, null);
  if (!session?.userId) return null;
  return getUsers().find((u) => u.id === session.userId) || null;
}

export function rolLabel(rol) {
  return rol === 'profesional' ? 'Profesional' : 'Estudiante';
}

/* ------- Estado de biblioteca por usuario ------- */

function defaultLibState() {
  return { favs: [], recents: [], downloads: [], downloadedTs: {} };
}

function libState() {
  const user = currentUser();
  if (!user) return null;
  const key = libKey(user.id);
  const state = { ...defaultLibState(), ...read(key, {}) };
  return { key, state };
}

function saveLibState(key, state) {
  write(key, state);
  notar('lib');
}

export function isFav(id) {
  const s = libState();
  return !!s && s.state.favs.includes(id);
}

export function toggleFav(id) {
  const s = libState();
  if (!s) return;
  const { favs } = s.state;
  s.state.favs = favs.includes(id) ? favs.filter((f) => f !== id) : [id, ...favs];
  saveLibState(s.key, s.state);
}

export function getFavs() {
  const s = libState();
  return s ? s.state.favs : [];
}

export function pushRecent(id) {
  const s = libState();
  if (!s) return;
  s.state.recents = [id, ...s.state.recents.filter((r) => r !== id)].slice(0, 12);
  saveLibState(s.key, s.state);
}

export function getRecents() {
  const s = libState();
  return s ? s.state.recents : [];
}

export function addDownload(id) {
  const s = libState();
  if (!s) return;
  if (!s.state.downloads.includes(id)) s.state.downloads = [id, ...s.state.downloads];
  s.state.downloadedTs[id] = Date.now();
  saveLibState(s.key, s.state);
}

export function getDownloads() {
  const s = libState();
  return s ? s.state.downloads : [];
}

export function isDownloaded(id) {
  const s = libState();
  return !!s && s.state.downloads.includes(id);
}

/* --------------- Pacientes y signos ---------------- */

export function getPatients() {
  return perUser('pacientes', []);
}

function savePatients(patients) {
  savePerUser('pacientes', patients);
}

export function upsertPatient(patient) {
  const patients = getPatients();
  let saved = null;
  if (patient.id) {
    const i = patients.findIndex((p) => p.id === patient.id);
    if (i >= 0) {
      patients[i] = { ...patients[i], ...patient };
      saved = patients[i];
    } else {
      saved = { ...patient };
      patients.push(saved);
    }
  } else {
    saved = { ...patient, id: uid('pac') };
    patients.push(saved);
  }
  savePatients(patients);
  return saved;
}

export function deletePatient(id) {
  savePatients(getPatients().filter((p) => p.id !== id));
  saveVitals(getVitals().filter((v) => v.patientId !== id));
}

export function findPatientByHc(hc) {
  const target = String(hc || '').trim().toLowerCase();
  if (!target) return null;
  return getPatients().find((p) => String(p.hc || '').trim().toLowerCase() === target);
}

export function getVitals() {
  return perUser('vitals', []);
}

function saveVitals(vitals) {
  savePerUser('vitals', vitals);
}

export function getVitalsForPatient(patientId) {
  return getVitals()
    .filter((v) => v.patientId === patientId)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
}

export function upsertVital(vital) {
  const vitals = getVitals();
  let saved = null;
  if (vital.id) {
    const i = vitals.findIndex((v) => v.id === vital.id);
    if (i >= 0) {
      vitals[i] = { ...vitals[i], ...vital };
      saved = vitals[i];
    } else {
      saved = { ...vital };
      vitals.push(saved);
    }
  } else {
    saved = { ...vital, id: uid('sv') };
    vitals.push(saved);
  }
  saveVitals(vitals);
  return saved;
}

export function deleteVital(id) {
  saveVitals(getVitals().filter((v) => v.id !== id));
}

export function lastVital(patientId) {
  const list = getVitalsForPatient(patientId);
  return list[0] || null;
}

/* --------------- Biblioteca personalizada --------------- */

export function getCustomEntries() {
  return perUser('customLib', []);
}

export function addCustomEntry(entry) {
  const list = getCustomEntries();
  list.unshift({ ...entry, id: `custom-${uid('e')}`, custom: true });
  savePerUser('customLib', list);
  return list[0];
}

export function deleteCustomEntry(id) {
  const list = getCustomEntries().filter((c) => c.id !== id);
  savePerUser('customLib', list);
  return list;
}

/* ---------------- Registros clínicos y herramientas ---------------- */

export function getClinicalRecords() {
  return perUser('clinica', []);
}

export function addClinicalRecord(record) {
  const records = getClinicalRecords();
  const item = {
    ...record,
    id: record.id || uid('clin'),
    creado: record.creado || Date.now(),
  };
  records.unshift(item);
  savePerUser('clinica', records);
  return item;
}

export function updateClinicalRecord(id, patch) {
  savePerUser('clinica', getClinicalRecords().map((item) => item.id === id ? { ...item, ...patch, actualizado: Date.now() } : item));
}

export function deleteClinicalRecord(id) {
  savePerUser('clinica', getClinicalRecords().filter((item) => item.id !== id));
}

const CLINICAL_PREFS_ID = 'nc-professional-preferences';
const SEARCH_HISTORY_ID = 'nc-search-history';

export function getClinicalPrefs() {
  const record = getClinicalRecords().find((item) => item.id === CLINICAL_PREFS_ID);
  return { areas: [], area: '', frequentProcedures: [], notifications: false, ...((record && record.datos) || {}) };
}

export function saveClinicalPrefs(prefs) {
  const records = getClinicalRecords();
  const existing = records.find((item) => item.id === CLINICAL_PREFS_ID);
  const record = { id: CLINICAL_PREFS_ID, tipo: 'preferencias-profesional', titulo: 'Preferencias profesionales', fecha: todayIso(), datos: { ...getClinicalPrefs(), ...prefs }, creado: existing?.creado || Date.now(), actualizado: Date.now() };
  savePerUser('clinica', [record, ...records.filter((item) => item.id !== CLINICAL_PREFS_ID)]);
  return record.datos;
}

export function getSearchHistory() {
  const record = getClinicalRecords().find((item) => item.id === SEARCH_HISTORY_ID);
  return Array.isArray(record?.datos?.items) ? record.datos.items : [];
}

export function addSearchHistory(query) {
  const value = String(query || '').trim();
  if (!value) return getSearchHistory();
  const items = [{ query: value, fecha: Date.now() }, ...getSearchHistory().filter((item) => item.query.toLowerCase() !== value.toLowerCase())].slice(0, 30);
  const records = getClinicalRecords();
  const existing = records.find((item) => item.id === SEARCH_HISTORY_ID);
  const record = { id: SEARCH_HISTORY_ID, tipo: 'historial-busquedas', titulo: 'Historial de búsquedas', fecha: todayIso(), datos: { items }, creado: existing?.creado || Date.now(), actualizado: Date.now() };
  savePerUser('clinica', [record, ...records.filter((item) => item.id !== SEARCH_HISTORY_ID)]);
  return items;
}

export function clearSearchHistory() {
  savePerUser('clinica', getClinicalRecords().filter((item) => item.id !== SEARCH_HISTORY_ID));
}

/* ---------------- Preferencias globales ---------------- */

export function getPrefs() {
  return { theme: 'auto', lang: 'es', ...read('nc_prefs', {}) };
}

export function savePrefs(prefs) {
  write('nc_prefs', prefs);
}

/* ---------------- Datos por usuario ---------------- */

function userKey() {
  const u = currentUser();
  return u ? u.id : null;
}

function perUser(name, fallback) {
  const id = userKey();
  return id ? read(`nc_${name}_${id}`, fallback) : fallback;
}

function savePerUser(name, value) {
  const id = userKey();
  if (!id) return;
  write(`nc_${name}_${id}`, value);
  notar(name);
}

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* --- Perfil académico / cuenta --- */

const DEFAULT_PROFILE = {
  universidad: '',
  semestre: '',
  codigo: '',
  foto: '',
  avatar: '',
  telefono: '',
  correoInstitucional: '',
  correoPersonal: '',
  codigoUsuario: '',
  codigoColegio: '',
  nombreBloqueado: false,
  nombreEditadoAt: '',
  institucionCambioDoc: null,
  historialCuenta: [],
};

function genCodigoUsuario() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return 'NC-' + n;
}

export function getProfile() {
  const p = { ...DEFAULT_PROFILE, ...perUser('perfil', {}) };
  if (!p.codigoUsuario && p.codigo) p.codigoUsuario = p.codigo;
  if (!p.codigoUsuario) {
    p.codigoUsuario = genCodigoUsuario();
    if (userKey()) savePerUser('perfil', p);
  }
  if (!Array.isArray(p.historialCuenta)) p.historialCuenta = [];
  return p;
}

export function saveProfile(profile) {
  const current = getProfile();
  const next = { ...current, ...profile };
  if (!next.codigoUsuario) next.codigoUsuario = current.codigoUsuario || genCodigoUsuario();
  savePerUser('perfil', next);
}

export function canEditName() {
  const p = getProfile();
  return !p.nombreBloqueado;
}

export function markNameEdited() {
  const p = getProfile();
  if (p.nombreBloqueado) return p;
  const next = { ...p, nombreBloqueado: true, nombreEditadoAt: new Date().toISOString() };
  savePerUser('perfil', next);
  return next;
}

export function pushAccountHistory(entry) {
  const p = getProfile();
  const list = Array.isArray(p.historialCuenta) ? p.historialCuenta : [];
  list.unshift({ id: uid('hist'), fecha: new Date().toISOString(), ...entry });
  savePerUser('perfil', { ...p, historialCuenta: list.slice(0, 50) });
}

export function updateUserName(nombre) {
  const users = getUsers();
  const id = userKey();
  if (!id) return;
  const i = users.findIndex((u) => u.id === id);
  if (i >= 0) {
    users[i].nombre = nombre;
    saveUsers(users);
  }
}

/* --- Agenda académica (eventos) --- */

export function getEvents() {
  return perUser('events', []);
}

function saveEvents(events) {
  savePerUser('events', events);
}

export function upsertEvent(event) {
  const events = getEvents();
  let saved;
  if (event.id) {
    const i = events.findIndex((e) => e.id === event.id);
    if (i >= 0) {
      saved = { ...events[i], ...event };
      events[i] = saved;
    } else {
      saved = { ...event };
      events.push(saved);
    }
  } else {
    saved = { ...event, id: uid('ev') };
    events.push(saved);
  }
  saveEvents(events);
  return saved;
}

export function deleteEvent(id) {
  saveEvents(getEvents().filter((e) => e.id !== id));
}

export function eventsOn(isoDate) {
  return getEvents()
    .filter((e) => e.fecha === isoDate)
    .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
}

/* --- Notas de «Mi Agenda» (texto / audio) ---
   Guardadas por cuenta en IndexedDB, fuera de las colecciones que
   se empujan al servidor: son datos personales locales/offline. */
export function getAgendaNotes() {
  return perUser('agenda_notes', []);
}

export function getAgendaNotesForDate(fecha) {
  return getAgendaNotes()
    .filter((n) => n.fecha === fecha)
    .sort((a, b) => (b.creado || 0) - (a.creado || 0));
}

export function saveAgendaNote(note) {
  const notes = getAgendaNotes();
  const item = { ...note, id: note.id || uid('note'), creado: note.creado || Date.now() };
  const i = notes.findIndex((n) => n.id === item.id);
  if (i >= 0) notes[i] = { ...notes[i], ...item };
  else notes.unshift(item);
  savePerUser('agenda_notes', notes);
  return item;
}

export function deleteAgendaNote(id) {
  savePerUser('agenda_notes', getAgendaNotes().filter((n) => n.id !== id));
}

/* --- Flashcards --- */

export function getFlashcards() {
  return perUser('flashcards', []);
}

function saveFlashcards(items) {
  savePerUser('flashcards', items);
}

export function addFlashcard(card) {
  const items = getFlashcards();
  items.unshift({ ...card, id: uid('fc'), estudiada: false, repasos: 0 });
  saveFlashcards(items);
  return items[0];
}

export function updateFlashcard(id, patch) {
  saveFlashcards(getFlashcards().map((c) => (c.id === id ? { ...c, ...patch } : c)));
}

export function deleteFlashcard(id) {
  saveFlashcards(getFlashcards().filter((c) => c.id !== id));
}

/* --- State of Mind --- */

export function getMood() {
  return perUser('mood', []);
}

function saveMood(entries) {
  savePerUser('mood', entries);
}

export function logMood(entry) {
  const entries = getMood();
  const i = entries.findIndex((e) => e.fecha === entry.fecha);
  if (i >= 0) entries[i] = { ...entries[i], ...entry };
  else entries.unshift(entry);
  saveMood(entries);
}

export function moodToday() {
  return getMood().find((e) => e.fecha === todayIso()) || null;
}

/* --- Casos clínicos --- */

export function getCasos() {
  return perUser('casos', []);
}

function saveCasos(items) {
  savePerUser('casos', items);
}

export function addCaso(caso) {
  const items = getCasos();
  items.unshift({ ...caso, id: uid('caso'), creado: Date.now() });
  saveCasos(items);
  return items[0];
}

export function updateCaso(id, patch) {
  saveCasos(getCasos().map((c) => (c.id === id ? { ...c, ...patch } : c)));
}

export function deleteCaso(id) {
  saveCasos(getCasos().filter((c) => c.id !== id));
}

/* --- Reg. de prácticas --- */

export function getPracticas() {
  return perUser('practicas', []);
}

function savePracticas(items) {
  savePerUser('practicas', items);
}

export function addPractica(practica) {
  const items = getPracticas();
  items.unshift({ ...practica, id: uid('pra') });
  savePracticas(items);
  return items[0];
}

export function updatePractica(id, patch) {
  savePracticas(getPracticas().map((p) => (p.id === id ? { ...p, ...patch } : p)));
}

export function deletePractica(id) {
  savePracticas(getPracticas().filter((p) => p.id !== id));
}

export function totalHoras() {
  return getPracticas().reduce((s, p) => s + (Number(p.horas) || 0), 0);
}

/* --- Sesiones de estudio (cronómetro) --- */

export function getEstudio() {
  return perUser('estudio', []);
}

export function addEstudio(sesion) {
  const items = getEstudio();
  items.unshift({ ...sesion, id: uid('est') });
  savePerUser('estudio', items);
  return items[0];
}

export function deleteEstudio(id) {
  savePerUser('estudio', getEstudio().filter((s) => s.id !== id));
}

export function totalEstudioMs() {
  return getEstudio().reduce((s, e) => s + (Number(e.ms) || 0), 0);
}

/* --- Evaluaciones --- */

export function getEvaluaciones() {
  return perUser('evalua', []);
}

function saveEvaluaciones(items) {
  savePerUser('evalua', items);
}

export function addEvaluacion(ev) {
  const items = getEvaluaciones();
  items.unshift({ ...ev, id: uid('eva') });
  saveEvaluaciones(items);
  return items[0];
}

export function updateEvaluacion(id, patch) {
  saveEvaluaciones(getEvaluaciones().map((e) => (e.id === id ? { ...e, ...patch } : e)));
}

export function deleteEvaluacion(id) {
  saveEvaluaciones(getEvaluaciones().filter((e) => e.id !== id));
}

export function promedioNotas() {
  const notas = getEvaluaciones()
    .map((e) => Number(e.nota))
    .filter((n) => Number.isFinite(n));
  if (!notas.length) return null;
  return notas.reduce((a, b) => a + b, 0) / notas.length;
}

/* ============================================
   Idioma servidor ↔ cache
   ============================================ */

/* La cuenta llega de la API: se guarda sin contraseña porque la
   verificación la hace el servidor. */
export function aplicarSesion(cuenta) {
  write(KEYS.users, [{ id: cuenta.id, nombre: cuenta.nombre, email: cuenta.email, rol: cuenta.rol }]);
  write(KEYS.session, { userId: cuenta.id });
}

/* Escribe lo que devolvió GET /api/datos sin disparar el empujado
   (sería un bucle: el servidor ya tiene esos datos). */
export function aplicarDesdeServidor(datos = {}) {
  const id = userKey();
  if (!id) return;
  for (const nombre of COLECCIONES) {
    if (nombre === 'lib') continue;
    if (!Object.prototype.hasOwnProperty.call(datos, nombre)) continue;
    setSync(`nc_${nombre}_${id}`, nombre === 'perfil' ? datos[nombre] || {} : datos[nombre]);
  }
  if (datos.lib) setSync(libKey(id), { ...defaultLibState(), ...datos.lib });
}

/* Valor actual de una colección, listo para POST /api/datos. */
export function coleccionParaSync(nombre) {
  if (nombre === 'lib') {
    const s = libState();
    return s ? s.state : defaultLibState();
  }
  if (nombre === 'perfil') return getProfile();
  return perUser(nombre, []);
}

/* ============================================
   Inicialización y migración desde localStorage
   ============================================ */

/* Migra los datos del antiguo localStorage a IndexedDB
   (una sola vez). Devuelve la sesión inicial si existe. */
async function migrateLegacy() {
  const migrated = getCache('__migrated');
  if (migrated) return;
  if (typeof localStorage !== 'undefined') {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      let v;
      try {
        v = JSON.parse(localStorage.getItem(k) || 'null');
      } catch {
        v = localStorage.getItem(k);
      }
      if (getCache(k) == null) {
        setSync(k, v);
      }
    }
    setSync('__migrated', true);
  } else {
    setSync('__migrated', true);
  }
}

/* Pacientes, signos y contenido propio eran compartidos por el
   dispositivo; con la base de datos son por cuenta, así que el
   listado viejo se adopta una sola vez desde la cuenta activa. */
function migrarGlobalesAPorUsuario() {
  if (getCache('__porCuenta')) return;
  const id = userKey();
  if (!id) return;
  const traspasar = [
    ['nc_patients', 'pacientes'],
    ['nc_vitals', 'vitals'],
    ['nc_library_custom', 'customLib'],
  ];
  for (const [claveVieja, nombre] of traspasar) {
    /* getCache devuelve null tanto si falta la clave como si el valor
       era null, así que esa es la señal de "todavía no migrado". */
    const valor = getCache(claveVieja);
    if (valor === null || valor === undefined) continue;
    const destino = `nc_${nombre}_${id}`;
    if (getCache(destino) === null) setSync(destino, valor);
    delSync(claveVieja);
  }
  setSync('__porCuenta', true);
}

/* Hidrata el cache desde IndexedDB y, si es primera vez,
   migra los datos previos de localStorage. Devuelve la
   sesión inicial para que main.js pueda autenticar la
   primera vista. */
export async function initStorage() {
  await hydrate();
  await migrateLegacy();
  migrarGlobalesAPorUsuario();
  const session = read(KEYS.session, null);
  return session;
}

/* ============================================
   Backup / exportación e importación (JSON)
   ============================================ */

export function exportAll() {
  const data = snapshot();
  Object.keys(data).forEach((k) => {
    if (k.startsWith('__')) delete data[k];
  });
  return {
    app: 'NurseCorum',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export async function importAll(payload) {
  const src = payload && payload.data ? payload.data : payload;
  const entries = {};
  Object.keys(src || {}).forEach((k) => {
    if (k.startsWith('__')) return;
    entries[k] = src[k];
  });
  entries['__migrated'] = true;
  entries['__porCuenta'] = true;
  await restore(entries);
  return Object.keys(src || {}).length;
}

export function resetAll() {
  clearAll();
}


/* --- Créditos / gamificación (local) --- */

export function getCredits() {
  return perUser('credits', { saldo: 0, canjes: [] });
}
export function saveCredits(data) {
  const current = getCredits();
  savePerUser('credits', { ...current, ...data });
}
export function addCredits(amount, reason = '') {
  const c = getCredits();
  const next = { ...c, saldo: Math.max(0, (Number(c.saldo)||0) + (Number(amount)||0)) };
  const hist = Array.isArray(c.historial) ? c.historial.slice() : [];
  hist.unshift({ id: uid('cred'), fecha: new Date().toISOString(), delta: Number(amount)||0, reason });
  next.historial = hist.slice(0, 50);
  savePerUser('credits', next);
  return next;
}
export function redeemCredits(cost, reward) {
  const c = getCredits();
  const saldo = Number(c.saldo)||0;
  const price = Number(cost)||0;
  if (saldo < price) return { ok:false, error:'Créditos insuficientes.' };
  const canjes = Array.isArray(c.canjes) ? c.canjes.slice() : [];
  canjes.unshift({ id: uid('canje'), fecha: new Date().toISOString(), reward, cost: price, estado: 'activo' });
  const hist = Array.isArray(c.historial) ? c.historial.slice() : [];
  hist.unshift({ id: uid('cred'), fecha: new Date().toISOString(), delta: -price, reason: 'Canje: ' + reward });
  savePerUser('credits', { ...c, saldo: saldo - price, canjes: canjes.slice(0,30), historial: hist.slice(0,50) });
  return { ok:true };
}

export function getDailyChallengeState() {
  return perUser('daily_challenge', { lastDate: '', solvedDate: '', streak: 0 });
}
export function saveDailyChallengeState(patch) {
  const cur = getDailyChallengeState();
  savePerUser('daily_challenge', { ...cur, ...patch });
}

/* --- Perfil: completitud (estudiante) --- */
export function getProfileCompletion() {
  const user = currentUser ? currentUser() : null;
  const p = getProfile();
  const checks = [
    { key: 'nombre', label: 'Nombre', ok: !!(user && String(user.nombre||'').trim()) },
    { key: 'foto', label: 'Foto o avatar', ok: !!(p.foto || p.avatar) },
    { key: 'correoInstitucional', label: 'Correo institucional', ok: !!String(p.correoInstitucional || (user?.rol==='estudiante'?user?.email:'') || '').trim() },
    { key: 'telefono', label: 'Teléfono', ok: !!String(p.telefono||'').trim() },
    { key: 'universidad', label: 'Universidad', ok: !!String(p.universidad||'').trim() },
    { key: 'semestre', label: 'Semestre', ok: !!String(p.semestre||'').trim() },
  ];
  const done = checks.filter(c=>c.ok).length;
  const total = checks.length;
  const percent = total ? Math.round((done/total)*100) : 0;
  return { checks, done, total, percent, missing: checks.filter(c=>!c.ok) };
}


/* --- Comunidad (local/demo) --- */
const DEFAULT_COMMUNITY_POSTS = [
  { id:'post_1', autor:'Comunidad NurseCorum', fecha:'2026-12-10T10:00:00.000Z', texto:'Tip: repasen la valoración ABCDE para priorizar en urgencias. ¿Qué mnemotecnia les funciona?', apoyos: 9, apoyadoPor: [], comentarios:[{autor:'Ana', texto:'Yo uso SAMPLE para anamnesis rápida.'}] },
  { id:'post_2', autor:'Estudiante', fecha:'2026-12-12T14:30:00.000Z', texto:'¿Alguien tiene consejos para memorizar dosis pediátricas sin confundirse?', apoyos: 6, apoyadoPor: [], comentarios:[] },
  { id:'post_3', autor:'Comunidad NurseCorum', fecha:'2026-12-14T09:00:00.000Z', texto:'Recuerden: antes de administrar medicación, verifiquen los 5 correctos y alergias.', apoyos: 12, apoyadoPor: [], comentarios:[{autor:'Luis', texto:'¡Buen recordatorio!'}] },
];
export function getCommunityPosts() {
  const posts = read('nc_community_posts', null);
  if (!Array.isArray(posts)) {
    write('nc_community_posts', DEFAULT_COMMUNITY_POSTS);
    return JSON.parse(JSON.stringify(DEFAULT_COMMUNITY_POSTS));
  }
  return posts;
}
export function saveCommunityPosts(posts) { write('nc_community_posts', posts); }
export function addCommunityPost({ autor, texto }) {
  const posts = getCommunityPosts();
  const post = { id: uid('post'), autor: autor || 'Estudiante', fecha: new Date().toISOString(), texto: String(texto||'').trim(), apoyos: 0, apoyadoPor: [], comentarios: [] };
  posts.unshift(post);
  saveCommunityPosts(posts);
  return post;
}
export function toggleCommunitySupport(postId, userId) {
  const posts = getCommunityPosts();
  const p = posts.find(x=>x.id===postId);
  if (!p) return posts;
  p.apoyadoPor = Array.isArray(p.apoyadoPor) ? p.apoyadoPor : [];
  const i = p.apoyadoPor.indexOf(userId);
  if (i >= 0) { p.apoyadoPor.splice(i,1); p.apoyos = Math.max(0,(Number(p.apoyos)||0)-1); }
  else { p.apoyadoPor.push(userId); p.apoyos = (Number(p.apoyos)||0)+1; }
  saveCommunityPosts(posts);
  return posts;
}
export function addCommunityComment(postId, { autor, texto }) {
  const posts = getCommunityPosts();
  const p = posts.find(x=>x.id===postId);
  if (!p) return posts;
  p.comentarios = Array.isArray(p.comentarios) ? p.comentarios : [];
  p.comentarios.push({ autor: autor || 'Estudiante', texto: String(texto||'').trim(), fecha: new Date().toISOString() });
  saveCommunityPosts(posts);
  return posts;
}

