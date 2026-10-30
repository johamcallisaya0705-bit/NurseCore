/* ============================================
   scripts/backup-db.mjs
   Copia la base SQLite a data/backups/ y comprueba
   que la copia se pueda leer antes de darla por buena.
     npm run db:backup
   Con MySQL imprime el mandato de mysqldump, que es
   como se respalda ese servidor.
   ============================================ */

import path from 'node:path';
import { config } from '../server/config.mjs';

async function porMysql() {
  const { mandatoMysqldump } = await import('../server/respaldo.mjs');
  console.log('Con MySQL el respaldo lo hace su propio servidor:\n');
  console.log(`  ${mandatoMysqldump()}\n`);
  console.log('  El -p final pide la contraseña en la terminal; no es un puerto.');
}

async function main() {
  if (!config.esSqlite) return porMysql();

  const { initPool, cerrar, modoDiario } = await import('../server/db.mjs');
  const { respaldar, decirRespaldo } = await import('../server/respaldo.mjs');

  await initPool();
  const diario = modoDiario();
  const resultado = await respaldar();
  await cerrar();

  console.log(`  ✓ ${decirRespaldo(resultado)}`);
  console.log(`\nOrigen: ${config.db.archivo} · diario de escritura: ${diario}`);
  console.log(`Para volver a esta copia:  npm run db:restore -- ${path.basename(resultado.destino)}`);
}

main().catch((e) => {
  console.error('\nNo se pudo respaldar la base.');
  console.error(`  ${e.message}`);
  process.exit(1);
});
