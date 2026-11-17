/* ============================================
   tests-servidor.mjs
   Pruebas de la capa de base de datos SIN MySQL.

   `motorFalso()` es un mini motor en memoria que
   entiende las sentencias que genera el servidor
   (INSERT ... ON DUPLICATE KEY UPDATE, DELETE ...
   NOT IN, SELECT ... ORDER BY). Sirve para comprobar
   el mapeo colección ↔ tabla y los endpoints; la
   sintaxis propia de MySQL se valida contra el
   servidor real con `npm run db:init`.

   Ejecutar con:  npm test
   ============================================ */

import { Writable } from 'node:stream';
import { setPool } from './server/db.mjs';
import { sincronizar, leerTodo, COLECCIONES } from './server/sincronizar.mjs';
import { crearHash, verificarHash, normalizarEmail, cookieSesion, leerCookie, formatearFecha } from './server/auth.mjs';
import { manejarApi, esRutaApi } from './server/api.mjs';
import { servirEstatico } from './server/estaticos.mjs';

let pass = 0;
let fail = 0;
const fallos = [];

/* Acepta un valor o una función: si la función lanza, la prueba
   falla en vez de abortar la suite a la mitad. */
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

/* ---------------- Mini motor SQL ---------------- */

const UNICAS = {
  practicas: ['cuenta_id', 'cliente_id'],
  estudio_sesiones: ['cuenta_id', 'cliente_id'],
  evaluaciones: ['cuenta_id', 'cliente_id'],
  eventos: ['cuenta_id', 'cliente_id'],
  flashcards: ['cuenta_id', 'cliente_id'],
  animos: ['cuenta_id', 'cliente_id'],
  casos: ['cuenta_id', 'cliente_id'],
  pacientes: ['cuenta_id', 'cliente_id'],
  signos_vitales: ['cuenta_id', 'cliente_id'],
  libro_entradas: ['cuenta_id', 'cliente_id'],
  perfiles: ['cuenta_id'],
  favoritos: ['cuenta_id', 'entrada_id'],
  recientes: ['cuenta_id', 'entrada_id'],
  descargas: ['cuenta_id', 'entrada_id'],
  registros_clinicos: ['cuenta_id', 'cliente_id'],
  cuentas: ['email'],
  sesiones: ['token'],
};

function motorFalso() {
  const tablas = new Map();
  const vistas = [];
  const estadisticas = { transacciones: 0, commit: 0, rollback: 0, releases: 0 };
  let seq = 0;

  const filasDe = (nombre) => {
    if (!tablas.has(nombre)) tablas.set(nombre, []);
    return tablas.get(nombre);
  };
  const clave = (nombre, fila) => (UNICAS[nombre] || ['id']).map((c) => String(fila[c])).join('|');
  const ahora = () => new Date();
  const antesDe = (v) => new Date(String(v).replace(' ', 'T') + 'Z') < ahora();
  const despuesDe = (v) => new Date(String(v).replace(' ', 'T') + 'Z') > ahora();

  function predicado(clausula, params) {
    const pruebas = [];
    let i = 0;
    for (const trozo of clausula.split(/\s+AND\s+/i)) {
      const t = trozo.trim();
      let m = /^[\w.]+\s*=\s*\?$/.exec(t);
      if (m) {
        const col = t.split('=')[0].trim().split('.').pop();
        const valor = params[i++];
        pruebas.push((r) => String(r[col]) === String(valor));
        continue;
      }
      m = /^(\w+)\s+NOT IN \(([^)]*)\)$/i.exec(t);
      if (m) {
        const col = m[1];
        const n = (m[2].match(/\?/g) || []).length;
        const valores = params.slice(i, i + n).map(String);
        i += n;
        pruebas.push((r) => !valores.includes(String(r[col])));
        continue;
      }
      /* El "ahora" del servidor cambia de escritura según el motor. */
      const AHORA = String.raw`(?:NOW\(\)|CURRENT_TIMESTAMP|datetime\('now',\s*'localtime'\))`;
      m = new RegExp(String.raw`^([\w.]+)\s*<\s*${AHORA}$`, 'i').exec(t);
      if (m) {
        const col = m[1].split('.').pop();
        pruebas.push((r) => antesDe(r[col]));
        continue;
      }
      m = new RegExp(String.raw`^([\w.]+)\s*>\s*${AHORA}$`, 'i').exec(t);
      if (m) {
        const col = m[1].split('.').pop();
        pruebas.push((r) => despuesDe(r[col]));
        continue;
      }
      throw new Error('WHERE no soportado por el motor de prueba: ' + t);
    }
    return (r) => pruebas.every((f) => f(r));
  }

  function ordenar(filas, orden) {
    if (!orden) return filas;
    const criterios = orden.split(',').map((c) => {
      const [col, dir] = c.trim().split(/\s+/);
      return { col: col.split('.').pop(), desc: String(dir || 'ASC').toUpperCase() === 'DESC' };
    });
    return [...filas].sort((a, b) => {
      for (const { col, desc } of criterios) {
        const x = a[col];
        const y = b[col];
        const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
        if (r) return desc ? -r : r;
      }
      return 0;
    });
  }

  function ejecutarSql(sql, params = []) {
    vistas.push({ sql, params });
    const s = sql.replace(/\s+/g, ' ').trim();

    if (/^SELECT 1$/i.test(s)) return [[{ '?': 1 }], []];

    /* La única consulta con JOIN del servidor: sesión viva → cuenta. */
    if (/^SELECT [\w.,\s]+FROM sesiones/i.test(s) && /JOIN cuentas/i.test(s)) {
      const token = params[0];
      const ses = filasDe('sesiones').find((x) => String(x.token) === String(token) && despuesDe(x.expira_en));
      if (!ses) return [[], []];
      const c = filasDe('cuentas').find((x) => String(x.id) === String(ses.cuenta_id));
      return [[c ? { id: c.id, nombre: c.nombre, email: c.email, rol: c.rol } : undefined], []];
    }

    let m = /^INSERT (?:IGNORE )?INTO (\w+) \(([^)]+)\) VALUES \(([^)]*)\)/i.exec(s);
    if (m) {
      const nombre = m[1];
      const cols = m[2].split(',').map((c) => c.trim());
      const marcas = m[3].split(',').map((c) => c.trim());
      if (cols.length !== marcas.length) {
        throw new Error(`INSERT a ${nombre}: ${cols.length} columnas vs ${marcas.length} valores`);
      }
      let usados = 0;
      const nueva = { id: ++seq };
      cols.forEach((col, idx) => {
        /* Acepta `?` y literales en el propio SQL, como los '' de registro */
        nueva[col] = marcas[idx] === '?' ? params[usados++] : marcas[idx].replace(/^'|'$/g, '');
      });
      if (usados !== params.length) {
        throw new Error(`INSERT a ${nombre}: sobran ${params.length - usados} parámetros`);
      }
      const filas = filasDe(nombre);
      const k = clave(nombre, nueva);
      const i = filas.findIndex((r) => clave(nombre, r) === k);
      if (i >= 0) {
        filas[i] = { ...filas[i], ...nueva, id: filas[i].id };
        return [{ affectedRows: 2, insertId: filas[i].id }];
      }
      filas.push(nueva);
      return [{ affectedRows: 1, insertId: nueva.id }];
    }

    m = /^UPDATE (\w+) SET ([\s\S]+?) WHERE (\w+) = \?$/i.exec(s);
    if (m) {
      const [, nombre, setClause, colWhere] = m;
      let usados = 0;
      const valores = {};
      for (const par of setClause.split(',')) {
        const [col, v] = par.trim().split(/\s*=\s*/);
        if (/^NULL$/i.test(v)) valores[col] = null;
        else if (v === '?') valores[col] = params[usados++];
        else valores[col] = v.replace(/^'|'$/g, '');
      }
      const fila = filasDe(nombre).find((r) => String(r[colWhere]) === String(params[usados]));
      if (fila) Object.assign(fila, valores);
      return [{ affectedRows: fila ? 1 : 0 }];
    }

    m = /^DELETE FROM (\w+)(?: WHERE ([\s\S]+))?$/i.exec(s);
    if (m) {
      const nombre = m[1];
      const filas = filasDe(nombre);
      const antes = filas.length;
      const queda = m[2] ? filas.filter((r) => !predicado(m[2], params)(r)) : filas.slice();
      tablas.set(nombre, queda);
      return [{ affectedRows: antes - queda.length }];
    }

    m = /^SELECT ([\s\S]+?) FROM (\w+)(?: WHERE ([\s\S]+?))?(?: ORDER BY ([\s\S]+?))?$/i.exec(s);
    if (m) {
      const [, proyeccion, nombre, where, orden] = m;
      let filas = filasDe(nombre);
      if (where) filas = filas.filter(predicado(where, params));
      filas = ordenar(filas, orden);
      if (/^COUNT\(\*\)/i.test(proyeccion.trim())) return [[{ total: filas.length }], []];
      if (proyeccion.trim() === '*') return [filas.map((r) => ({ ...r })), []];
      const cols = proyeccion.split(',').map((c) => c.trim().split(/\s+AS\s+/i)[0].split('.').pop());
      return [filas.map((r) => Object.fromEntries(cols.map((c) => [c.split('.').pop(), r[c]]))), []];
    }

    throw new Error('Sentencia no soportada por el motor de prueba: ' + s.slice(0, 90));
  }

  const consulta = (sql, params) => Promise.resolve(ejecutarSql(sql, params));

  return {
    vistas,
    tablas,
    estadisticas,
    query: consulta,
    execute: consulta,
    async getConnection() {
      let abiertas = 1;
      return {
        query: consulta,
        execute: consulta,
        beginTransaction: () => {
          estadisticas.transacciones += 1;
          return Promise.resolve();
        },
        commit: () => {
          estadisticas.commit += 1;
          return Promise.resolve();
        },
        rollback: () => {
          estadisticas.rollback += 1;
          return Promise.resolve();
        },
        release: () => {
          if (--abiertas < 0) throw new Error('conexión liberada dos veces');
          estadisticas.releases += 1;
        },
      };
    },
    end: () => Promise.resolve(),
  };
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

function reqFalso(metodo, url, cuerpo, cookie) {
  return {
    method: metodo,
    url,
    headers: { cookie: cookie ? `nc_sesion=${cookie}` : '' },
    [Symbol.asyncIterator]: async function* it() {
      if (cuerpo !== undefined) yield Buffer.from(JSON.stringify(cuerpo));
    },
  };
}

async function api(metodo, url, cuerpo, cookie) {
  const res = new ResFalso();
  await manejarApi(reqFalso(metodo, url, cuerpo, cookie), res, url);
  return res;
}

/* =========================================================
   1. Sincronización por colección (mapeo ↔ tabla)
   ========================================================= */
bloque('Sincronización de colecciones con el motor en memoria');

const pool = motorFalso();
setPool(pool);

{
  const practicas = [
    { id: 'pra-1', lugar: "O'Neill; DROP TABLE practicas--", area: 'Medicina', fecha: '2026-09-12', horas: 6, docente: 'LP', notas: null },
    { id: 'pra-2', lugar: 'CPS Santa Anita', area: 'Atención primaria', fecha: '2026-09-15', horas: 4.5 },
  ];
  const estudio = [{ id: 'est-1', ms: 1500000, nota: 'Dosis', fecha: '2026-09-20' }];
  const flashcards = [{ id: 'flo-1', pregunta: '¿?', respuesta: '!', tema: 'Farmaco', estudiada: true, repasos: 3 }];
  const animos = [{ fecha: '2026-09-21', emoji: '🙂', nota: 'Bien' }];
  const pacientes = [{ id: 'pac-1', hc: 'HC-1', cama: '101', nombres: 'Ana', apellidoPaterno: 'Rojas', apellidoMaterno: 'Paz' }];
  const vitals = [
    { id: 'sv-1', patientId: 'pac-1', fecha: '2026-09-21', hora: '10:00', temperatura: 36.5, paSistolica: 120, paDiastolica: 80, fc: 72, fr: 16, spo2: 98, peso: null, observaciones: '' },
  ];
  const customLib = [{ id: 'custom-1', type: 'manual', code: 'X-1', title: 'Procedido propio', tags: ['a'], sections: [{ h: 'p', c: 'x' }] }];
  const clinica = [{ id: 'clin-1', tipo: 'pae', titulo: 'PAE · HC-1', fecha: '2026-09-21', datos: { noc: { codigo: '0703' } }, creado: 1727000000000 }];
  const evalua = [{ id: 'eva-1', materia: 'Farmacología', nota: 14, fecha: '2026-10-05', detalle: 'Parcial 2' }];
  const events = [{ id: 'eve-1', titulo: 'Turno', fecha: '2026-10-02', hora: '08:00', tipo: 'Clase', lugar: 'Hospital' }];
  const casos = [{ id: 'cas-1', titulo: 'Shock séptico', area: 'UCI', paciente: 'Ana R.', situacion: 'Hipotensión', preguntas: '¿Prioridad?', respuesta: 'Bolo', signosVitales: { fc: 122, fr: 28, paSistolica: 82, paDiastolica: 50, spo2: 91, temperatura: 38.7 }, creado: 1727000000000 }];
  const perfil = { universidad: 'UNFV', semestre: '7.º', docente: 'LP', codigo: '201912345', foto: '' };
  const lib = { favs: ['NANDA-001', 'NOC-005'], recents: ['NIC-002'], downloads: ['NANDA-001'], downloadedTs: { 'NANDA-001': 1727000000000 } };

  const payload = { perfil, lib, practicas, estudio, evalua, events, flashcards, mood: animos, casos, pacientes, vitals, customLib, clinica };
  const r = await sincronizar(11, payload);

  assert(r.sincronizado.length === Object.keys(payload).length, 'sincronizar responde qué colecciones procesó');
  assert(pool.tablas.get('practicas').length === 2, 'las prácticas quedaron en su tabla');

  const leido = await leerTodo(11);
  assert(leido.practicas.length === 2, 'leerTodo devuelve las dos prácticas');
  assert(leido.practicas.some((p) => p.id === 'pra-2' && p.horas === 4.5), 'los decimales de horas sobreviven el viaje');
  assert(leido.practicas.find((p) => p.id === 'pra-1').lugar === practicas[0].lugar, 'un texto con comillas se guarda como dato, no como SQL');
  assert(!pool.vistas.some((v) => v.sql.includes("O'Neill")), 'ningún valor del usuario entra en el texto de la sentencia');
  assert(leido.practicas.every((p) => 'notas' in p), 'los campos ausentes vuelven como cadena vacía');

  assert(leido.estudio[0].ms === 1500000 && leido.estudio[0].nota === 'Dosis', 'la sesión de estudio vuelve igual');
  assert(leido.flashcards[0].estudiada === true && leido.flashcards[0].repasos === 3, 'la tarjeta conserva el booleano y el contador');
  assert(leido.mood.length === 1 && leido.mood[0].fecha === '2026-09-21', 'el ánimo se guarda con la fecha como clave');
  assert(leido.pacientes[0].apellidoPaterno === 'Rojas', 'el paciente recupera el camelCase');
  assert(leido.vitals[0].peso === null && leido.vitals[0].patientId === 'pac-1', 'un signo vital sin peso sigue sin peso');
  assert(leido.customLib[0].tags[0] === 'a' && leido.customLib[0].custom === true, 'el contenido propio conserva tags/sections como JSON');
  assert(leido.perfil.universidad === 'UNFV', 'el perfil académico se lee por cuenta');
  assert(
    JSON.stringify(leido.lib) === JSON.stringify(lib),
    'favoritos, recientes y descargas (con su marca de tiempo) vuelven iguales'
  );
  assert(leido.evalua[0].nota === 14 && leido.evalua[0].materia === 'Farmacología', 'la evaluación conserva su nota numérica');
  assert(leido.events[0].titulo === 'Turno' && leido.events[0].tipo === 'Clase', 'el evento de la agenda vuelve con su tipo');
  assert(leido.casos[0].creado === 1727000000000 && leido.casos[0].area === 'UCI', 'el caso clínico conserva creado_ms');
  assert(leido.casos[0].signosVitales.fc === 122 && leido.casos[0].signosVitales.paDiastolica === 50, 'el caso clínico conserva sus signos vitales estructurados');
  assert(leido.clinica[0].tipo === 'pae' && leido.clinica[0].datos.noc.codigo === '0703', 'los registros clínicos JSON se sincronizan y reconstruyen');

  /* Idempotencia: reenviar lo mismo no duplica ni pierde */
  await sincronizar(11, payload);
  const leido2 = await leerTodo(11);
  assert(leido2.practicas.length === 2 && leido2.customLib.length === 1, 'reenviar el mismo listado no duplica filas');

  /* Borrados: la fila que ya no viene desaparece */
  await sincronizar(11, { practicas: [practicas[1]] });
  const leido3 = await leerTodo(11);
  assert(leido3.practicas.length === 1 && leido3.practicas[0].id === 'pra-2', 'lo que falta en el payload se elimina');
  assert(leido3.estudio.length === 1 && leido3.vitals.length === 1, 'borrar una colección no toca las demás');

  await sincronizar(11, { practicas: [] });
  assert((await leerTodo(11)).practicas.length === 0, 'enviar la lista vacía limpia la tabla de la cuenta');

  assert(pool.tablas.get('cuentas') === undefined, 'la sincronización no toca las tablas de otras cuentas');
  assert(
    pool.estadisticas.transacciones === pool.estadisticas.commit && pool.estadisticas.rollback === 0,
    'cada sincronización corre en una transacción cerrada con commit'
  );
  assert(pool.estadisticas.releases === pool.estadisticas.transacciones, 'la conexión de la transacción se libera siempre');
}

/* Cada colección declarada en el servidor tiene su tabla y su clave única. */
{
  const faltan = Object.keys(COLECCIONES).filter((n) => !COLECCIONES[n].tabla || !COLECCIONES[n].columnas.includes('cliente_id'));
  assert(faltan.length === 0, 'todas las colecciones apuntan a una tabla con clave por cuenta');
  assert(COLECCIONES.pacientes.tabla === 'pacientes' && COLECCIONES.vitals.tabla === 'signos_vitales', 'pacientes y signos vitales tienen tabla propia');
}

/* =========================================================
   2. Contraseñas y cookies
   ========================================================= */
bloque('Contraseñas con scrypt y cookie de sesión');

{
  const hash = await crearHash('secreto123');
  assert(hash.startsWith('scrypt$16384$8$1$') && hash.split('$').length === 6, 'el hash guarda formato, parámetros y sal');
  assert(!hash.includes('secreto123'), 'la contraseña nunca aparece en el hash');
  assert((await verificarHash('secreto123', hash)) === true, 'la contraseña correcta verifica');
  assert((await verificarHash('Secreto123', hash)) === false, 'una contraseña distinta no verifica');
  assert((await verificarHash('secreto123', 'basura')) === false, 'un hash corrupto se rechaza sin lanzar');
  assert((await crearHash('secreto123')) !== hash, 'dos hashes de la misma contraseña difieren (sal aleatoria)');
  assert(normalizarEmail('  MarIa@Correo.PE ') === 'maria@correo.pe', 'el correo se normaliza para comparar');

  const cookie = cookieSesion('abc123');
  assert(cookie.startsWith('nc_sesion=abc123;') && cookie.includes('HttpOnly') && cookie.includes('SameSite=Lax'), 'la cookie es httpOnly y SameSite=Lax');
  assert(leerCookie(cookie) === 'abc123' && leerCookie('otra=1', 'nc_sesion') === null, 'la cookie se lee de vuelta');
  assert(cookieSesion(null, { borrar: true }).includes('Max-Age=0'), 'borrar la sesión usa Max-Age=0');
  assert(formatearFecha(new Date(2026, 9, 21, 8, 5, 3)) === '2026-10-21 08:05:03', 'la fecha de expiración va en formato MySQL');
}

/* =========================================================
   3. API: registro, sesión y datos
   ========================================================= */
bloque('Endpoints de la API');

{
  const correo = 'nueva@nursecore.pe';
  let res = await api('POST', '/api/auth/registro', { nombre: 'Nueva Usuario', email: correo, contrasena: '1234', rol: 'estudiante' });
  assert(res.statusCode === 201 && res.datos.cuenta.email === correo, 'registro crea la cuenta y devuelve la sesión');
  const token = res.token;
  assert(!!token && token.length === 43, 'el token de sesión es base64url de 32 bytes');

  const cuenta = pool.tablas.get('cuentas').find((c) => c.email === correo);
  assert(cuenta && cuenta.password_hash.startsWith('scrypt$'), 'en la tabla queda el hash, no la contraseña');
  assert(!JSON.stringify(cuenta).includes('"1234"'), 'la contraseña en claro no se almacena en ningún campo');

  res = await api('POST', '/api/auth/registro', { nombre: 'Otra', email: correo, contrasena: '1234' });
  assert(res.statusCode === 409, 'un correo repetido no se registra dos veces');

  res = await api('POST', '/api/auth/registro', { nombre: 'X', email: 'correo-malo', contrasena: '12' });
  assert(res.statusCode === 400, 'el registro valida nombre, correo y contraseña');

  res = await api('GET', '/api/auth/med', undefined, token);
  assert(res.statusCode === 200 && res.datos.cuenta.rol === 'estudiante', '/auth/med devuelve la cuenta desde la cookie');

  res = await api('GET', '/api/datos');
  assert(res.statusCode === 401, 'los datos piden sesión');

  res = await api('POST', '/api/datos', { practicas: [{ id: 'pra-a', lugar: 'Hospital', horas: 8, fecha: '2026-10-01' }], lib: { favs: ['NIC-1'] } }, token);
  assert(res.statusCode === 200 && res.datos.sincronizado.join() === 'practicas,lib', 'POST /api/datos acepta varias colecciones a la vez');

  res = await api('GET', '/api/datos', undefined, token);
  assert(res.statusCode === 200 && res.datos.practicas[0].lugar === 'Hospital', 'GET /api/datos devuelve lo sincronizado');
  assert(() => res.datos.lib.favs.join() === 'NIC-1', 'los favoritos viajan en la respuesta');
  assert(() => res.datos.perfil !== undefined && res.datos.pacientes.length === 0, 'la lectura trae todas las colecciones de la cuenta');

  res = await api('POST', '/api/auth/login', { email: correo.toUpperCase(), contrasena: '1234' });
  assert(res.statusCode === 200 && !!res.token && res.token !== token, 'el login funciona con el correo en otro formato');

  res = await api('POST', '/api/auth/login', { email: correo, contrasena: 'no-es' });
  assert(res.statusCode === 401, 'la contraseña equivocada no abre sesión');

  res = await api('POST', '/api/auth/login', { email: 'no@existe.pe', contrasena: '1234' });
  assert(res.statusCode === 401, 'un correo inexistente tampoco abre sesión');

  res = await api('DELETE', '/api/datos', undefined, token);
  assert(res.statusCode === 200 && res.datos.ok === true, 'DELETE /api/datos vacía la cuenta');
  res = await api('GET', '/api/datos', undefined, token);
  assert(() => res.datos.practicas.length === 0 && res.datos.lib.favs.length === 0, 'tras borrar, la cuenta vuelve sin datos');

  res = await api('POST', '/api/auth/salir', {}, token);
  assert(res.statusCode === 200 && res.headers['Set-Cookie'].includes('Max-Age=0'), 'salir limpia la cookie');
  res = await api('GET', '/api/datos', undefined, token);
  assert(res.statusCode === 401, 'el token cerrado deja de servir');

  res = await api('GET', '/api/no-existe');
  assert(res.statusCode === 404, 'ruta desconocida responde 404');
  res = await api('GET', '/api/auth/login');
  assert(res.statusCode === 405, 'método equivocado responde 405');
  assert(esRutaApi('/api/datos') && !esRutaApi('/js/store.js'), 'el router distingue API de estáticos');
}

/* =========================================================
   4. Archivos estáticos
   ========================================================= */
bloque('Archivos estáticos servidos por Node');

{
  async function servir(pathname) {
    const res = new ResFalso();
    await servirEstatico({ method: 'GET', headers: {} }, res, pathname);
    return res;
  }
  let res = await servir('/');
  assert(res.statusCode === 200 && res.headers['Content-Type'].startsWith('text/html'), '/ sirve el index.html autocontenido');

  res = await servir('/js/store.js');
  assert(res.statusCode === 200 && res.headers['Content-Type'] === 'text/javascript; charset=utf-8', 'los módulos JS se sirven con su MIME');

  res = await servir('/css/app.css');
  assert(res.statusCode === 200, 'las hojas de estilo se sirven');

  res = await servir('/server/config.mjs');
  assert(res.statusCode === 404, 'el código del servidor no es descargable');

  res = await servir('/.env');
  assert(res.statusCode === 404, '.env queda fuera del alcance');

  res = await servir('/js/../.env');
  assert(res.statusCode === 404, 'las rutas con .. no se escapan de la carpeta pública');

  res = await servir('/assets/no-existe.png');
  assert(res.statusCode === 404, 'un archivo inexistente responde 404');
}

/* =========================================================
   Resultado
   ========================================================= */
console.log(`\n\nResumen: ${pass} pasó / ${fail} falló`);
if (fail > 0) {
  console.log('Fallos:');
  fallos.forEach((f) => console.log(`  - ${f}`));
  process.exit(1);
}
console.log('Pruebas del servidor aprobadas.');
