/* ============================================
   server/esquema.mjs
   El archivo SQL del motor elegido, partido en
   sentencias sueltas para correrlas una por una
   y poder decir cuál falló. Los dos esquemas
   escriben una sentencia por bloque cerrado con
   ";" al final de línea.
   ============================================ */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { config } from './config.mjs';
import { uno, ejecutar, dialecto } from './db.mjs';

const ARCHIVOS = { mysql: 'schema.mysql.sql', sqlite: 'schema.sqlite.sql' };

/* Subir este número cuando cambie alguno de los dos .sql. npm run db:init
   compara el valor con la tabla `esquema` de la base: si coincide no repite
   nada, y si la base está más atrasada se detiene en vez de dejar tablas
   a medio actualizar (los CREATE IF NOT EXISTS nunca alteran una tabla que
   ya existe). */
export const VERSION_ESQUEMA = 1;

export function archivoEsquema() {
  return path.join(config.root, 'server', ARCHIVOS[config.motor]);
}

export function sentenciasDelEsquema() {
  return readFileSync(archivoEsquema(), 'utf8')
    .split(/;\s*\n/)
    .map((s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*--.*$/gm, '').trim())
    .filter((s) => s.length > 1);
}

/* "CREATE TABLE IF NOT EXISTS cuentas" → para el log paso a paso. */
export function nombreDeSentencia(sentencia) {
  return sentencia.split('(')[0].replace(/\s+/g, ' ').slice(0, 46);
}

/* 0 cuando la tabla todavía no existe: una base recién creada, o una de las
   primeras versiones, que no llevaban control. */
export async function versionEnBase() {
  try {
    const fila = await uno('SELECT version FROM esquema WHERE id = 1');
    return fila ? Number(fila.version) : 0;
  } catch {
    return 0;
  }
}

export async function registrarVersion() {
  const sql = dialecto().upsert({
    tabla: 'esquema',
    columnas: ['id', 'version', 'actualizado_en'],
    conflicto: ['id'],
    actualizar: ['version', 'actualizado_en'],
  });
  /* El Date viaja como parámetro: cada motor lo escribe en su hora local. */
  await ejecutar(sql, [1, VERSION_ESQUEMA, new Date()]);
}
