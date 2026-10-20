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
   - Pacientes y registros de signos vitales
   - Entradas personalizadas de la biblioteca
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
  patients: 'nc_patients',
  vitals: 'nc_vitals',
  customLib: 'nc_library_custom',
};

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
  if (users.length) return users;
  const seed = [
    {
      id: 'u-estudiante',
      nombre: 'Estudiante Demo',
      email: 'estudiante@nursecore.pe',
      password: '1234',
      rol: 'estudiante',
    },
    {
      id: 'u-profesional',
      nombre: 'Profesional Demo',
      email: 'profesional@nursecore.pe',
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
  const user = users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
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
  return read(KEYS.patients, []);
}

function savePatients(patients) {
  write(KEYS.patients, patients);
}

export function upsertPatient(patient) {
  const patients = getPatients();
  if (patient.id) {
    const i = patients.findIndex((p) => p.id === patient.id);
    if (i >= 0) patients[i] = { ...patients[i], ...patient };
  } else {
    patients.push({ ...patient, id: uid('pac') });
  }
  savePatients(patients);
  return patients.find((p) => p.id === patient.id);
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
  return read(KEYS.vitals, []);
}

function saveVitals(vitals) {
  write(KEYS.vitals, vitals);
}

export function getVitalsForPatient(patientId) {
  return getVitals()
    .filter((v) => v.patientId === patientId)
    .sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`));
}

export function upsertVital(vital) {
  const vitals = getVitals();
  if (vital.id) {
    const i = vitals.findIndex((v) => v.id === vital.id);
    if (i >= 0) vitals[i] = { ...vitals[i], ...vital };
  } else {
    vitals.push({ ...vital, id: uid('sv') });
  }
  saveVitals(vitals);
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
  return read(KEYS.customLib, []);
}

export function addCustomEntry(entry) {
  const list = getCustomEntries();
  list.unshift({ ...entry, id: `custom-${uid('e')}`, custom: true });
  write(KEYS.customLib, list);
  return list[0];
}

export function deleteCustomEntry(id) {
  const list = getCustomEntries().filter((c) => c.id !== id);
  write(KEYS.customLib, list);
  return list;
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
  if (id) write(`nc_${name}_${id}`, value);
}

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* --- Perfil académico --- */

const DEFAULT_PROFILE = { universidad: '', semestre: '', docente: '', codigo: '', foto: '' };

export function getProfile() {
  return { ...DEFAULT_PROFILE, ...perUser('perfil', {}) };
}

export function saveProfile(profile) {
  savePerUser('perfil', profile);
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
  if (event.id) {
    const i = events.findIndex((e) => e.id === event.id);
    if (i >= 0) events[i] = { ...events[i], ...event };
  } else {
    events.push({ ...event, id: uid('ev') });
  }
  saveEvents(events);
}

export function deleteEvent(id) {
  saveEvents(getEvents().filter((e) => e.id !== id));
}

export function eventsOn(isoDate) {
  return getEvents()
    .filter((e) => e.fecha === isoDate)
    .sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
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

/* Hidrata el cache desde IndexedDB y, si es primera vez,
   migra los datos previos de localStorage. Devuelve la
   sesión inicial para que main.js pueda autenticar la
   primera vista. */
export async function initStorage() {
  await hydrate();
  await migrateLegacy();
  const session = read(KEYS.session, null);
  return session;
}

/* ============================================
   Backup / exportación e importación (JSON)
   ============================================ */

export function exportAll() {
  const data = snapshot();
  delete data['__migrated'];
  return {
    app: 'nursecore',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export async function importAll(payload) {
  const src = payload && payload.data ? payload.data : payload;
  const entries = {};
  Object.keys(src || {}).forEach((k) => {
    if (k === '__migrated') return;
    entries[k] = src[k];
  });
  entries['__migrated'] = true;
  await restore(entries);
  return Object.keys(src || {}).length;
}

export function resetAll() {
  clearAll();
}
