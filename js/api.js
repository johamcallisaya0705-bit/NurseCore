/* ============================================
   api.js
   Cliente de la API del servidor (server/api.mjs).

   La app funciona con o sin servidor: `detectarServidor`
   lo averigua una sola vez y el resto del código pregunta
   con `conServidor()`. Sin servidor todo sigue en
   IndexedDB, como siempre.
   ============================================ */

const BASE = '/api';

let estado = null; /* null = sin probar · true/false = resuelto */

async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const res = await fetch(BASE + ruta, {
    method: metodo,
    credentials: 'same-origin',
    headers: cuerpo ? { 'Content-Type': 'application/json' } : undefined,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  let datos = {};
  try {
    datos = await res.json();
  } catch {
    datos = {};
  }
  if (!res.ok) {
    const err = new Error(datos.error || `El servidor respondió ${res.status}.`);
    err.estado = res.status;
    throw err;
  }
  return datos;
}

/* ¿Hay un Node + MySQL detrás? Un 401 significa "servidor vivo,
   sesión no iniciada", así que también cuenta como presente. */
export async function detectarServidor() {
  if (estado !== null) return estado;
  if (typeof location !== 'undefined' && location.protocol === 'file:') {
    estado = false;
    return estado;
  }
  try {
    await pedir('/auth/med');
    estado = true;
  } catch (e) {
    estado = e.estado === 401 || e.estado === 403;
  }
  return estado;
}

export const conServidor = () => estado === true;

/* ¿Ya se hizo la prueba? Así el resto del código evita una petición extra. */
export const yaDetectado = () => estado !== null;

/* Permite volver a probar el backend cuando cambia el estado de red. */
export function olvidarDeteccionServidor() {
  estado = null;
}

export const med = () => pedir('/auth/med');
export const login = (email, contrasena) => pedir('/auth/login', { metodo: 'POST', cuerpo: { email, contrasena } });
export const registro = ({ nombre, email, contrasena, rol }) =>
  pedir('/auth/registro', { metodo: 'POST', cuerpo: { nombre, email, contrasena, rol } });
export const salir = () => pedir('/auth/salir', { metodo: 'POST', cuerpo: {} });

export const obtenerDatos = () => pedir('/datos');
export const guardarDatos = (cuerpo) => pedir('/datos', { metodo: 'POST', cuerpo });
export const borrarDatos = () => pedir('/datos', { metodo: 'DELETE', cuerpo: {} });

export const cambiarNombre = (nombre) => pedir('/cuenta/nombre', { metodo: 'POST', cuerpo: { nombre } });
