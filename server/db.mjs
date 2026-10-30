/* ============================================
   server/db.mjs
   Acceso a datos con dos motores: SQLite (node:sqlite,
   ya viene con Node) y MySQL (mysql2). Los dos se manejan
   con la misma interfaz — query(sql, params) devuelve
   [filas] o [resultado] y getConnection() abre
   transacciones — así el resto del servidor no necesita
   saber contra cuál está hablando. El dialecto SQL se
   pide con dialecto().
   ============================================ */

import path from 'node:path';
import { config } from './config.mjs';
import { mysql as dialectoMysql, sqlite as dialectoSqlite } from './dialectos.mjs';

let pool = null;
let dialectoActual = config.esSqlite ? dialectoSqlite : dialectoMysql;

const LECTURA = /^\s*(SELECT|PRAGMA|WITH|EXPLAIN)\b/i;

/* SQLite se niega a ejecutar VACUUM dentro de una transacción, así que estas
   sentencias van solas, sin el BEGIN que envuelve a las escrituras. */
const FUERA_DE_TRANSACCION = /^\s*(VACUUM)\b/i;

export function opcionesMysql() {
  return {
    host: config.db.host,
    port: config.db.puerto,
    user: config.db.usuario,
    password: config.db.password,
    waitForConnections: true,
    connectionLimit: 5,
    /* DATE y DATETIME llegan como texto tal cual los usa el front. */
    dateStrings: true,
    charset: 'utf8mb4_unicode_ci',
  };
}

export function opcionesMysqlConBase() {
  return { ...opcionesMysql(), database: config.db.nombre };
}

/* ---------------- SQLite ---------------- */

/* node:sqlite solo acepta null, number, bigint y string. */
function normalizar(parametro) {
  if (parametro === undefined) return null;
  if (typeof parametro === 'boolean') return parametro ? 1 : 0;
  if (parametro instanceof Date) {
    const p = (n) => String(n).padStart(2, '0');
    return `${parametro.getFullYear()}-${p(parametro.getMonth() + 1)}-${p(parametro.getDate())} ${p(
      parametro.getHours()
    )}:${p(parametro.getMinutes())}:${p(parametro.getSeconds())}`;
  }
  return parametro;
}

/* ':memory:' es un modo especial de SQLite, no una ruta de archivo. */
export function rutaBase() {
  return config.db.archivo === ':memory:' ? ':memory:' : path.resolve(config.root, config.db.archivo);
}

async function crearSqlite() {
  const { DatabaseSync } = await import('node:sqlite');
  const archivo = rutaBase();
  const db = new DatabaseSync(archivo);
  /* Las claves foráneas del esquema no se aplican si no se piden. */
  db.exec('PRAGMA foreign_keys = ON');
  /* Dos procesos del mismo proyecto (el servidor y un script) pueden toparse:
     busy_timeout espera en vez de fallar al instante. */
  db.exec('PRAGMA busy_timeout = 5000');
  /* WAL: la escritura no bloquea las lecturas y, si el proceso muere a
     mitad, el -wal recupera la base al volver a abrirla. En ':memory:'
     SQLite responde «memory» sin más, y un disco de red puede rechazarlo. */
  let journal = 'memory';
  try {
    journal = db.prepare('PRAGMA journal_mode = WAL').get().journal_mode;
    /* Con WAL, NORMAL ya protege la integridad ante un corte del proceso. */
    if (journal === 'wal') db.exec('PRAGMA synchronous = NORMAL');
  } catch {
    db.exec('PRAGMA journal_mode = DELETE');
    journal = 'delete';
  }

  let abierta = false;
  let pidieronBegin = false;

  /* SQLite es síncrono, pero una transacción abarca varios await: la cola
     deja que una sentencia termine antes de que otra abra o cierre la suya. */
  let cola = Promise.resolve();
  const anti = (trabajo) => {
    const corrida = cola.then(trabajo, trabajo);
    cola = corrida.then(
      () => {},
      () => {}
    );
    return corrida;
  };

  const correr = (sql, parametros, { dentroDeTransaccion }) =>
    anti(() => {
      const lee = LECTURA.test(sql);
      /* Si no hay transacción abierta, esta sentencia es la que la levanta. */
      const levanta = !lee && !abierta && !FUERA_DE_TRANSACCION.test(sql);
      const laPideOtro = levanta && (dentroDeTransaccion || pidieronBegin);
      if (levanta) {
        db.exec('BEGIN');
        abierta = true;
      }
      pidieronBegin = false;
      let stmt;
      try {
        stmt = db.prepare(sql);
        const args = (parametros || []).map(normalizar);
        const salida = lee ? stmt.all(...args) : stmt.run(...args);
        /* Fuera de transacción se cierra aquí mismo, como el autocommit de mysql2. */
        if (levanta && !laPideOtro) {
          db.exec('COMMIT');
          abierta = false;
        }
        return salida;
      } catch (e) {
        /* Una sentencia que falló dejando su propio BEGIN abierto envenenaría
           las siguientes: MySQL habría hecho autocommit y la sigue pareciendo. */
        if (levanta && !laPideOtro && abierta) {
          try {
            db.exec('ROLLBACK');
          } catch {
            /* ya estaba cerrada */
          }
          abierta = false;
        }
        throw e;
      }
    });

  const consultar = (sql, parametros, opciones) => {
    const salida = correr(sql, parametros, opciones);
    if (LECTURA.test(sql)) return salida.then((filas) => [filas, []]);
    return salida.then((r) => [{ insertId: Number(r.lastInsertRowid ?? 0), affectedRows: Number(r.changes ?? 0) }]);
  };

  const transaccion = (estado) => ({
    query: (sql, parametros = []) => consultar(sql, parametros, { dentroDeTransaccion: true }),
    /* Como mysql2, el BEGIN se difiere hasta la primera escritura. */
    beginTransaction: async () => {
      estado.en = true;
      pidieronBegin = true;
    },
    commit: async () => {
      await anti(() => {
        if (estado.en && abierta) {
          db.exec('COMMIT');
          abierta = false;
        }
        estado.en = false;
        pidieronBegin = false;
      });
    },
    rollback: async () => {
      await anti(() => {
        if (estado.en && abierta) {
          db.exec('ROLLBACK');
          abierta = false;
        }
        estado.en = false;
        pidieronBegin = false;
      });
    },
    release: () => {},
  });

  const estado = { en: false };
  const conn = transaccion(estado);

  return {
    motor: 'sqlite',
    archivo,
    journal,
    query: (sql, parametros = []) => consultar(sql, parametros, { dentroDeTransaccion: false }),
    getConnection: async () => {
      estado.en = true;
      return conn;
    },
    end: () =>
      anti(() => {
        if (abierta) {
          try {
            db.exec('ROLLBACK');
          } catch {
            /* ya estaba cerrada */
          }
          abierta = false;
        }
        db.close();
      }),
  };
}

/* ---------------- Motor ---------------- */

export async function initPool() {
  if (pool) return pool;
  if (config.esSqlite) {
    pool = await crearSqlite();
    dialectoActual = dialectoSqlite;
  } else {
    const mysql = (await import('mysql2/promise')).default;
    pool = await mysql.createPool(opcionesMysqlConBase());
    dialectoActual = dialectoMysql;
  }
  return pool;
}

export function getPool() {
  if (!pool) throw new Error('initPool() no se ejecutó todavía');
  return pool;
}

/* 'wal', 'delete' o 'memory' según el archivo abierto; null si es MySQL,
   donde la durabilidad la administra el propio servidor. */
export function modoDiario() {
  return pool && pool.motor === 'sqlite' ? pool.journal : null;
}

/* setPool() sustituye la conexión para probar la lógica sin servidor;
   con un motor falso se elige también el dialecto que ese falso entiende. */
export function setPool(nuevo, motor = null) {
  pool = nuevo;
  dialectoActual = motor === 'sqlite' ? dialectoSqlite : dialectoMysql;
}

/* Se lee al ejecutar cada sentencia, no al importar: setPool() puede
   cambiar de motor en caliente durante las pruebas. */
export function dialecto() {
  return dialectoActual;
}

export async function cerrar() {
  if (!pool) return;
  const actual = pool;
  pool = null;
  await actual.end();
}

export async function todos(sql, params = []) {
  const [rows] = await getPool().query(sql, params);
  return rows;
}

export async function uno(sql, params = []) {
  const rows = await todos(sql, params);
  return rows[0] || null;
}

export async function ejecutar(sql, params = []) {
  const [result] = await getPool().query(sql, params);
  return result;
}

/* Ejecuta fn dentro de una transacción; si lanza, hace rollback. */
export async function enTransaccion(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const salida = await fn(conn);
    await conn.commit();
    return salida;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
