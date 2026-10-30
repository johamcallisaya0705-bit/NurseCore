/* ============================================
   scripts/restore-db.mjs
   Vuelve a una copia de data/backups/:
     npm run db:restore -- data/backups/nursecore-20261024-153012.db
   También basta con el nombre del archivo.

   Antes de tocar nada mueve la base actual a
   «.antes-de-restaurar-…», así que el paso tiene vuelta. Se niega si la base
   está abierta (su -shm existe) o si el -wal aún tiene escrituras sin
   consolidar: en ambos casos restaurar ahora perdería trabajo del servidor.
   ============================================ */

import { copyFileSync, existsSync, readdirSync, renameSync, statSync } from 'node:fs';
import path from 'node:path';
import { config } from '../server/config.mjs';
import { rutaBase } from '../server/db.mjs';
import { revisarCopia, carpetaRespaldos } from '../server/respaldo.mjs';

const argv = process.argv.slice(2);
const FORZAR = argv.includes('--forzar');
const pedido = argv.find((a) => !a.startsWith('--'));

function salir(mensaje) {
  console.error(`\n${mensaje}`);
  process.exit(1);
}

function copiasDisponibles() {
  if (!existsSync(carpetaRespaldos())) return [];
  return readdirSync(carpetaRespaldos())
    .filter((f) => f.endsWith('.db'))
    .sort()
    .reverse();
}

function elegirCopia() {
  if (!pedido) return null;
  const absoluta = path.resolve(config.root, pedido);
  if (existsSync(absoluta)) return absoluta;
  const enCarpeta = path.resolve(carpetaRespaldos(), pedido);
  return existsSync(enCarpeta) ? enCarpeta : null;
}

async function main() {
  if (!config.esSqlite) {
    salir(
      'Con MySQL la restauración también le corresponde a su servidor:\n' +
        `  mysql -u ${config.db.usuario} -p ${config.db.nombre} < respaldo.sql`
    );
  }

  const destino = rutaBase();
  if (destino === ':memory:') salir('DB_FILE está en «:memory:»: no hay archivo que restaurar.');

  const copia = elegirCopia();
  if (!copia) {
    const nombres = copiasDisponibles();
    if (pedido) salir(`No encuentro la copia: ${pedido}`);
    salir(
      `Falta indicar la copia. Hay ${nombres.length} en ${path.relative(config.root, carpetaRespaldos())}/:\n` +
        (nombres.slice(0, 5).map((n) => `  npm run db:restore -- ${n}`).join('\n') || '  (ninguna todavía: corre npm run db:backup)')
    );
  }

  const revision = await revisarCopia(copia);
  if (!revision.sana) salir(`Esa copia no está sana (${revision.detalle}); elige otra.`);
  if (revision.tablas === 0) salir(`${path.basename(copia)} no tiene tablas: no es una base de NurseCore.`);

  /* Señales de que alguien tiene la base abierta. Un handle de SQLite sí
     permite renombrar el archivo en Windows, así que intentarlo y atrapar el
     error no sirve: el -shm existe mientras hay una conexión viva, y un -wal
     con contenido son escrituras que aún no pasaron al archivo. Al cerrar
     limpio, SQLite borra ambos. */
  const shm = `${destino}-shm`;
  if (!FORZAR && existsSync(shm)) {
    salir(
      'La base está abierta por otro proceso (existe su -shm): npm start probablemente siga corriendo.\n' +
        '  Detén el servidor (Ctrl-C) y vuelve a intentar. Si el archivo sobró de una caída, añade --forzar.'
    );
  }

  const wal = `${destino}-wal`;
  if (!FORZAR && existsSync(wal) && statSync(wal).size > 0) {
    salir(
      'La base tiene un -wal con datos sin consolidar: el servidor sigue (o siguió) escribiendo.\n' +
        '  Detén npm start y vuelve a intentar. Si de verdad quieres ignorarlo, añade --forzar.'
    );
  }

  const sello = new Date().toISOString().replace(/[:.]/g, '-');
  const movidos = [];
  try {
    for (const archivo of [destino, wal, shm]) {
      if (!existsSync(archivo)) continue;
      const nombre = `${archivo}.antes-de-restaurar-${sello}`;
      renameSync(archivo, nombre);
      movidos.push([nombre, archivo]);
    }
  } catch {
    /* Solo pasa con un programa que abre el archivo sin compartir borrado
       (un editor de SQLite, por ejemplo). Se devuelve todo a su lugar. */
    for (const [nombre, original] of movidos) {
      try {
        renameSync(nombre, original);
      } catch {
        /* se deja guardado: nada se perdió */
      }
    }
    salir('No se pudo mover la base: otro proceso la tiene bloqueada. Ciérralo y vuelve a intentar.');
  }

  copyFileSync(copia, destino);
  const guardados = movidos.map(([nombre]) => path.basename(nombre));
  const restaurada = await revisarCopia(destino);
  console.log(`  ✓ Restaurada ${path.basename(copia)} → ${path.relative(config.root, destino)}`);
  console.log(`    ${restaurada.tablas} tablas, integrity_check: ${restaurada.detalle}`);
  if (guardados.length) {
    console.log(`    Lo anterior quedó en: ${guardados.join(', ')}`);
    console.log('    Si todo está bien, puedes borrar esos archivos.');
  }
  console.log('\nArranca la app con:  npm start');
}

main().catch((e) => salir(e.message));
