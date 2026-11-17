/* ============================================
   server/sincronizar.mjs
   Mapa colección del navegador ↔ tabla SQL.

   El front sigue escribiendo en su cache (IndexedDB)
   y manda la colección completa; aquí se resuelve en
   operaciones por fila:
     - alta o actualización: el upsert del dialecto
       (ON DUPLICATE KEY UPDATE en MySQL,
        ON CONFLICT DO UPDATE en SQLite)
     - DELETE ... WHERE cliente_id NOT IN  (borrados)
   Todo dentro de una transacción, así la tabla nunca
   queda a medio sincronizar.
   ============================================ */

import { enTransaccion, todos, uno, dialecto } from './db.mjs';
import { formatearFecha } from './auth.mjs';

const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const texto = (v) => (v === null || v === undefined ? '' : String(v));
const nuloTexto = (v) => (v === null || v === undefined || v === '' ? null : String(v));
const bool = (v) => (v ? 1 : 0);
const json = (v) => (v === null || v === undefined ? null : JSON.stringify(v));
const leerJson = (v, porDefecto) => {
  if (v === null || v === undefined) return porDefecto;
  if (typeof v === 'object') return v;
  try {
    return JSON.parse(v);
  } catch {
    return porDefecto;
  }
};

/* Cada definición declara: tabla, columnas (en el mismo orden que
   `fila`), orden de lectura y `leer` para reconstruir el objeto del front. */
export const COLECCIONES = {
  practicas: {
    tabla: 'practicas',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'lugar', 'area', 'fecha', 'horas', 'docente', 'notas'],
    fila: (c, i) => [c, texto(i.id), texto(i.lugar), texto(i.area), nuloTexto(i.fecha), num(i.horas) ?? 0, texto(i.docente), nuloTexto(i.notas)],
    leer: (f) => ({
      id: f.cliente_id,
      lugar: f.lugar,
      area: f.area,
      fecha: f.fecha || '',
      horas: Number(f.horas) || 0,
      docente: f.docente || '',
      notas: f.notas || '',
    }),
  },
  estudio: {
    tabla: 'estudio_sesiones',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'ms', 'nota', 'fecha'],
    fila: (c, i) => [c, texto(i.id), num(i.ms) ?? 0, texto(i.nota), nuloTexto(i.fecha)],
    leer: (f) => ({ id: f.cliente_id, ms: Number(f.ms) || 0, nota: f.nota || '', fecha: f.fecha || '' }),
  },
  evalua: {
    tabla: 'evaluaciones',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'materia', 'nota', 'fecha', 'detalle'],
    fila: (c, i) => [c, texto(i.id), texto(i.materia), num(i.nota), nuloTexto(i.fecha), nuloTexto(i.detalle)],
    leer: (f) => ({
      id: f.cliente_id,
      materia: f.materia || '',
      nota: f.nota === null ? '' : Number(f.nota),
      fecha: f.fecha || '',
      detalle: f.detalle || '',
    }),
  },
  events: {
    tabla: 'eventos',
    orden: 'fecha ASC, id ASC',
    columnas: ['cuenta_id', 'cliente_id', 'titulo', 'fecha', 'hora', 'tipo', 'lugar'],
    fila: (c, i) => [c, texto(i.id), texto(i.titulo), nuloTexto(i.fecha), nuloTexto(i.hora), texto(i.tipo) || 'Clase', texto(i.lugar)],
    leer: (f) => ({
      id: f.cliente_id,
      titulo: f.titulo,
      fecha: f.fecha || '',
      hora: f.hora || '',
      tipo: f.tipo || 'Clase',
      lugar: f.lugar || '',
    }),
  },
  flashcards: {
    tabla: 'flashcards',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'pregunta', 'respuesta', 'tema', 'estudiada', 'repasos'],
    fila: (c, i) => [c, texto(i.id), texto(i.pregunta), texto(i.respuesta), texto(i.tema), bool(i.estudiada), num(i.repasos) ?? 0],
    leer: (f) => ({
      id: f.cliente_id,
      pregunta: f.pregunta || '',
      respuesta: f.respuesta || '',
      tema: f.tema || '',
      estudiada: Boolean(f.estudiada),
      repasos: Number(f.repasos) || 0,
    }),
  },
  /* El registro de ánimo no trae id: la fecha hace de clave (un día, un estado). */
  mood: {
    tabla: 'animos',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'fecha', 'emoji', 'nota'],
    fila: (c, i) => [c, texto(i.fecha), nuloTexto(i.fecha), texto(i.emoji), nuloTexto(i.nota)],
    leer: (f) => ({ fecha: f.fecha || '', emoji: f.emoji || '', nota: f.nota || '' }),
  },
  casos: {
    tabla: 'casos',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'titulo', 'area', 'paciente', 'situacion', 'preguntas', 'respuesta', 'signos_json', 'creado_ms'],
    fila: (c, i) => [
      c,
      texto(i.id),
      texto(i.titulo),
      texto(i.area) || 'General',
      texto(i.paciente),
      nuloTexto(i.situacion),
      nuloTexto(i.preguntas),
      nuloTexto(i.respuesta),
      json(i.signosVitales ?? null),
      num(i.creado),
    ],
    leer: (f) => ({
      id: f.cliente_id,
      titulo: f.titulo || '',
      area: f.area || 'General',
      paciente: f.paciente || '',
      situacion: f.situacion || '',
      preguntas: f.preguntas || '',
      respuesta: f.respuesta || '',
      signosVitales: leerJson(f.signos_json, null),
      creado: f.creado_ms === null ? undefined : Number(f.creado_ms),
    }),
  },
  pacientes: {
    tabla: 'pacientes',
    orden: 'id ASC',
    columnas: ['cuenta_id', 'cliente_id', 'hc', 'cama', 'nombres', 'apellido_paterno', 'apellido_materno', 'datos_json'],
    fila: (c, i) => {
      const basicos = new Set(['id', 'hc', 'cama', 'nombres', 'apellidoPaterno', 'apellidoMaterno']);
      const extras = {};
      for (const [k, v] of Object.entries(i || {})) {
        if (!basicos.has(k)) extras[k] = v;
      }
      return [c, texto(i.id), texto(i.hc), texto(i.cama), texto(i.nombres), texto(i.apellidoPaterno), texto(i.apellidoMaterno), json(Object.keys(extras).length ? extras : null)];
    },
    leer: (f) => ({
      id: f.cliente_id,
      hc: f.hc || '',
      cama: f.cama || '',
      nombres: f.nombres || '',
      apellidoPaterno: f.apellido_paterno || '',
      apellidoMaterno: f.apellido_materno || '',
      ...leerJson(f.datos_json, {}),
    }),
  },
  vitals: {
    tabla: 'signos_vitales',
    orden: 'id ASC',
    columnas: [
      'cuenta_id',
      'cliente_id',
      'paciente_cliente',
      'fecha',
      'hora',
      'temperatura',
      'pa_sistolica',
      'pa_diastolica',
      'fc',
      'fr',
      'spo2',
      'peso',
      'observaciones',
    ],
    fila: (c, i) => [
      c,
      texto(i.id),
      texto(i.patientId),
      nuloTexto(i.fecha),
      nuloTexto(i.hora),
      num(i.temperatura),
      num(i.paSistolica),
      num(i.paDiastolica),
      num(i.fc),
      num(i.fr),
      num(i.spo2),
      num(i.peso),
      nuloTexto(i.observaciones),
    ],
    leer: (f) => ({
      id: f.cliente_id,
      patientId: f.paciente_cliente,
      fecha: f.fecha || '',
      hora: f.hora || '',
      temperatura: f.temperatura === null ? null : Number(f.temperatura),
      paSistolica: f.pa_sistolica === null ? null : Number(f.pa_sistolica),
      paDiastolica: f.pa_diastolica === null ? null : Number(f.pa_diastolica),
      fc: f.fc === null ? null : Number(f.fc),
      fr: f.fr === null ? null : Number(f.fr),
      spo2: f.spo2 === null ? null : Number(f.spo2),
      peso: f.peso === null ? null : Number(f.peso),
      observaciones: f.observaciones || '',
    }),
  },
  customLib: {
    tabla: 'libro_entradas',
    orden: 'id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'tipo', 'code', 'title', 'tags', 'sections'],
    fila: (c, i) => [c, texto(i.id), texto(i.type) || 'manual', texto(i.code), texto(i.title), json(i.tags ?? []), json(i.sections ?? [])],
    leer: (f) => ({
      id: f.cliente_id,
      type: f.tipo,
      code: f.code || '',
      title: f.title || '',
      tags: leerJson(f.tags, []),
      sections: leerJson(f.sections, []),
      custom: true,
    }),
  },
  clinica: {
    tabla: 'registros_clinicos',
    orden: 'creado_ms DESC, id DESC',
    columnas: ['cuenta_id', 'cliente_id', 'tipo', 'titulo', 'fecha', 'datos_json', 'creado_ms'],
    fila: (c, i) => [c, texto(i.id), texto(i.tipo), texto(i.titulo), nuloTexto(i.fecha), json(i.datos ?? {}), num(i.creado)],
    leer: (f) => ({
      id: f.cliente_id,
      tipo: f.tipo || '',
      titulo: f.titulo || '',
      fecha: f.fecha || '',
      datos: leerJson(f.datos_json, {}),
      creado: f.creado_ms === null ? undefined : Number(f.creado_ms),
    }),
  },
};

export const CLAVES_SISTEMA = ['perfil', 'lib'];

/* ---------------- Escritura ---------------- */

/* Cada colección se identifica por (cuenta_id, cliente_id); el ánimo usa la
   fecha como cliente_id, pero la pareja sigue siendo la clave única. */
function upsertSql(def) {
  return dialecto().upsert({
    tabla: def.tabla,
    columnas: def.columnas,
    conflicto: def.conflicto || ['cuenta_id', 'cliente_id'],
  });
}

async function sincronizarColeccion(conn, nombre, cuentaId, items) {
  const def = COLECCIONES[nombre];
  if (!def || !Array.isArray(items)) return;

  const sql = upsertSql(def);
  const ids = [];
  for (const item of items) {
    const valores = def.fila(cuentaId, item);
    await conn.query(sql, valores);
    ids.push(String(valores[1] ?? ''));
  }

  if (ids.length) {
    const marca = ids.map(() => '?').join(', ');
    await conn.query(
      `DELETE FROM ${def.tabla} WHERE cuenta_id = ? AND cliente_id NOT IN (${marca})`,
      [cuentaId, ...ids]
    );
  } else {
    await conn.query(`DELETE FROM ${def.tabla} WHERE cuenta_id = ?`, [cuentaId]);
  }
}

async function sincronizarLista(conn, tabla, cuentaId, ids) {
  const alta = dialecto().upsert({
    tabla,
    columnas: ['cuenta_id', 'entrada_id', 'pos'],
    conflicto: ['cuenta_id', 'entrada_id'],
    actualizar: ['pos'],
  });
  const lista = Array.isArray(ids) ? ids : [];
  for (let i = 0; i < lista.length; i++) {
    await conn.query(alta, [cuentaId, String(lista[i]), i]);
  }
  if (lista.length) {
    const marca = lista.map(() => '?').join(', ');
    await conn.query(
      `DELETE FROM ${tabla} WHERE cuenta_id = ? AND entrada_id NOT IN (${marca})`,
      [cuentaId, ...lista.map(String)]
    );
  } else {
    await conn.query(`DELETE FROM ${tabla} WHERE cuenta_id = ?`, [cuentaId]);
  }
}

async function sincronizarDescargas(conn, cuentaId, ids, marcas) {
  const alta = dialecto().upsert({
    tabla: 'descargas',
    columnas: ['cuenta_id', 'entrada_id', 'pos', 'descargado_ms'],
    conflicto: ['cuenta_id', 'entrada_id'],
    actualizar: ['pos', 'descargado_ms'],
  });
  const lista = Array.isArray(ids) ? ids : [];
  const ts = marcas && typeof marcas === 'object' ? marcas : {};
  for (let i = 0; i < lista.length; i++) {
    await conn.query(alta, [cuentaId, String(lista[i]), i, num(ts[lista[i]])]);
  }
  if (lista.length) {
    const marca = lista.map(() => '?').join(', ');
    await conn.query(
      `DELETE FROM descargas WHERE cuenta_id = ? AND entrada_id NOT IN (${marca})`,
      [cuentaId, ...lista.map(String)]
    );
  } else {
    await conn.query('DELETE FROM descargas WHERE cuenta_id = ?', [cuentaId]);
  }
}

async function sincronizarPerfil(conn, cuentaId, perfil) {
  const p = perfil && typeof perfil === 'object' ? perfil : {};
  /* actualizado_en se escribe desde Node: SQLite no tiene ON UPDATE y así
     los dos motores guardan la misma hora local. */
  await conn.query(
    dialecto().upsert({
      tabla: 'perfiles',
      columnas: ['cuenta_id', 'universidad', 'semestre', 'docente', 'codigo', 'foto', 'actualizado_en'],
      conflicto: ['cuenta_id'],
    }),
    [
      cuentaId,
      texto(p.universidad).slice(0, 160),
      texto(p.semestre).slice(0, 60),
      texto(p.docente).slice(0, 160),
      texto(p.codigo).slice(0, 60),
      p.foto ? String(p.foto) : null,
      formatearFecha(new Date()),
    ]
  );
}

/* `payload` puede traer una o varias colecciones; solo se toca lo que viene. */
export async function sincronizar(cuentaId, payload = {}) {
  const nombres = Object.keys(payload).filter((k) => COLECCIONES[k] || CLAVES_SISTEMA.includes(k));
  if (!nombres.length) return { sincronizado: [] };

  await enTransaccion(async (conn) => {
    for (const nombre of nombres) {
      if (COLECCIONES[nombre]) await sincronizarColeccion(conn, nombre, cuentaId, payload[nombre]);
      else if (nombre === 'perfil') await sincronizarPerfil(conn, cuentaId, payload[nombre]);
      else if (nombre === 'lib') {
        const lib = payload.lib || {};
        await sincronizarLista(conn, 'favoritos', cuentaId, lib.favs);
        await sincronizarLista(conn, 'recientes', cuentaId, lib.recents);
        await sincronizarDescargas(conn, cuentaId, lib.downloads, lib.downloadedTs);
      }
    }
  });

  return { sincronizado: nombres };
}

/* ---------------- Lectura ---------------- */

async function leerColeccion(cuentaId, def) {
  const rows = await todos(
    `SELECT * FROM ${def.tabla} WHERE cuenta_id = ? ORDER BY ${def.orden}`,
    [cuentaId]
  );
  return rows.map(def.leer);
}

export async function leerTodo(cuentaId) {
  const salida = { perfil: null, lib: { favs: [], recents: [], downloads: [], downloadedTs: {} } };

  for (const [nombre, def] of Object.entries(COLECCIONES)) {
    salida[nombre] = await leerColeccion(cuentaId, def);
  }

  const perfil = await uno('SELECT * FROM perfiles WHERE cuenta_id = ?', [cuentaId]);
  if (perfil) {
    salida.perfil = {
      universidad: perfil.universidad || '',
      semestre: perfil.semestre || '',
      docente: perfil.docente || '',
      codigo: perfil.codigo || '',
      foto: perfil.foto || '',
    };
  }

  const favs = await todos('SELECT entrada_id FROM favoritos WHERE cuenta_id = ? ORDER BY pos ASC', [cuentaId]);
  const recents = await todos('SELECT entrada_id FROM recientes WHERE cuenta_id = ? ORDER BY pos ASC', [cuentaId]);
  const dl = await todos('SELECT entrada_id, descargado_ms FROM descargas WHERE cuenta_id = ? ORDER BY pos ASC', [
    cuentaId,
  ]);

  salida.lib.favs = favs.map((f) => f.entrada_id);
  salida.lib.recents = recents.map((f) => f.entrada_id);
  salida.lib.downloads = dl.map((f) => f.entrada_id);
  dl.forEach((f) => {
    if (f.descargado_ms !== null) salida.lib.downloadedTs[f.entrada_id] = Number(f.descargado_ms);
  });

  return salida;
}
