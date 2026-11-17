/* ============================================
   tests-respaldo.mjs
   Lo que solo se puede probar sobre un archivo real:
   el diario WAL, que una sentencia fallida no deje
   una transacción colgada, el control de versión del
   esquema, las copias de npm run db:backup y la vuelta
   con npm run db:restore.

   Trabaja sobre archivos en os.tmpdir(); nunca toca
   data/nursecore.db ni data/backups del proyecto.

   Ejecutar con:  npm test
   ============================================ */

import { existsSync, mkdirSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RAIZ = import.meta.dirname;
const CARPETA = path.join(os.tmpdir(), 'nc-respaldo-test');
const ARCHIVO = path.join(CARPETA, 'nursecore.db');
const OTRA = path.join(CARPETA, 'otra.db');
const COPIAS = path.join(CARPETA, 'backups');

rmSync(CARPETA, { recursive: true, force: true });
mkdirSync(CARPETA, { recursive: true });
mkdirSync(COPIAS, { recursive: true });

/* El entorno va antes de importar: config.mjs lo lee al cargarse. */
process.env.DB_ENGINE = 'sqlite';
process.env.DB_FILE = ARCHIVO;
process.env.BACKUP_DIR = COPIAS;
process.env.BACKUP_KEEP = '3';
process.env.BACKUP_HOURS = '12';
process.env.DB_PASSWORD = 'secreto-que-no-debe-salir';

const { config } = await import('./server/config.mjs');
const { initPool, ejecutar, todos, uno, cerrar, modoDiario } = await import('./server/db.mjs');
const { sentenciasDelEsquema, VERSION_ESQUEMA, versionEnBase, registrarVersion } = await import('./server/esquema.mjs');
const { respaldar, revisarCopia, podar, tocaRespaldo, ultimoRespaldo, mandatoMysqldump } = await import('./server/respaldo.mjs');

let pass = 0;
let fail = 0;
const fallos = [];

function assert(cond, etiqueta) {
  let ok = false;
  let texto = etiqueta;
  try {
    ok = typeof cond === 'function' ? !!cond() : !!cond;
  } catch (e) {
    texto = `${etiqueta} (lanzó: ${e.message})`;
  }
  if (ok) {
    pass += 1;
    console.log(`  ✓ ${texto}`);
  } else {
    fail += 1;
    fallos.push(texto);
    console.log(`  ✗ ${texto}`);
  }
}

function bloque(titulo) {
  console.log(`\n□ ${titulo}`);
}

async function lanzaAsync(fn) {
  try {
    await fn();
    return null;
  } catch (e) {
    return e;
  }
}

const numero = async (sql) => Number(Object.values(await uno(sql))[0]);

/* Lee un archivo de base sin pasar por el servidor. */
async function consultar(archivo, sql) {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(archivo);
  try {
    return db.prepare(sql).get();
  } finally {
    db.close();
  }
}

/* Corre un script del proyecto como lo haría npm, sobre la base de prueba. */
function correr(script, argumentos = [], archivo = ARCHIVO) {
  try {
    const texto = execFileSync('node', [path.join(RAIZ, script), ...argumentos], {
      cwd: RAIZ,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, DB_FILE: archivo },
    });
    return { codigo: 0, texto };
  } catch (e) {
    return { codigo: e.status ?? 1, texto: `${e.stdout || ''}${e.stderr || ''}${e.message}` };
  }
}

/* ---------------- Diario ---------------- */

bloque('Diario WAL sobre un archivo real');
await initPool();
assert(modoDiario() === 'wal', 'modoDiario() dice wal');
assert(String(Object.values(await uno('PRAGMA journal_mode'))[0]) === 'wal', 'la conexión está en WAL');
assert((await numero('PRAGMA synchronous')) === 1, 'synchronous en NORMAL: barato y seguro con WAL');
assert((await numero('PRAGMA foreign_keys')) === 1, 'las claves foráneas siguen aplicándose');
assert((await numero('PRAGMA busy_timeout')) === 5000, 'busy_timeout da 5 s antes de rendirse');

/* ---------------- Versión del esquema ---------------- */

bloque('El esquema sabe qué versión tiene');
assert((await versionEnBase()) === 0, 'sin la tabla esquema se lee versión 0');
for (const sentencia of sentenciasDelEsquema()) await ejecutar(sentencia);
const tablas = (await todos("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")).map((r) => r.name);
assert(tablas.length === 18 && tablas.includes('esquema'), `las 18 tablas existen (${tablas.length})`);
await registrarVersion();
assert((await versionEnBase()) === VERSION_ESQUEMA, `la versión queda anotada (v${VERSION_ESQUEMA})`);
await registrarVersion();
assert((await numero('SELECT COUNT(*) n FROM esquema')) === 1, 'anotar dos veces no duplica la fila');

/* ---------------- Sentencia fallida ---------------- */

bloque('Una sentencia fallida no deja un BEGIN colgado');
await ejecutar("INSERT INTO cuentas (nombre, email, password_hash, rol) VALUES ('Ana', 'ana@prueba.pe', 'hash', 'estudiante')");
const cuenta = await uno("SELECT id FROM cuentas WHERE email = 'ana@prueba.pe'");
await ejecutar('INSERT INTO practicas (cuenta_id, cliente_id, lugar, horas) VALUES (?, ?, ?, ?)', [cuenta.id, 'cli-1', 'Hospital', 6]);
const error = await lanzaAsync(() =>
  ejecutar('INSERT INTO libro_entradas (cuenta_id, cliente_id, tipo, code) VALUES (?, ?, ?, ?)', [cuenta.id, 'cli-mala', 'no-existe', 'X'])
);
assert(error !== null, 'el CHECK de tipo rechaza la fila inválida');
assert(error === null || /CHECK constraint failed/i.test(error.message), 'el rechazo viene del CHECK, no de la sintaxis');
await ejecutar('INSERT INTO practicas (cuenta_id, cliente_id, lugar, horas) VALUES (?, ?, ?, ?)', [cuenta.id, 'cli-2', 'CPS', 4]);
await cerrar();
assert(Number((await consultar(ARCHIVO, 'SELECT COUNT(*) n FROM practicas')).n) === 2, 'las dos buenas siguen vivas al reabrir: nada quedó en un BEGIN colgado');
assert(Number((await consultar(ARCHIVO, 'SELECT COUNT(*) n FROM libro_entradas')).n) === 0, 'la fila inválida nunca entró');

/* ---------------- npm run db:init ---------------- */

bloque('npm run db:init respeta la versión anotada');
const crea = correr('scripts/init-db.mjs', [], OTRA);
assert(crea.codigo === 0 && /✓ CREATE TABLE IF NOT EXISTS cuentas/.test(crea.texto), 'una base nueva se inicia completa');
assert(new RegExp(`lista \\(v${VERSION_ESQUEMA}`).test(crea.texto), 'el log dice qué versión dejó aplicada');
const repite = correr('scripts/init-db.mjs', [], OTRA);
assert(/ya aplicado/.test(repite.texto) && !/✓ CREATE/.test(repite.texto), 'la segunda vez no repite ninguna sentencia');

await consultar(OTRA, 'UPDATE esquema SET version = 99');
const desajuste = correr('scripts/init-db.mjs', [], OTRA);
assert(desajuste.codigo !== 0 && /esquema v99/.test(desajuste.texto), 'si la base tiene una versión incompatible, se detiene sin tocar nada');
assert(Number((await consultar(OTRA, 'SELECT COUNT(*) n FROM esquema')).n) === 1, 'la base desajustada sigue intacta');

/* ---------------- npm run db:backup ---------------- */

bloque('npm run db:backup');
await initPool();
const copiaA = await respaldar();
assert(existsSync(copiaA.destino), 'la copia existe junto a la base de prueba');
assert(copiaA.tablas === 18, `la copia trae las 18 tablas (${copiaA.tablas})`);
assert((await revisarCopia(copiaA.destino)).sana, 'la copia pasa integrity_check');
assert(ultimoRespaldo().archivo === copiaA.destino, 'la copia más nueva es la última hecha');
assert(tocaRespaldo() === false, 'con una copia recién hecha no toca otra');

const hace13h = new Date(Date.now() - 13 * 3600 * 1000);
utimesSync(copiaA.destino, hace13h, hace13h);
assert(tocaRespaldo() === true, 'con la copia más vieja que BACKUP_HOURS sí toca otra');
const mandato = mandatoMysqldump();
assert(/mysqldump/.test(mandato) && mandato.includes(config.db.nombre), 'el aviso de MySQL nombra el servidor y la base');
assert(!mandato.includes(process.env.DB_PASSWORD), 'la contraseña no aparece en el mandato');

/* ---------------- npm run db:restore ---------------- */

bloque('npm run db:restore');
await ejecutar('INSERT INTO practicas (cuenta_id, cliente_id, lugar, horas) VALUES (?, ?, ?, ?)', [cuenta.id, 'cli-marca', 'Con marca', 1]);
await cerrar();

const walFalso = `${ARCHIVO}-wal`;
writeFileSync(walFalso, 'datos sin consolidar');
const protegida = correr('scripts/restore-db.mjs', [path.basename(copiaA.destino)]);
assert(protegida.codigo !== 0 && /-wal/.test(protegida.texto), 'se detiene si hay un -wal con escrituras vivas');
rmSync(walFalso, { force: true });

const sinArgs = correr('scripts/restore-db.mjs', []);
assert(sinArgs.codigo !== 0 && /Falta indicar la copia/.test(sinArgs.texto), 'sin argumento enumera las copias disponibles');

/* Un handle de SQLite permite renombrar el archivo, así que la señal de que
   hay otro proceso trabajando es su -shm (SQLite lo borra al cerrar limpio). */
const shmFalso = `${ARCHIVO}-shm`;
writeFileSync(shmFalso, '');
const abierta = correr('scripts/restore-db.mjs', [path.basename(copiaA.destino)]);
rmSync(shmFalso, { force: true });
assert(abierta.codigo !== 0 && /abierta por otro proceso/.test(abierta.texto), 'se niega si la base está abierta por otro proceso');
assert(
  !readdirSync(CARPETA).some((f) => f.includes('antes-de-restaurar')),
  'el intento rechazado no movió ni borró nada'
);
assert(Number((await consultar(ARCHIVO, 'SELECT COUNT(*) n FROM practicas')).n) === 3, 'la base sigue con sus tres filas, intacta');

const restaurada = correr('scripts/restore-db.mjs', [path.basename(copiaA.destino)]);
assert(restaurada.codigo === 0 && /Restaurada/.test(restaurada.texto), 'db:restore repone la copia');
assert(Number((await consultar(ARCHIVO, 'SELECT COUNT(*) n FROM practicas')).n) === 2, 'la marca posterior desapareció: la base volvió a la copia');
assert(
  readdirSync(CARPETA).some((f) => f.includes('antes-de-restaurar')),
  'lo anterior quedó guardado al lado, con vuelta'
);

await initPool();
assert((await uno('SELECT version FROM esquema WHERE id = 1')).version === VERSION_ESQUEMA, 'la base restaurada conserva su versión');
await cerrar();

/* ---------------- Poda (al final: borra copias) ---------------- */

bloque('BACKUP_KEEP podar');
await initPool();
const copiaB = await respaldar();
await cerrar();
for (let i = 0; i < 5; i++) {
  const f = path.join(COPIAS, `simulada-${i}.db`);
  writeFileSync(f, 'x');
  const t = new Date(Date.now() - (i + 1) * 60000);
  utimesSync(f, t, t);
}
const fuera = podar();
const quedan = readdirSync(COPIAS).filter((f) => f.endsWith('.db')).sort();
/* Siete copias hay en la carpeta: se quedan las tres más nuevas, fuera cuatro. */
assert(fuera === 4, `podar deja BACKUP_KEEP copias (${fuera} fuera)`);
const esperadas = [path.basename(copiaB.destino), 'simulada-0.db', 'simulada-1.db'].sort();
assert(quedan.join(',') === esperadas.join(','), `las que quedan son las tres más nuevas (${quedan.join(', ')})`);
assert(!quedan.includes(path.basename(copiaA.destino)), 'la copia vieja sí se fue');

rmSync(CARPETA, { recursive: true, force: true });

console.log(`\nResumen · WAL, versión y respaldo: ${pass} correctas, ${fail} fallidas`);
if (fail) {
  console.log('\nFallaron:');
  for (const f of fallos) console.log(`  · ${f}`);
  process.exit(1);
}
