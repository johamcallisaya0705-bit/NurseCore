/* ============================================
   tests-base.mjs
   La lógica del servidor contra SQLite de verdad:
   el mismo esquema que crea `npm run db:init`, el
   mismo node:sqlite que usa `npm start` y los
   mismos endpoints que toca el navegador.

   Esta suite es la que falta cuando solo se corre
   tests-servidor.mjs, que usa un motor en memoria:
   acá se validan la sintaxis real, los CHECK, las
   claves foráneas, el rollback de verdad y la hora
   local con la que comparan las sesiones.

   Ejecutar con:  npm test
   ============================================ */

import { Writable } from 'node:stream';

/* Base en memoria: nada toca data/nursecore.db. Se define antes de
   importar nada del servidor porque config.mjs lee el entorno al cargarse. */
process.env.DB_ENGINE = 'sqlite';
process.env.DB_FILE = ':memory:';

const { initPool, ejecutar, todos, uno, cerrar } = await import('./server/db.mjs');
const { sentenciasDelEsquema } = await import('./server/esquema.mjs');
const { sincronizar, leerTodo } = await import('./server/sincronizar.mjs');
const { crearSesion, cuentaDesdeToken, formatearFecha, leerCookie } = await import('./server/auth.mjs');
const { manejarApi, esRutaApi } = await import('./server/api.mjs');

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

function lanza(fn) {
  try {
    fn();
    return null;
  } catch (e) {
    return e;
  }
}

async function lanzaAsync(fn) {
  try {
    await fn();
    return null;
  } catch (e) {
    return e;
  }
}

/* ---------------- req / res falsos ---------------- */

class ResFalso extends Writable {
  constructor() {
    super();
    this.statusCode = 0;
    this.headers = {};
    this.cuerpo = '';
  }
  writeHead(estado, cabeceras) {
    this.statusCode = estado;
    Object.assign(this.headers, cabeceras || {});
  }
  _write(trozo, _enc, cb) {
    this.cuerpo += trozo.toString();
    cb();
  }
  get datos() {
    try {
      return JSON.parse(this.cuerpo);
    } catch {
      return this.cuerpo;
    }
  }
  get token() {
    return leerCookie(this.headers['Set-Cookie'] || '');
  }
}

async function api(metodo, url, cuerpo, cookie) {
  const res = new ResFalso();
  const req = {
    method: metodo,
    url,
    headers: { cookie: cookie ? `nc_sesion=${cookie}` : '' },
    [Symbol.asyncIterator]: async function* it() {
      if (cuerpo !== undefined) yield Buffer.from(JSON.stringify(cuerpo));
    },
  };
  await manejarApi(req, res, url);
  return res;
}

/* ---------------- payload de ejemplo ---------------- */

const CONTENIDO = {
  perfil: { universidad: 'UNFV', semestre: '7.º', docente: 'Lic. Ríos', codigo: '2026-12345', foto: '' },
  practicas: [
    { id: 'pra-1', lugar: "O'Neill; DROP TABLE practicas--", area: 'Medicina', fecha: '2026-10-01', horas: 6, docente: 'LP', notas: null },
    { id: 'pra-2', lugar: 'CPS Santa Anita', area: 'Atención primaria', fecha: '2026-10-03', horas: 4.5, docente: '', notas: 'vacunas' },
  ],
  estudio: [{ id: 'est-1', ms: 1500000, nota: 'Dosis IV', fecha: '2026-10-04' }],
  evalua: [
    { id: 'eva-1', materia: 'Farmacología', nota: 14, fecha: '2026-10-05', detalle: 'Parcial 2' },
    { id: 'eva-2', materia: 'Sin nota todavía', nota: '', fecha: '', detalle: '' },
  ],
  events: [{ id: 'ev-1', titulo: 'Rotación', fecha: '2026-10-22', hora: '08:00', tipo: 'Práctica clínica', lugar: 'HN Niño' }],
  flashcards: [
    { id: 'fc-1', pregunta: 'Rango de SpO₂', respuesta: '95–100 %', tema: 'Signos vitales', estudiada: true, repasos: 3 },
    { id: 'fc-2', pregunta: 'Glasgow', respuesta: 'Ocular, verbal, motora', tema: 'Neuro', estudiada: false, repasos: 0 },
  ],
  mood: [{ fecha: '2026-10-06', emoji: '🙂', nota: 'Día largo' }],
  casos: [{ id: 'caso-1', titulo: 'Shock séptico', area: 'Crítico', paciente: 'HC-1', situacion: 's', preguntas: 'p', respuesta: 'r', signosVitales: { fc: 118, fr: 24, paSistolica: 90, paDiastolica: 55, spo2: 93, temperatura: 38.1 }, creado: 1760000000000 }],
  pacientes: [{ id: 'pac-1', hc: 'HC-1', cama: '12', nombres: 'María', apellidoPaterno: 'Quispe', apellidoMaterno: 'Ticona' }],
  vitals: [
    { id: 'sv-1', patientId: 'pac-1', fecha: '2026-10-06', hora: '09:30', temperatura: 37.2, paSistolica: 120, paDiastolica: 78, fc: 74, fr: 16, spo2: 97, peso: 62.5, observaciones: 'Estable' },
    { id: 'sv-2', patientId: 'pac-1', fecha: '2026-10-06', hora: '15:00', temperatura: 38.4, paSistolica: 128, paDiastolica: 82, fc: 96, fr: 20, spo2: 94, peso: null, observaciones: '' },
  ],
  clinica: [{ id: 'clin-1', tipo: 'cred-control', titulo: 'CRED · P-1', fecha: '2026-10-06', datos: { edad: '2 meses, 0 días', peso: 5.2, talla: 58.1 }, creado: 1760000000000 }],
  customLib: [
    { id: 'cus-1', type: 'manual', code: 'P-1', title: 'Curación propia', tags: ['propio', 'curación'], sections: [{ h: 'Antes', c: 'x' }, { h: 'Después', c: 'y' }] },
  ],
  lib: {
    favs: ['NANDA-001', 'NIC-002'],
    recents: ['NOC-005'],
    downloads: ['manual-esquema-2026'],
    downloadedTs: { 'manual-esquema-2026': 1760000000000 },
  },
};

/* ========================================================= */

await initPool();

bloque('Esquema real de SQLite');

{
  const sentencias = sentenciasDelEsquema();
  const error = await lanzaAsync(async () => {
    for (const s of sentencias) await ejecutar(s);
  });
  assert(error === null, `las ${sentencias.length} sentencias del esquema corren sin error${error ? ': ' + error.message : ''}`);

  const tablas = (await todos("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")).map((r) => r.name);
  const ESPERADAS = [
    'cuentas', 'sesiones', 'perfiles', 'practicas', 'estudio_sesiones', 'evaluaciones', 'eventos', 'flashcards',
    'animos', 'casos', 'pacientes', 'signos_vitales', 'favoritos', 'recientes', 'descargas', 'libro_entradas',
    'esquema', 'registros_clinicos',
  ];
  const faltan = ESPERADAS.filter((t) => !tablas.includes(t));
  assert(faltan.length === 0 && tablas.length === 18, `las 18 tablas existen${faltan.length ? ', faltan: ' + faltan.join(', ') : ''}`);

  const indices = (await todos("SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'idx_%'")).map((r) => r.name);
  assert(indices.length >= 8, `los índices del esquema mysql también existen aquí (${indices.length})`);

  const mala = await lanzaAsync(() =>
    ejecutar("INSERT INTO cuentas (nombre, email, password_hash, rol) VALUES ('x', 'x@y.z', 'hash', 'administrador')")
  );
  assert(mala !== null, 'el CHECK de rol rechaza un rol fuera de la lista');

  await ejecutar("INSERT INTO cuentas (nombre, email, password_hash, rol) VALUES ('x', 'un@ico.pe', 'hash', 'estudiante')");
  const duplicada = await lanzaAsync(() =>
    ejecutar("INSERT INTO cuentas (nombre, email, password_hash, rol) VALUES ('y', 'un@ico.pe', 'hash2', 'estudiante')")
  );
  assert(duplicada !== null, 'el correo único no admite duplicados');

  const creada = await uno("SELECT id FROM cuentas WHERE email = 'un@ico.pe'");
  await ejecutar('INSERT INTO practicas (cuenta_id, cliente_id, lugar) VALUES (?, ?, ?)', [creada.id, 'fk-1', 'borrable']);
  await ejecutar('DELETE FROM cuentas WHERE id = ?', [creada.id]);
  const huerfana = await uno("SELECT COUNT(*) AS n FROM practicas WHERE cliente_id = 'fk-1'");
  assert(huerfana.n === 0, 'al borrar la cuenta sus filas se borran en cascada');
}

bloque('API completa contra la base real');

let token = null;
let cuentaId = 0;

{
  const registro = await api('POST', '/api/auth/registro', {
    nombre: 'Ana Prueba',
    email: '  ANA@NURSECORE.PE ',
    contrasena: 'secreta123',
    rol: 'estudiante',
  });
  assert(registro.statusCode === 201, 'registro responde 201');
  token = registro.token;
  assert(typeof token === 'string' && token.length === 43, 'la sesión llega en una cookie con token');
  cuentaId = registro.datos.cuenta.id;

  const fila = await uno('SELECT nombre, email, password_hash FROM cuentas WHERE id = ?', [cuentaId]);
  assert(fila.email === 'ana@nursecore.pe', 'el correo se guarda normalizado');
  assert(/^scrypt\$/.test(fila.password_hash), 'la contraseña se guarda como hash scrypt');
  assert(!JSON.stringify(fila).includes('secreta123'), 'la contraseña en claro no está en la fila');

  const perfil = await uno('SELECT cuenta_id, universidad FROM perfiles WHERE cuenta_id = ?', [cuentaId]);
  assert(perfil && perfil.universidad === '', 'el registro crea la fila de perfil vacía (INSERT OR IGNORE)');

  const med = await api('GET', '/api/auth/med', undefined, token);
  assert(med.statusCode === 200 && med.datos.cuenta.nombre === 'Ana Prueba', 'la cookie devuelve la cuenta');
  assert((await api('GET', '/api/auth/med')).statusCode === 401, 'sin cookie no hay sesión');

  const guardado = await api('POST', '/api/datos', CONTENIDO, token);
  assert(guardado.statusCode === 200 && guardado.datos.sincronizado.length === 13, 'las 13 colecciones se sincronizan');

  const datos = await api('GET', '/api/datos', undefined, token);
  const leido = datos.datos;
  /* El orden de lectura es id DESC, así que se busca por id, no por índice. */
  const pra1 = leido.practicas.find((p) => p.id === 'pra-1');
  const fc1 = leido.flashcards.find((f) => f.id === 'fc-1');
  assert(leido.practicas.length === 2 && pra1.lugar === "O'Neill; DROP TABLE practicas--", 'las prácticas vuelven tal cual, comillas incluidas');
  assert(leido.practicas.find((p) => p.id === 'pra-2').horas === 4.5, 'las horas decimales se conservan');
  assert(leido.perfil.universidad === 'UNFV' && leido.perfil.docente === 'Lic. Ríos', 'el perfil viaja de ida y de vuelta');
  assert(fc1.estudiada === true && leido.flashcards.find((f) => f.id === 'fc-2').estudiada === false, 'el booleano de flashcards vuelve como booleano');
  assert(leido.evalua.length === 2 && leido.evalua.some((e) => e.nota === '' && e.materia === 'Sin nota todavía'), 'una nota vacía se guarda como nulo y vuelve vacía');
  assert(leido.mood.length === 1 && leido.mood[0].emoji === '🙂', 'el ánimo del día se guarda por fecha');
  assert(leido.customLib[0].tags[1] === 'curación' && leido.customLib[0].sections.length === 2, 'tags y secciones JSON se reconstruyen');
  assert(leido.vitals[1].peso === null && leido.vitals[0].temperatura === 37.2, 'los nulos y decimales de signos vitales se respetan');
  assert(leido.casos[0].creado === 1760000000000, 'el milisegundos del caso vuelve como número');
  assert(leido.casos[0].signosVitales.fc === 118 && leido.casos[0].signosVitales.spo2 === 93, 'los signos vitales del caso se conservan en JSON');
  assert(leido.clinica[0].tipo === 'cred-control' && leido.clinica[0].datos.peso === 5.2, 'registros clínicos se conservan en SQLite');
  assert(leido.lib.favs[1] === 'NIC-002' && leido.lib.downloads[0] === 'manual-esquema-2026', 'favoritos y descargas conservan el orden');
  assert(leido.lib.downloadedTs['manual-esquema-2026'] === 1760000000000, 'la marca de tiempo de descarga es número');
  assert(leido.events[0].tipo === 'Práctica clínica', 'los eventos traen su tipo');
  assert(leido.pacientes[0].apellidoMaterno === 'Ticona', 'los pacientes se leen por cuenta');

  /* Reenviar la misma lista no duplica filas. */
  await api('POST', '/api/datos', { practicas: CONTENIDO.practicas, lib: CONTENIDO.lib }, token);
  const trasReenvio = await uno('SELECT COUNT(*) AS n FROM practicas WHERE cuenta_id = ?', [cuentaId]);
  assert(trasReenvio.n === 2, 'reenviar la colección entera no duplica nada');

  /* Quitar una del listado la borra a ella y solo a ella. */
  await api('POST', '/api/datos', { practicas: [CONTENIDO.practicas[1]] }, token);
  const quedan = await todos('SELECT lugar FROM practicas WHERE cuenta_id = ? ORDER BY id', [cuentaId]);
  assert(quedan.length === 1 && quedan[0].lugar === 'CPS Santa Anita', 'lo que ya no está en el listado se elimina');

  /* La transacción de verdad revierte todo si una fila es inválida:
     estudio entra primero y tipo fuera del CHECK falla después. */
  const tipoInventado = {
    estudio: [{ id: 'est-9', ms: 1000, nota: 'nada', fecha: '' }],
    customLib: [{ id: 'cus-9', type: 'fantasma', code: '', title: '', tags: [], sections: [] }],
  };
  const falla = await lanzaAsync(() => sincronizar(cuentaId, tipoInventado));
  assert(falla !== null, 'una fila que viola el CHECK hace fallar la sincronización');
  const resto = await uno('SELECT COUNT(*) AS n FROM estudio_sesiones WHERE cliente_id = ?', ['est-9']);
  assert(resto.n === 0, 'y revierte también las filas válidas del mismo lote');

  const renombrar = await api('POST', '/api/cuenta/nombre', { nombre: 'Ana Prueba R.' }, token);
  assert(renombrar.datos.cuenta.nombre === 'Ana Prueba R.', 'se puede cambiar el nombre de la cuenta');

  const vaciado = await api('DELETE', '/api/datos', {}, token);
  assert(vaciado.statusCode === 200, 'borrar los datos responde OK');
  const despues = (await api('GET', '/api/datos', undefined, token)).datos;
  assert(despues.practicas.length === 0 && despues.lib.favs.length === 0, 'la cuenta queda sin contenido');
  assert((await api('GET', '/api/auth/med', undefined, token)).statusCode === 200, 'la cuenta sigue viva después de borrar el contenido');

  const login = await api('POST', '/api/auth/login', { email: 'Ana@NurseCore.pe', contrasena: 'secreta123' }, undefined);
  assert(login.statusCode === 200 && typeof login.token === 'string', 'el login acepta el correo en otro formato');
  assert((await api('POST', '/api/auth/login', { email: 'ana@nursecore.pe', contrasena: 'mala' })).statusCode === 401, 'la contraseña equivocada no abre sesión');

  const nueva = login.token;
  assert((await api('POST', '/api/auth/salir', {}, nueva)).statusCode === 200, 'salir responde OK');
  assert((await api('GET', '/api/auth/med', undefined, nueva)).statusCode === 401, 'el token cerrado deja de servir');
  assert(esRutaApi('/api/datos') && !esRutaApi('/js/store.js'), 'el router distingue API de estáticos');
}

bloque('Hora local de las sesiones');

{
  const vivo = await crearSesion(cuentaId);
  assert((await cuentaDesdeToken(vivo)) !== null, 'una sesión recién creada está vigente');

  const fila = await uno('SELECT expira_en FROM sesiones WHERE token = ?', [vivo]);
  assert(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(fila.expira_en), `la expiración se guarda como fecha local (${fila.expira_en})`);

  await ejecutar('UPDATE sesiones SET expira_en = ? WHERE token = ?', [formatearFecha(new Date(Date.now() - 3600000)), vivo]);
  assert((await cuentaDesdeToken(vivo)) === null, 'una sesión vencida ya no devuelve cuenta');

  /* La barrida del login solo toca las caducadas. */
  const n = await uno('SELECT COUNT(*) AS n FROM sesiones');
  assert(n.n >= 1, 'las sesiones se guardan en su tabla');
  await cerrar();
}

/* ========================================================= */

console.log(`\nResumen: ${pass} pasó / ${fail} falló`);
if (fail) {
  console.log('Fallaron:');
  fallos.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
console.log('Pruebas contra SQLite real aprobadas.');
