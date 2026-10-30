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

async function aplicar(ejecutar) {
  const anterior = await versionEnBase();
  if (anterior > 0 && anterior !== VERSION_ESQUEMA) throw desajuste(anterior);

  if (anterior === VERSION_ESQUEMA) {
    console.log(`  · Esquema v${VERSION_ESQUEMA} ya aplicado: no se ejecuta nada.`);
    return 0;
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
  const { initPool, ejecutar, cerrar, rutaBase } = await import('../server/db.mjs');
  const archivo = rutaBase();
  if (archivo !== ':memory:') mkdirSync(path.dirname(archivo), { recursive: true });
  await initPool();
  const total = await aplicar((sentencia) => ejecutar(sentencia));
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
  const { setPool, cerrar } = await import('../server/db.mjs');
  setPool(conn, 'mysql');
  const total = await aplicar((sentencia) => conn.query(sentencia));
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
