/* ============================================
   server/dialectos.mjs
   Las tres formas distintas que tienen MySQL y SQLite
   de escribir la misma operación: el "ahora" del
   servidor, el alta-o-actualiza y el alta-se-si-no-existe.
   El resto del servidor arma su SQL con estas funciones,
   así una sola lógica sirve a los dos motores.
   ============================================ */

const IDENTIFICADOR = /^[A-Za-z_][A-Za-z0-9_]*$/;

/* Los nombres de tabla y columna vienen del código, nunca del usuario,
   pero se validan igual: el SQL se concatena y no hay escapado posible. */
function nombreValido(valor, que) {
  if (!IDENTIFICADOR.test(valor)) throw new Error(`${que} no válido: ${valor}`);
  return valor;
}

function base({ tabla, columnas, conflicto, actualizar }) {
  const cols = columnas.map((c) => nombreValido(c, 'columna'));
  const unicas = (conflicto || []).map((c) => nombreValido(c, 'columna'));
  const cambiar = (actualizar === undefined ? cols.filter((c) => !unicas.includes(c)) : actualizar.map((c) => nombreValido(c, 'columna')));
  if (unicas.length === 0 && cambiar.length > 0) throw new Error('el upsert necesita las columnas únicas');
  return {
    inicio: (palabra) => `${palabra} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    unicas,
    cambiar,
  };
}

export const mysql = {
  nombre: 'mysql',
  /* CURRENT_TIMESTAMP usa la hora local del servidor, la misma que
     formatearFecha() escribe desde Node. */
  ahora: () => 'CURRENT_TIMESTAMP',
  upsert({ tabla, columnas, conflicto, actualizar }) {
    const t = nombreValido(tabla, 'tabla');
    const b = base({ tabla, columnas, conflicto, actualizar });
    if (!b.cambiar.length) return b.inicio(`INSERT INTO ${t}`);
    const set = b.cambiar.map((c) => `${c} = nuevo.${c}`).join(', ');
    /* Alias de la fila nueva: forma actual desde MySQL 8.0.19. */
    return `${b.inicio(`INSERT INTO ${t}`)} AS nuevo ON DUPLICATE KEY UPDATE ${set}`;
  },
  insertIgnorada({ tabla, columnas }) {
    const b = base({ tabla, columnas, conflicto: [], actualizar: [] });
    return b.inicio(`INSERT IGNORE INTO ${nombreValido(tabla, 'tabla')}`);
  },
};

export const sqlite = {
  nombre: 'sqlite',
  /* CURRENT_TIMESTAMP en SQLite está en UTC; las fechas se guardan en la
     hora local que escribe Node, así que hay que pedirla expresamente. */
  ahora: () => `datetime('now','localtime')`,
  upsert({ tabla, columnas, conflicto, actualizar }) {
    const t = nombreValido(tabla, 'tabla');
    const b = base({ tabla, columnas, conflicto, actualizar });
    if (!b.cambiar.length) return b.inicio(`INSERT INTO ${t}`);
    const set = b.cambiar.map((c) => `${c} = excluded.${c}`).join(', ');
    return `${b.inicio(`INSERT INTO ${t}`)} ON CONFLICT (${b.unicas.join(', ')}) DO UPDATE SET ${set}`;
  },
  insertIgnorada({ tabla, columnas }) {
    const b = base({ tabla, columnas, conflicto: [], actualizar: [] });
    return b.inicio(`INSERT OR IGNORE INTO ${nombreValido(tabla, 'tabla')}`);
  },
};

export const MOTORES = { mysql, sqlite };
