-- ============================================
-- NurseCore · esquema MySQL (8.0+)
-- Espejo de server/schema.sqlite.sql: las mismas 17 tablas.
-- Crea la base y ejecuta este archivo con:  npm run db:init
-- Cada colección sincronizada lleva (cuenta_id, cliente_id) único,
-- donde cliente_id es el id que genera el navegador; así el upsert
-- del front es idempotente y no depende de traducir claves ajenas.
-- ============================================

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS cuentas (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol           ENUM('estudiante', 'profesional') NOT NULL DEFAULT 'estudiante',
  creado_en     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cuentas_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sesiones (
  token      CHAR(43) PRIMARY KEY,
  cuenta_id  INT UNSIGNED NOT NULL,
  creado_en  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expira_en  DATETIME NOT NULL,
  KEY idx_sesiones_cuenta (cuenta_id),
  KEY idx_sesiones_expira (expira_en),
  CONSTRAINT fk_sesiones_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS perfiles (
  cuenta_id   INT UNSIGNED PRIMARY KEY,
  universidad VARCHAR(160) NOT NULL DEFAULT '',
  semestre    VARCHAR(60) NOT NULL DEFAULT '',
  docente     VARCHAR(160) NOT NULL DEFAULT '',
  codigo      VARCHAR(60) NOT NULL DEFAULT '',
  foto        MEDIUMTEXT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_perfiles_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS practicas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  lugar       VARCHAR(180) NOT NULL DEFAULT '',
  area        VARCHAR(120) NOT NULL DEFAULT '',
  fecha       DATE NULL,
  horas       DECIMAL(5, 1) NOT NULL DEFAULT 0,
  docente     VARCHAR(160) NOT NULL DEFAULT '',
  notas       TEXT NULL,
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_practicas (cuenta_id, cliente_id),
  KEY idx_practicas_fecha (cuenta_id, fecha),
  CONSTRAINT fk_practicas_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS estudio_sesiones (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  ms          INT UNSIGNED NOT NULL DEFAULT 0,
  nota        VARCHAR(255) NOT NULL DEFAULT '',
  fecha       DATE NULL,
  creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_estudio (cuenta_id, cliente_id),
  KEY idx_estudio_fecha (cuenta_id, fecha),
  CONSTRAINT fk_estudio_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS evaluaciones (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  materia     VARCHAR(140) NOT NULL DEFAULT '',
  nota        DECIMAL(5, 2) NULL,
  fecha       DATE NULL,
  detalle     TEXT NULL,
  UNIQUE KEY uq_evalua (cuenta_id, cliente_id),
  CONSTRAINT fk_evalua_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS eventos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  titulo      VARCHAR(180) NOT NULL,
  fecha       DATE NULL,
  hora        VARCHAR(8) NULL,
  tipo        VARCHAR(60) NOT NULL DEFAULT 'Clase',
  lugar       VARCHAR(160) NOT NULL DEFAULT '',
  UNIQUE KEY uq_eventos (cuenta_id, cliente_id),
  KEY idx_eventos_fecha (cuenta_id, fecha),
  CONSTRAINT fk_eventos_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS flashcards (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  pregunta    TEXT NOT NULL,
  respuesta   TEXT NOT NULL,
  tema        VARCHAR(140) NOT NULL DEFAULT '',
  estudiada   TINYINT(1) NOT NULL DEFAULT 0,
  repasos     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uq_flashcards (cuenta_id, cliente_id),
  CONSTRAINT fk_flashcards_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS animos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  fecha       DATE NULL,
  emoji       VARCHAR(12) NOT NULL DEFAULT '',
  nota        TEXT NULL,
  UNIQUE KEY uq_animos (cuenta_id, cliente_id),
  KEY idx_animos_fecha (cuenta_id, fecha),
  CONSTRAINT fk_animos_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS casos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  titulo      VARCHAR(180) NOT NULL DEFAULT '',
  area        VARCHAR(120) NOT NULL DEFAULT 'General',
  paciente    VARCHAR(160) NOT NULL DEFAULT '',
  situacion   TEXT NULL,
  preguntas   TEXT NULL,
  respuesta   TEXT NULL,
  signos_json JSON NULL,
  creado_ms   BIGINT UNSIGNED NULL,
  UNIQUE KEY uq_casos (cuenta_id, cliente_id),
  CONSTRAINT fk_casos_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pacientes (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id         INT UNSIGNED NOT NULL,
  cliente_id        VARCHAR(40) NOT NULL,
  hc                VARCHAR(40) NOT NULL DEFAULT '',
  cama              VARCHAR(20) NOT NULL DEFAULT '',
  nombres           VARCHAR(120) NOT NULL DEFAULT '',
  apellido_paterno  VARCHAR(120) NOT NULL DEFAULT '',
  apellido_materno  VARCHAR(120) NOT NULL DEFAULT '',
  datos_json        JSON NULL,
  UNIQUE KEY uq_pacientes (cuenta_id, cliente_id),
  KEY idx_pacientes_hc (cuenta_id, hc),
  CONSTRAINT fk_pacientes_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS signos_vitales (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id         INT UNSIGNED NOT NULL,
  cliente_id        VARCHAR(40) NOT NULL,
  paciente_cliente  VARCHAR(40) NOT NULL,
  fecha             DATE NULL,
  hora              VARCHAR(8) NULL,
  temperatura       DECIMAL(4, 1) NULL,
  pa_sistolica      SMALLINT UNSIGNED NULL,
  pa_diastolica     SMALLINT UNSIGNED NULL,
  fc                SMALLINT UNSIGNED NULL,
  fr                SMALLINT UNSIGNED NULL,
  spo2              TINYINT UNSIGNED NULL,
  peso              DECIMAL(5, 2) NULL,
  observaciones     TEXT NULL,
  UNIQUE KEY uq_vitales (cuenta_id, cliente_id),
  KEY idx_vitales_paciente (cuenta_id, paciente_cliente, fecha),
  CONSTRAINT fk_vitales_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Estado de la biblioteca: tres tablas en vez del objeto JSON que vivía
-- en el navegador, para poder consultar "¿qué descargó esta cuenta?".
CREATE TABLE IF NOT EXISTS favoritos (
  cuenta_id   INT UNSIGNED NOT NULL,
  entrada_id  VARCHAR(60) NOT NULL,
  pos         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (cuenta_id, entrada_id),
  CONSTRAINT fk_favoritos_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recientes (
  cuenta_id   INT UNSIGNED NOT NULL,
  entrada_id  VARCHAR(60) NOT NULL,
  pos         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (cuenta_id, entrada_id),
  CONSTRAINT fk_recientes_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS descargas (
  cuenta_id     INT UNSIGNED NOT NULL,
  entrada_id    VARCHAR(60) NOT NULL,
  pos           SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  descargado_ms BIGINT UNSIGNED NULL,
  PRIMARY KEY (cuenta_id, entrada_id),
  KEY idx_descargas_fecha (cuenta_id, descargado_ms),
  CONSTRAINT fk_descargas_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS libro_entradas (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(40) NOT NULL,
  tipo        ENUM('nanda', 'nic', 'noc', 'vademecum', 'manual') NOT NULL,
  code        VARCHAR(60) NOT NULL DEFAULT '',
  title       VARCHAR(200) NOT NULL DEFAULT '',
  tags        JSON NULL,
  sections    JSON NULL,
  UNIQUE KEY uq_entradas (cuenta_id, cliente_id),
  KEY idx_entradas_tipo (cuenta_id, tipo),
  CONSTRAINT fk_entradas_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Control de versiones del esquema. Una sola fila (id = 1): npm run db:init
-- la compara con VERSION_ESQUEMA (server/esquema.mjs) antes de tocar nada.
CREATE TABLE IF NOT EXISTS registros_clinicos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cuenta_id   INT UNSIGNED NOT NULL,
  cliente_id  VARCHAR(64) NOT NULL,
  tipo        VARCHAR(60) NOT NULL DEFAULT '',
  titulo      VARCHAR(220) NOT NULL DEFAULT '',
  fecha       DATE NULL,
  datos_json  JSON NULL,
  creado_ms   BIGINT UNSIGNED NULL,
  UNIQUE KEY uq_registros_clinicos (cuenta_id, cliente_id),
  KEY idx_registros_tipo_fecha (cuenta_id, tipo, fecha),
  CONSTRAINT fk_registros_clinicos_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS esquema (
  id             TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  version        SMALLINT UNSIGNED NOT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
