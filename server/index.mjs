/* ============================================
   server/index.mjs
   Punto de entrada:  npm start
   - Sirve el front (index.html / dev.html + js, css, assets)
   - Expone /api/* contra la base (SQLite por defecto, MySQL opcional)
   ============================================ */

import http from 'node:http';
import { config } from './config.mjs';
import { initPool, todos, cerrar, modoDiario } from './db.mjs';
import { esRutaApi, manejarApi, json } from './api.mjs';
import { servirEstatico } from './estaticos.mjs';
import { respaldar, tocaRespaldo, decirRespaldo } from './respaldo.mjs';

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (esRutaApi(url.pathname)) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }
      await manejarApi(req, res, url.pathname);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      json(res, 405, { error: 'Método no permitido' });
      return;
    }
    await servirEstatico(req, res, url.pathname);
  } catch (e) {
    const estado = Number(e.estado) || 500;
    if (estado >= 500) console.error(`[api] ${req.method} ${url.pathname}:`, e);
    if (!res.headersSent) json(res, estado, { error: e.message || 'Error interno' });
    else res.end();
  }
});

async function arrancar() {
  try {
    await initPool();
    /* Un ping temprano contra una tabla real: si la base no existe o no
       está iniciada, mejor decirlo aquí que a media sesión. */
    await todos('SELECT id FROM cuentas LIMIT 1');
  } catch (e) {
    console.error(`\nNo se pudo usar la base de datos (motor: ${config.motor}).`);
    console.error(`  detalle: ${e.code || e.message}`);
    if (config.esSqlite) {
      console.error(`  archivo: ${config.db.archivo}`);
      console.error('\n  1) Crea la base y las tablas:  npm run db:init');
      console.error('  2) ¿Otro programa tiene el archivo abierto? Ciérralo y reintenta.');
    } else {
      console.error(`  host: ${config.db.host}:${config.db.puerto}  usuario: ${config.db.usuario}  bd: ${config.db.nombre}`);
      console.error('\n  1) Arranca el servicio de MySQL (XAMPP Control Panel o "MySQL80" en Servicios).');
      console.error('  2) Revisa credenciales en .env (DB_USER, DB_PASSWORD, DB_NAME).');
      console.error('  3) Crea la base de datos y las tablas:  npm run db:init');
    }
    console.error('');
    process.exit(1);
  }

  /* Una copia al arrancar cuesta milisegundos y es la única red que queda si
     el archivo se corrompe o alguien lo borra. Si falla, el servidor levanta
     igual: respaldar no es condición para poder trabajar. */
  if (config.esSqlite && config.db.archivo !== ':memory:' && tocaRespaldo()) {
    try {
      console.log(`  respaldo automático: ${decirRespaldo(await respaldar())}`);
    } catch (e) {
      console.warn(`  aviso: no se pudo respaldar (${e.message})`);
    }
  }

  const diario = modoDiario();
  const donde = config.esSqlite
    ? `SQLite ${config.db.archivo}${diario === 'wal' ? ' · WAL' : ''}`
    : `MySQL ${config.db.host}:${config.db.puerto}/${config.db.nombre}`;
  server.listen(config.puerto, () => {
    console.log(`NurseCore → http://localhost:${config.puerto}   (API en /api, BD: ${donde})`);
  });
}

/* Cerrar el pool consolida el -wal y suelta el archivo, así que el siguiente
   en abrirlo (un respaldo, npm run db:init) no lo encuentra ocupado. */
let cerrando = false;
for (const senal of ['SIGINT', 'SIGTERM']) {
  process.on(senal, async () => {
    if (cerrando) return;
    cerrando = true;
    console.log(`\n${senal}: cerrando la base…`);
    server.close();
    server.closeAllConnections?.();
    await cerrar().catch(() => {});
    process.exit(0);
  });
}

arrancar();
