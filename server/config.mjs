/* ============================================
   server/config.mjs
   Configuración desde variables de entorno o .env
   (sin dependencias: el .env se parsea a mano).
   ============================================ */

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

function parsearEnv(archivo) {
  if (!existsSync(archivo)) return {};
  const out = {};
  for (const linea of readFileSync(archivo, 'utf8').split(/\r?\n/)) {
    const t = linea.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 1) continue;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const delArchivo = parsearEnv(path.join(ROOT, '.env'));
const val = (clave, porDefecto) =>
  process.env[clave] !== undefined ? process.env[clave] : delArchivo[clave] ?? porDefecto;

/* SQLite no necesita servidor ni contraseñas y ya viene dentro de Node,
   así que es el motor por defecto. MySQL se elige con DB_ENGINE=mysql. */
const motor = String(val('DB_ENGINE', 'sqlite')).trim().toLowerCase() === 'mysql' ? 'mysql' : 'sqlite';

export const config = {
  root: ROOT,
  puerto: Number(val('PORT', 3000)),
  motor,
  esSqlite: motor === 'sqlite',
  db: {
    /* SQLite: archivo dentro del proyecto. ':memory:' para pruebas. */
    archivo: val('DB_FILE', 'data/nursecore.db'),
    host: val('DB_HOST', '127.0.0.1'),
    puerto: Number(val('DB_PORT', 3306)),
    usuario: val('DB_USER', 'root'),
    password: val('DB_PASSWORD', ''),
    nombre: val('DB_NAME', 'nursecore'),
  },
  /* Días de vigencia de la cookie de sesión. */
  sesionDias: Number(val('SESSION_DAYS', 30)),
  /* Copias de la base. Solo aplican a SQLite; MySQL se respalda con mysqldump. */
  backup: {
    dir: val('BACKUP_DIR', 'data/backups'),
    conservar: Number(val('BACKUP_KEEP', 10)),
    horas: Number(val('BACKUP_HOURS', 12)),
  },
};
