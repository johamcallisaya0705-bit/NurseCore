/* ============================================
   sync.js
   Puente entre el cache del navegador (IndexedDB) y
   la base de datos MySQL.

   El front no cambia su forma de trabajar: sigue
   escribiendo de forma sincrónica en store.js y aquí
   nos enteramos por `suscribirCambios`. Cada colección
   se empuja con un pequeño retardo, y el servidor
   resuelve el listado completo en operaciones por fila
   (alta/edición/borrado), así que el orden no importa.

   Sin servidor (abrir index.html con doble clic) nada
   de esto corre y todo queda como estaba: solo IndexedDB.
   ============================================ */

import * as api from './api.js';
import { notify } from './toast.js';
import {
  currentUser,
  suscribirCambios,
  coleccionParaSync,
  aplicarSesion,
  aplicarDesdeServidor,
  updateUserName,
  COLECCIONES,
  login as entrarLocal,
  register as crearLocal,
  logout,
} from './store.js';

const ESPIERA_MS = 1200;
const esperas = new Map();
const pendientes = new Set();
let escuchando = false;

/* ---------------- Empujado ---------------- */

async function empujar(nombre) {
  if (!api.conServidor() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    pendientes.add(nombre);
    return false;
  }
  try {
    await api.guardarDatos({ [nombre]: coleccionParaSync(nombre) });
    pendientes.delete(nombre);
    return true;
  } catch (e) {
    pendientes.add(nombre);
    /* La copia local ya está guardada en IndexedDB. No interrumpir el trabajo
       clínico con toasts repetidos; el envío se reintentará al recuperar red. */
    if (typeof navigator === 'undefined' || navigator.onLine) notify(`La copia local de "${nombre}" está segura; queda pendiente de sincronizar.`, 'info');
    return false;
  }
}

function encolar(nombre) {
  pendientes.add(nombre);
  if (!api.conServidor()) return;
  clearTimeout(esperas.get(nombre));
  esperas.set(
    nombre,
    setTimeout(() => {
      esperas.delete(nombre);
      empujar(nombre);
    }, ESPIERA_MS)
  );
}

/* Lo que quedó en espera se envía antes de cerrar la sesión. */
function vaciarEspera() {
  const pendientes = [...esperas.keys()];
  for (const nombre of pendientes) {
    clearTimeout(esperas.get(nombre));
    esperas.delete(nombre);
  }
  return pendientes;
}

/* ---------------- Sesión ---------------- */

async function jalarYAplicar() {
  aplicarDesdeServidor(await api.obtenerDatos());
}

/* Averiguar si hay backend cuesta una petición, y sin servidor esa
   petición aparece como error en la consola. Por eso se hace solo cuando
   hace falta: al arrancar si ya existe sesión local, o en el primer
   intento de acceso. */
async function preparar() {
  if (!escuchando) {
    suscribirCambios(encolar);
    escuchando = true;
  }
  if (!api.yaDetectado()) await api.detectarServidor();
  return api.conServidor();
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', async () => {
    /* Si el backend estaba temporalmente inaccesible, volver a comprobarlo.
       Nunca se enlaza automáticamente una cuenta local con otra remota. */
    if (!api.conServidor()) {
      api.olvidarDeteccionServidor();
      if (!(await api.detectarServidor())) return;
      const localUser = currentUser();
      try {
        const { cuenta } = await api.med();
        if (!localUser || String(localUser.id) !== String(cuenta.id)) {
          notify('Conexión recuperada. Tus datos locales siguen disponibles; inicia sesión con tu cuenta del servidor para sincronizarlos.', 'info');
          return;
        }
        const localPending = Object.fromEntries([...pendientes].map((name) => [name, coleccionParaSync(name)]));
        aplicarSesion(cuenta);
        await jalarYAplicar();
        if (Object.keys(localPending).length) {
          aplicarDesdeServidor(localPending);
          for (const name of Object.keys(localPending)) await empujar(name);
          notify('Conexión recuperada: cambios locales sincronizados.', 'ok');
        }
      } catch {
        notify('Conexión recuperada. Inicia sesión de nuevo para continuar sincronizando con el servidor.', 'info');
      }
      return;
    }
    const names = [...pendientes];
    for (const nombre of names) await empujar(nombre);
    if (names.length) notify('Conexión recuperada: se han reintentado los cambios pendientes.', 'ok');
  });
}

export async function arrancarSincronia() {
  /* Sin sesión local no hay nada que bajar, así que no se toca la red. */
  if (!currentUser()) return false;
  if (!(await preparar())) return false;
  try {
    const { cuenta } = await api.med();
    aplicarSesion(cuenta);
    await jalarYAplicar();
  } catch {
    /* La cookie ya no vale: mejor volver a pedir el acceso. */
    logout();
  }
  return true;
}

export async function iniciarSesion(email, password) {
  if (!(await preparar())) return entrarLocal(email, password);
  try {
    const { cuenta } = await api.login(email, password);
    aplicarSesion(cuenta);
    await jalarYAplicar();
    return { ok: true, user: cuenta };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

export async function crearCuenta({ nombre, email, password, rol }) {
  if (!(await preparar())) {
    const res = crearLocal({ nombre, email, password, rol });
    if (res.ok) entrarLocal(email, password);
    return res;
  }
  try {
    const { cuenta } = await api.registro({ nombre, email, contrasena: password, rol });
    aplicarSesion(cuenta);
    return { ok: true, user: cuenta };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

export function cerrarSesion() {
  const pendientes = vaciarEspera();
  if (api.conServidor()) {
    /* El cuerpo se arma AHORA, con la sesión aún viva: si se leyera
       después del logout() cada colección saldría vacía y el servidor
       borraría todo. */
    const cuerpo = {};
    for (const nombre of pendientes) cuerpo[nombre] = coleccionParaSync(nombre);
    (async () => {
      if (Object.keys(cuerpo).length) {
        try {
          await api.guardarDatos(cuerpo);
        } catch {
          /* nos vamos de la app: no hay nada que avisar */
        }
      }
      try {
        await api.salir();
      } catch {
        /* sin servidor no hay sesión que cerrar */
      }
    })();
  }
  logout();
}

export async function renombrarCuenta(nombre) {
  updateUserName(nombre);
  if (!api.conServidor()) return;
  try {
    await api.cambiarNombre(nombre);
  } catch {
    notify('El nombre se guardó en este navegador, pero no en el servidor.', 'error');
  }
}

/* "Restablecer todo" también vacía las filas de la cuenta. */
export async function borrarDatosServidor() {
  if (!api.conServidor()) return;
  vaciarEspera(); /* se va a borrar todo: lo pendiente ya no tiene sentido */
  try {
    await api.borrarDatos();
  } catch {
    notify('No se pudieron borrar los datos del servidor.', 'error');
  }
}

/* Tras importar un respaldo: el cache local cambió por completo,
   así que se envía cada colección de una vez. */
export async function empujarTodo() {
  if (!api.conServidor() || !currentUser()) return;
  for (const nombre of COLECCIONES) await empujar(nombre);
}

/* Empuje inmediato para operaciones críticas (p. ej. controles de signos
   vitales o registros de Kardex): cancela la espera del debounce y envía
   ahora mismo al backend SQL si está disponible. */
export async function sincronizarAhora(nombres) {
  const list = Array.isArray(nombres) ? nombres : [nombres];
  const resultados = {};
  for (const nombre of list) {
    if (!nombre) continue;
    clearTimeout(esperas.get(nombre));
    esperas.delete(nombre);
    resultados[nombre] = await empujar(nombre);
  }
  return resultados;
}
