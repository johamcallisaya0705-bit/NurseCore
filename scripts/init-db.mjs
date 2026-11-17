/* ============================================
   scripts/init-db.mjs
   Deja lista la base del motor elegido en .env:
     DB_ENGINE=sqlite (por defecto) → crea data/nursecore.db con su esquema
     DB_ENGINE=mysql                → CREATE DATABASE y su esquema
   Idempotente: si el esquema ya está aplicado según la tabla `esquema`,
   no repite ninguna sentencia.
     npm run db:init
   ============================================ */

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { config } from '../server/config.mjs';
import {
  archivoEsquema,
  sentenciasDelEsquema,
  nombreDeSentencia,
  VERSION_ESQUEMA,
  versionEnBase,
  registrarVersion,
} from '../server/esquema.mjs';

/* Los CREATE TABLE IF NOT EXISTS nunca alteran una tabla que ya existe, así
   que una base más atrasada que el código necesita una migración a mano. */
function desajuste(anterior) {
  const limpiar = config.esSqlite
    ? `    borra ${config.db.archivo} (respáldalo antes) y vuelve a correr este comando.`
    : `    corre DROP DATABASE \`${config.db.nombre}\` y vuelve a correr este comando.`;
  return new Error(
    `La base tiene el esquema v${anterior} y este código espera v${VERSION_ESQUEMA}.\n` +
      '    No se tocó nada. Hace falta una migración, o empezar de cero:\n' +
      limpiar
  );
}

async function migrarV1aV2(ejecutar, consultar) {
  /* v2 añade los signos estructurados a los casos del estudiante y una tabla
     JSON genérica para PAE, documentación, CRED y notas profesionales. */
  const columnas = config.esSqlite
    ? await consultar('PRAGMA table_info(casos)')
    : await consultar("SHOW COLUMNS FROM casos LIKE 'signos_json'");
  const existe = config.esSqlite
    ? columnas.some((col) => col.name === 'signos_json')
    : columnas.length > 0;
  if (!existe) {
    await ejecutar(config.esSqlite
      ? 'ALTER TABLE casos ADD COLUMN signos_json TEXT NULL'
      : 'ALTER TABLE casos ADD COLUMN signos_json JSON NULL');
  }

  const nuevas = sentenciasDelEsquema().filter((sql) => /registros_clinicos/.test(sql));
  for (const sentencia of nuevas) await ejecutar(sentencia);
}

async function aplicar(ejecutar, consultar) {
  const anterior = await versionEnBase();
  if (anterior > VERSION_ESQUEMA) {
    throw new Error(`La base tiene el esquema v${anterior} y este código solo admite hasta v${VERSION_ESQUEMA}. Actualiza la aplicación.`);
  }

  if (anterior === VERSION_ESQUEMA) {
    console.log(`  · Esquema v${VERSION_ESQUEMA} ya aplicado: no se ejecuta nada.`);
    return 0;
  }

  if (anterior === 1 && VERSION_ESQUEMA === 2) {
    console.log('  · Migrando esquema v1 → v2…');
    await migrarV1aV2(ejecutar, consultar);
    await registrarVersion();
    console.log('  · Migración terminada: esquema v2.');
    return 2;
  }
  if (anterior !== 0) {
    throw new Error(`No existe una migración automática desde el esquema v${anterior}.`);
  }

  const sentencias = sentenciasDelEsquema();
  for (const sentencia of sentencias) {
    const nombre = nombreDeSentencia(sentencia);
    try {
      await ejecutar(sentencia);
      console.log(`  ✓ ${nombre}`);
    } catch (e) {
      console.error(`  ✗ ${nombre}\n    ${e.message}`);
      throw e;
    }
  }
  await registrarVersion();
  console.log(`  · Versión del esquema anotada: v${VERSION_ESQUEMA}`);
  return sentencias.length;
}

async function porSqlite() {
  const { initPool, ejecutar, todos, cerrar, rutaBase } = await import('../server/db.mjs');
  const archivo = rutaBase();
  if (archivo !== ':memory:') mkdirSync(path.dirname(archivo), { recursive: true });
  await initPool();
  const total = await aplicar((sentencia) => ejecutar(sentencia), (sql) => todos(sql));
  await cerrar();
  console.log(`\nBase de datos «${path.relative(config.root, archivo)}» lista (v${VERSION_ESQUEMA}, ${total} sentencias).`);
}

async function porMysql() {
  /* El nombre de la base va entre acentos: se valida antes de armar el SQL. */
  if (!/^[A-Za-z0-9_]+$/.test(config.db.nombre)) {
    throw new Error(`Nombre de base de datos no válido: ${config.db.nombre}`);
  }
  const mysql = (await import('mysql2/promise')).default;
  const conn = await mysql.createConnection({
    host: config.db.host,
    port: config.db.puerto,
    user: config.db.usuario,
    password: config.db.password,
  });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.db.nombre}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await conn.query(`USE \`${config.db.nombre}\``);

  /* A partir de aquí la conexión se maneja con la misma interfaz que el pool
     de SQLite, así que aplicar() no necesita saber contra cuál está hablando. */
  const { setPool, cerrar, todos, ejecutar } = await import('../server/db.mjs');
  setPool(conn, 'mysql');
  const total = await aplicar((sentencia) => conn.query(sentencia), (sql) => todos(sql));
  await cerrar();
  console.log(`\nBase de datos «${config.db.nombre}» lista (v${VERSION_ESQUEMA}, ${total} sentencias).`);
}

async function main() {
  console.log(`Motor: ${config.motor} · esquema v${VERSION_ESQUEMA} · ${path.basename(archivoEsquema())}\n`);
  if (config.esSqlite) await porSqlite();
  else await porMysql();
}

main().catch((e) => {
  console.error('\nNo se pudo preparar la base de datos.');
  console.error(`  ${e.message}`);
  if (config.esSqlite) {
    console.error(`  archivo: ${config.db.archivo}`);
    console.error('  Si la carpeta data/ no se puede crear, cambia DB_FILE en .env.');
  } else {
    console.error(`  host: ${config.db.host}:${config.db.puerto}  usuario: ${config.db.usuario}`);
    console.error('  Revisa que MySQL esté corriendo y que .env tenga la contraseña correcta.');
  }
  process.exit(1);
});
