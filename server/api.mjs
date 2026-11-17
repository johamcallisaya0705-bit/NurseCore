/* ============================================
   server/api.mjs
   Endpoints JSON de NurseCore.

   Autenticación por cookie httpOnly con token en la
   tabla `sesiones`; nada de contraseñas en el cliente.
   ============================================ */

import { ejecutar, dialecto } from './db.mjs';
import {
  buscarPorEmail,
  cerrarSesion,
  cuentaDesdeToken,
  cookieSesion,
  crearCuenta,
  crearHash,
  crearSesion,
  leerCookie,
  normalizarEmail,
  verificarHash,
} from './auth.mjs';
import { sincronizar, leerTodo } from './sincronizar.mjs';

const LIMITE_CUERPO = 8 * 1024 * 1024; /* fotos de perfil en data URI */
const ROLES = new Set(['estudiante', 'profesional']);

export function json(res, estado, datos, cabeceras = {}) {
  const cuerpo = JSON.stringify(datos);
  res.writeHead(estado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...cabeceras,
  });
  res.end(cuerpo);
}

async function leerCuerpo(req) {
  const trozos = [];
  let size = 0;
  for await (const trozo of req) {
    size += trozo.length;
    if (size > LIMITE_CUERPO) {
      const err = new Error('Cuerpo demasiado grande');
      err.estado = 413;
      throw err;
    }
    trozos.push(trozo);
  }
  if (!trozos.length) return {};
  try {
    return JSON.parse(Buffer.concat(trozos).toString('utf8'));
  } catch {
    const err = new Error('JSON inválido');
    err.estado = 400;
    throw err;
  }
}

const tokenDe = (req) => leerCookie(req.headers.cookie);
const cuentaActual = (req) => cuentaDesdeToken(tokenDe(req));

function validarRegistro(cuerpo) {
  const nombre = String(cuerpo.nombre || '').trim();
  const email = normalizarEmail(cuerpo.email);
  const contrasena = String(cuerpo.contrasena || '');
  const rol = ROLES.has(cuerpo.rol) ? cuerpo.rol : 'estudiante';
  if (nombre.length < 2) return { error: 'Escribe tu nombre completo.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'El correo no tiene un formato válido.' };
  if (contrasena.length < 4) return { error: 'La contraseña debe tener al menos 4 caracteres.' };
  return { nombre, email, contrasena, rol };
}

const comoCuenta = (c) => ({ id: c.id, nombre: c.nombre, email: c.email, rol: c.rol });

/* ---------------- Handlers ---------------- */

async function registro(req, res, cuerpo) {
  const datos = validarRegistro(cuerpo);
  if (datos.error) return json(res, 400, { error: datos.error });

  if (await buscarPorEmail(datos.email)) {
    return json(res, 409, { error: 'Ya existe una cuenta con ese correo.' });
  }

  const cuenta = await crearCuenta(datos);
  await ejecutar(
    dialecto().insertIgnorada({
      tabla: 'perfiles',
      columnas: ['cuenta_id', 'universidad', 'semestre', 'docente', 'codigo'],
    }),
    [cuenta.id, '', '', '', '']
  );
  const token = await crearSesion(cuenta.id);
  return json(res, 201, { cuenta: comoCuenta(cuenta) }, { 'Set-Cookie': cookieSesion(token) });
}

async function login(req, res, cuerpo) {
  const cuenta = await buscarPorEmail(normalizarEmail(cuerpo.email));
  /* Se verifica un hash aunque la cuenta no exista: el tiempo de
     respuesta no debe revelar qué correos están registrados. */
  const hash = cuenta ? cuenta.password_hash : await crearHash('verificacion-de-relleno');
  const ok = await verificarHash(String(cuerpo.contrasena || ''), hash);
  if (!cuenta || !ok) return json(res, 401, { error: 'Correo o contraseña incorrectos.' });

  const token = await crearSesion(cuenta.id);
  return json(res, 200, { cuenta: comoCuenta(cuenta) }, { 'Set-Cookie': cookieSesion(token) });
}

async function salir(req, res) {
  await cerrarSesion(tokenDe(req));
  return json(res, 200, { ok: true }, { 'Set-Cookie': cookieSesion(null, { borrar: true }) });
}

async function med(req, res) {
  const cuenta = await cuentaActual(req);
  if (!cuenta) return json(res, 401, { error: 'Sin sesión' });
  return json(res, 200, { cuenta });
}

async function cambiarNombre(req, res, cuerpo) {
  const cuenta = await cuentaActual(req);
  const nombre = String(cuerpo.nombre || '').trim();
  if (nombre.length < 2) return json(res, 400, { error: 'Nombre demasiado corto.' });
  await ejecutar('UPDATE cuentas SET nombre = ? WHERE id = ?', [nombre, cuenta.id]);
  return json(res, 200, { cuenta: { ...cuenta, nombre } });
}

async function cambiarContrasena(req, res, cuerpo) {
  const cuenta = await cuentaActual(req);
  const nueva = String(cuerpo.contrasenaNueva || '');
  if (nueva.length < 4) return json(res, 400, { error: 'La nueva contraseña es muy corta.' });
  const fila = await buscarPorEmail(cuenta.email);
  if (!fila || !(await verificarHash(String(cuerpo.contrasenaActual || ''), fila.password_hash))) {
    return json(res, 403, { error: 'La contraseña actual no coincide.' });
  }
  await ejecutar('UPDATE cuentas SET password_hash = ? WHERE id = ?', [await crearHash(nueva), cuenta.id]);
  return json(res, 200, { ok: true });
}

async function obtenerDatos(req, res) {
  const cuenta = await cuentaActual(req);
  return json(res, 200, await leerTodo(cuenta.id));
}

async function guardarDatos(req, res, cuerpo) {
  const cuenta = await cuentaActual(req);
  return json(res, 200, await sincronizar(cuenta.id, cuerpo || {}));
}

/* Borra el contenido del usuario sin eliminar la cuenta. */
const TABLAS_BORRABLES = [
  'perfiles',
  'practicas',
  'estudio_sesiones',
  'evaluaciones',
  'eventos',
  'flashcards',
  'animos',
  'casos',
  'pacientes',
  'signos_vitales',
  'favoritos',
  'recientes',
  'descargas',
  'libro_entradas',
];

async function borrarDatos(req, res) {
  const cuenta = await cuentaActual(req);
  for (const tabla of TABLAS_BORRABLES) {
    await ejecutar(`DELETE FROM ${tabla} WHERE cuenta_id = ?`, [cuenta.id]);
  }
  await ejecutar(
    "UPDATE perfiles SET universidad='', semestre='', docente='', codigo='', foto=NULL WHERE cuenta_id = ?",
    [cuenta.id]
  );
  return json(res, 200, { ok: true });
}

async function ia(req, res, cuerpo) {
  const prompt = String(cuerpo?.prompt || '').trim();
  if (!prompt) return json(res, 400, { error: 'Consulta vacía.' });
  const key = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  if (!key) return json(res, 503, { error: 'Servicio de IA no configurado. Define OPENAI_API_KEY en el servidor.' });
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'Eres NurseCore AI, asistente de enfermería. No inventes referencias, no diagnostiques con certeza, no prescribas. Responde en español, con fuentes cuando sea posible.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
      }),
    });
    const data = await response.json();
    if (!response.ok) return json(res, 502, { error: data?.error?.message || 'Error del proveedor de IA.' });
    const answer = data?.choices?.[0]?.message?.content || '';
    return json(res, 200, { answer, source: 'OpenAI' });
  } catch (e) {
    return json(res, 502, { error: 'No se pudo contactar al proveedor de IA.' });
  }
}

/* ---------------- Router ---------------- */

const RUTAS = [
  { metodo: 'POST', ruta: '/api/auth/registro', handler: registro, publico: true },
  { metodo: 'POST', ruta: '/api/auth/login', handler: login, publico: true },
  { metodo: 'POST', ruta: '/api/auth/salir', handler: salir, publico: true },
  { metodo: 'GET', ruta: '/api/auth/med', handler: med, publico: true },
  { metodo: 'POST', ruta: '/api/cuenta/nombre', handler: cambiarNombre },
  { metodo: 'POST', ruta: '/api/cuenta/contrasena', handler: cambiarContrasena },
  { metodo: 'GET', ruta: '/api/datos', handler: obtenerDatos },
  { metodo: 'POST', ruta: '/api/datos', handler: guardarDatos },
  { metodo: 'DELETE', ruta: '/api/datos', handler: borrarDatos },
  { metodo: 'POST', ruta: '/api/ai', handler: ia },
];

export async function manejarApi(req, res, pathname) {
  const delRuta = RUTAS.filter((r) => r.ruta === pathname);
  if (!delRuta.length) return json(res, 404, { error: 'Recurso no encontrado' });
  /* /api/datos atiende GET, POST y DELETE: hay que casar también el método. */
  const ruta = delRuta.find((r) => r.metodo === req.method);
  if (!ruta) return json(res, 405, { error: 'Método no permitido' });

  const cuerpo = ruta.metodo === 'GET' ? {} : await leerCuerpo(req);
  const cuenta = await cuentaActual(req);
  if (!cuenta && !ruta.publico) return json(res, 401, { error: 'Sin sesión' });

  return ruta.handler(req, res, cuerpo, cuenta);
}

export const esRutaApi = (pathname) => pathname.startsWith('/api/');
