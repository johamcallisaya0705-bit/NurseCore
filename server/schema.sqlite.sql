-- ============================================
-- NurseCore · esquema SQLite (node:sqlite, sin dependencias)
-- Espejo de server/schema.mysql.sql: las mismas 17 tablas, las
-- mismas claves únicas y las mismas relaciones.
-- Ejecutar con:  npm run db:init
--
-- Qué cambia respecto de MySQL:
--   * INTEGER PRIMARY KEY AUTOINCREMENT en vez de INT UNSIGNED AUTO_INCREMENT.
--   * ENUM y JSON se escriben como TEXT (con CHECK donde el valor importa).
--   * Las fechas van en hora local, que es la que escribe Node; en SQLite
--     CURRENT_TIMESTAMP está en UTC, por eso se usa datetime('now','localtime').
--   * Los KEY de MySQL son CREATE INDEX aparte, y su nombre es único en toda la base.
--   * PRAGMA foreign_keys = ON: las FK no se aplican si no se piden.
-- ============================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cuentas (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre        TEXT NOT NULL,
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  rol           TEXT NOT NULL DEFAULT 'estudiante' CHECK (rol IN ('estudiante', 'profesional')),
  creado_en     TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS sesiones (
  token      TEXT PRIMARY KEY,
  cuenta_id  INTEGER NOT NULL,
  creado_en  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  expira_en  TEXT NOT NULL,
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sesiones_cuenta ON sesiones (cuenta_id);
CREATE INDEX IF NOT EXISTS idx_sesiones_expira ON sesiones (expira_en);

CREATE TABLE IF NOT EXISTS perfiles (
  cuenta_id        INTEGER PRIMARY KEY,
  universidad      TEXT NOT NULL DEFAULT '',
  semestre         TEXT NOT NULL DEFAULT '',
  docente          TEXT NOT NULL DEFAULT '',
  codigo           TEXT NOT NULL DEFAULT '',
  foto             TEXT NULL,
  actualizado_en   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

/* actualizado_en lo escribe siempre el servidor (sincronizar.mjs), así que
   aquí basta con el valor de la alta: no hay ON UPDATE en SQLite. */

CREATE TABLE IF NOT EXISTS practicas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  lugar       TEXT NOT NULL DEFAULT '',
  area        TEXT NOT NULL DEFAULT '',
  fecha       TEXT NULL,
  horas       REAL NOT NULL DEFAULT 0,
  docente     TEXT NOT NULL DEFAULT '',
  notas       TEXT NULL,
  creado_en   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_practicas_fecha ON practicas (cuenta_id, fecha);

CREATE TABLE IF NOT EXISTS estudio_sesiones (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  ms          INTEGER NOT NULL DEFAULT 0,
  nota        TEXT NOT NULL DEFAULT '',
  fecha       TEXT NULL,
  creado_en   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_estudio_fecha ON estudio_sesiones (cuenta_id, fecha);

CREATE TABLE IF NOT EXISTS evaluaciones (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  materia     TEXT NOT NULL DEFAULT '',
  nota        REAL NULL,
  fecha       TEXT NULL,
  detalle     TEXT NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS eventos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  titulo      TEXT NOT NULL,
  fecha       TEXT NULL,
  hora        TEXT NULL,
  tipo        TEXT NOT NULL DEFAULT 'Clase',
  lugar       TEXT NOT NULL DEFAULT '',
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON eventos (cuenta_id, fecha);

CREATE TABLE IF NOT EXISTS flashcards (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  pregunta    TEXT NOT NULL,
  respuesta   TEXT NOT NULL,
  tema        TEXT NOT NULL DEFAULT '',
  estudiada   INTEGER NOT NULL DEFAULT 0,
  repasos     INTEGER NOT NULL DEFAULT 0,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS animos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  fecha       TEXT NULL,
  emoji       TEXT NOT NULL DEFAULT '',
  nota        TEXT NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_animos_fecha ON animos (cuenta_id, fecha);

CREATE TABLE IF NOT EXISTS casos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  titulo      TEXT NOT NULL DEFAULT '',
  area        TEXT NOT NULL DEFAULT 'General',
  paciente    TEXT NOT NULL DEFAULT '',
  situacion   TEXT NULL,
  preguntas   TEXT NULL,
  respuesta   TEXT NULL,
  signos_json TEXT NULL,
  creado_ms   INTEGER NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pacientes (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id         INTEGER NOT NULL,
  cliente_id        TEXT NOT NULL,
  hc                TEXT NOT NULL DEFAULT '',
  cama              TEXT NOT NULL DEFAULT '',
  nombres           TEXT NOT NULL DEFAULT '',
  apellido_paterno  TEXT NOT NULL DEFAULT '',
  apellido_materno  TEXT NOT NULL DEFAULT '',
  datos_json        TEXT NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_pacientes_hc ON pacientes (cuenta_id, hc);

CREATE TABLE IF NOT EXISTS signos_vitales (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id         INTEGER NOT NULL,
  cliente_id        TEXT NOT NULL,
  paciente_cliente  TEXT NOT NULL,
  fecha             TEXT NULL,
  hora              TEXT NULL,
  temperatura       REAL NULL,
  pa_sistolica      INTEGER NULL,
  pa_diastolica     INTEGER NULL,
  fc                INTEGER NULL,
  fr                INTEGER NULL,
  spo2              INTEGER NULL,
  peso              REAL NULL,
  observaciones     TEXT NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vitales_paciente ON signos_vitales (cuenta_id, paciente_cliente, fecha);

-- Estado de la biblioteca: tres tablas en vez del objeto JSON que vivía
-- en el navegador, para poder consultar "¿qué descargó esta cuenta?".
CREATE TABLE IF NOT EXISTS favoritos (
  cuenta_id   INTEGER NOT NULL,
  entrada_id  TEXT NOT NULL,
  pos         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (cuenta_id, entrada_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS recientes (
  cuenta_id   INTEGER NOT NULL,
  entrada_id  TEXT NOT NULL,
  pos         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (cuenta_id, entrada_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS descargas (
  cuenta_id     INTEGER NOT NULL,
  entrada_id    TEXT NOT NULL,
  pos           INTEGER NOT NULL DEFAULT 0,
  descargado_ms INTEGER NULL,
  PRIMARY KEY (cuenta_id, entrada_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_descargas_fecha ON descargas (cuenta_id, descargado_ms);

CREATE TABLE IF NOT EXISTS libro_entradas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  tipo        TEXT NOT NULL CHECK (tipo IN ('nanda', 'nic', 'noc', 'vademecum', 'manual')),
  code        TEXT NOT NULL DEFAULT '',
  title       TEXT NOT NULL DEFAULT '',
  tags        TEXT NULL,
  sections    TEXT NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_entradas_tipo ON libro_entradas (cuenta_id, tipo);

-- Registros creados por las herramientas profesionales (SOAPIE, PAE, CRED, etc.).
-- El contenido variable se guarda como JSON para mantener el modelo extensible.
CREATE TABLE IF NOT EXISTS registros_clinicos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  cuenta_id   INTEGER NOT NULL,
  cliente_id  TEXT NOT NULL,
  tipo        TEXT NOT NULL DEFAULT '',
  titulo      TEXT NOT NULL DEFAULT '',
  fecha       TEXT NULL,
  datos_json  TEXT NULL,
  creado_ms   INTEGER NULL,
  UNIQUE (cuenta_id, cliente_id),
  FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_registros_tipo_fecha ON registros_clinicos (cuenta_id, tipo, fecha);

-- Control de versiones del esquema. Una sola fila (id = 1): npm run db:init
-- la compara con VERSION_ESQUEMA (server/esquema.mjs) antes de tocar nada.
CREATE TABLE IF NOT EXISTS esquema (
  id             INTEGER PRIMARY KEY,
  version        INTEGER NOT NULL,
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);
