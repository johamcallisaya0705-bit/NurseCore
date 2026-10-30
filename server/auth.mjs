/* ============================================
   server/auth.mjs
   Contraseñas con scrypt (node:crypto) y sesiones
   por token en la tabla `sesiones`.
   - Nunca se guarda la contraseña en claro.
   - La verificación es en tiempo constante.
   ============================================ */

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { config } from './config.mjs';
import { uno, ejecutar, dialecto } from './db.mjs';

const scryptAsync = promisify(scrypt);

const PARAMS = { N: 16384, r: 8, p: 1, keylen: 32 };

export async function crearHash(contrasena) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(normalizar(contrasena), salt, PARAMS.keylen, {
    N: PARAMS.N,
    r: PARAMS.r,
    p: PARAMS.p,
  });
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function verificarHash(contrasena, guardado) {
  const partes = String(guardado || '').split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, hashB64] = partes;
  const esperado = Buffer.from(hashB64, 'base64');
  let real;
  try {
    real = await scryptAsync(normalizar(contrasena), Buffer.from(saltB64, 'base64'), esperado.length, {
      N: Number(N),
      r: Number(r),
      p: Number(p),
    });
  } catch {
    return false;
  }
  return real.length === esperado.length && timingSafeEqual(real, esperado);
}

/* NFKC para que «misma» contraseña escrita en distinto orden de
   combining marks no produzca dos hashes distintos. */
function normalizar(contrasena) {
  return String(contrasena || '').normalize('NFKC');
}

export function normalizarEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/* ---------------- Sesiones ---------------- */

export function nuevoToken() {
  return randomBytes(32).toString('base64url');
}

export async function crearSesion(cuentaId) {
  const token = nuevoToken();
  const expira = new Date(Date.now() + config.sesionDias * 86400000);
  await ejecutar(
    'INSERT INTO sesiones (token, cuenta_id, expira_en) VALUES (?, ?, ?)',
    [token, cuentaId, formatearFecha(expira)]
  );
  /* Barrido barato: aprovecha el login para tirar las caducadas. */
  await ejecutar(`DELETE FROM sesiones WHERE expira_en < ${dialecto().ahora()}`);
  return token;
}

export async function cerrarSesion(token) {
  if (!token) return;
  await ejecutar('DELETE FROM sesiones WHERE token = ?', [token]);
}

export async function cuentaDesdeToken(token) {
  if (!token) return null;
  const fila = await uno(
    `SELECT c.id, c.nombre, c.email, c.rol
       FROM sesiones s
       JOIN cuentas c ON c.id = s.cuenta_id
      WHERE s.token = ? AND s.expira_en > ${dialecto().ahora()}`,
    [token]
  );
  return fila || null;
}

/* ---------------- Cuentas ---------------- */

export async function crearCuenta({ nombre, email, contrasena, rol }) {
  const result = await ejecutar(
    'INSERT INTO cuentas (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
    [String(nombre).trim(), normalizarEmail(email), await crearHash(contrasena), rol === 'profesional' ? 'profesional' : 'estudiante']
  );
  return { id: result.insertId, nombre: String(nombre).trim(), email: normalizarEmail(email), rol };
}

export async function buscarPorEmail(email) {
  return uno('SELECT * FROM cuentas WHERE email = ?', [normalizarEmail(email)]);
}

export function formatearFecha(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}:${pad(d.getSeconds())}`;
}

/* ---------------- Cookie ---------------- */

export function cookieSesion(token, { borrar = false } = {}) {
  const partes = [
    `nc_sesion=${token || ''}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${borrar ? 0 : config.sesionDias * 86400}`,
  ];
  return partes.join('; ');
}

export function leerCookie(header, nombre = 'nc_sesion') {
  const cookie = String(header || '');
  for (const par of cookie.split(';')) {
    const i = par.indexOf('=');
    if (i < 0) continue;
    if (par.slice(0, i).trim() === nombre) return decodeURIComponent(par.slice(i + 1).trim());
  }
  return null;
}
