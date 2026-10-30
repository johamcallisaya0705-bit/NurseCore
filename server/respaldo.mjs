/* ============================================
   server/respaldo.mjs
   Copias íntegras de la base SQLite.
   VACUUM INTO escribe el destino de una sola vez,
   así que no hace falta detener el servidor ni
   temer una lectura a medias. La ruta nunca se
   concatena en el SQL: viaja como parámetro.
   ============================================ */

import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { config } from './config.mjs';
import { ejecutar, rutaBase } from './db.mjs';

export function carpetaRespaldos() {
  return path.resolve(config.root, config.backup.dir);
}

const p = (n) => String(n).padStart(2, '0');

/* 20261024-153012 en hora local: el orden del nombre coincide con el de
   escritura, así que la copia más reciente es siempre la última. */
function sello(fecha) {
  return (
    `${fecha.getFullYear()}${p(fecha.getMonth() + 1)}${p(fecha.getDate())}` +
    `-${p(fecha.getHours())}${p(fecha.getMinutes())}${p(fecha.getSeconds())}`
  );
}

/* Copias existentes, de la más nueva a la más vieja. */
function copias(dir) {
  let nombres;
  try {
    nombres = readdirSync(dir);
  } catch {
    return [];
  }
  return nombres
    .filter((f) => f.endsWith('.db'))
    .map((f) => {
      const archivo = path.join(dir, f);
      return { archivo, nombre: f, mtime: statSync(archivo).mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);
}

/* Se abre la copia, no el original: lo que importa es que el respaldo se
   pueda leer y contenga las tablas. */
export async function revisarCopia(archivo) {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(archivo);
  try {
    const fila = db.prepare('PRAGMA integrity_check').get();
    const detalle = String(Object.values(fila)[0]);
    const tablas = db
      .prepare("SELECT COUNT(*) n FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
      .get().n;
    return { sana: detalle === 'ok', detalle, tablas };
  } finally {
    db.close();
  }
}

/* Deja atrás las copias que pasan de BACKUP_KEEP. */
export function podar(dir = carpetaRespaldos()) {
  const lista = copias(dir);
  let eliminados = 0;
  for (const copia of lista.slice(config.backup.conservar)) {
    try {
      rmSync(copia.archivo);
      eliminados++;
    } catch {
      /* alguien más lo borró mientras tanto */
    }
  }
  return eliminados;
}

export function ultimoRespaldo(dir = carpetaRespaldos()) {
  return copias(dir)[0] || null;
}

/* Si la copia más nueva es más vieja que BACKUP_HOURS, toca hacer otra. */
export function tocaRespaldo(dir = carpetaRespaldos()) {
  const ultimo = ultimoRespaldo(dir);
  if (!ultimo) return true;
  return Date.now() - ultimo.mtime > config.backup.horas * 3600 * 1000;
}

export async function respaldar() {
  const archivo = rutaBase();
  if (archivo === ':memory:') throw new Error('Una base en memoria no se puede respaldar');
  if (!existsSync(archivo)) {
    throw new Error(`No existe la base ${path.relative(config.root, archivo)}: corre antes npm run db:init`);
  }

  const dir = carpetaRespaldos();
  mkdirSync(dir, { recursive: true });
  const base = `${path.basename(archivo, path.extname(archivo))}-${sello(new Date())}`;
  let destino = path.join(dir, `${base}.db`);
  /* VACUUM INTO no pisa un archivo que ya existe; si este segundo coincide
     con una copia buena, se guarda al lado en vez de tocar nada. */
  for (let n = 2; existsSync(destino); n++) destino = path.join(dir, `${base}-${n}.db`);

  await ejecutar('VACUUM INTO ?', [destino]);

  const revision = await revisarCopia(destino);
  if (!revision.sana) {
    rmSync(destino, { force: true });
    throw new Error(`La copia no pasó integrity_check (${revision.detalle}) y se descartó.`);
  }
  return {
    destino,
    bytes: statSync(destino).size,
    tablas: revision.tablas,
    sobrantes: podar(dir),
  };
}

/* Texto para el log, común al script y al arranque del servidor. */
export function decirRespaldo(resultado) {
  const mb = (resultado.bytes / 1024).toFixed(0);
  const podados = resultado.sobrantes ? ` · ${resultado.sobrantes} copia(s) vieja(s) fuera` : '';
  return `${path.relative(config.root, resultado.destino)} (${mb} KB, ${resultado.tablas} tablas${podados})`;
}

/* MySQL no se copia con VACUUM: lo hace mysqldump desde su propio servidor. */
export function mandatoMysqldump() {
  return (
    `mysqldump -h ${config.db.host} -P ${config.db.puerto} -u ${config.db.usuario} -p ` +
    `${config.db.nombre} > respaldo-${sello(new Date())}.sql`
  );
}
