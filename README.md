# NurseCorum — App de gestión para enfermería

Aplicación funcional de enfermería con acceso por roles (Estudiante / Profesional),
construida en **HTML / CSS / JS puro + Vite** (sin frameworks).

Funciona de dos maneras, sin cambiar nada:

- **Con base de datos**: `npm start` levanta Node, que sirve la app y una API con las
  cuentas, prácticas, descargas, signos vitales… todo por cuenta. El motor por defecto
  es **SQLite** (`node:sqlite`, ya viene con Node): no instala ni configura nada.
- **Sin backend**: al abrir `index.html` con doble clic, la app sigue funcionando
  solo con el navegador (IndexedDB), como siempre.

La antigua landing de presentación se conserva dentro de la app como la vista
**"Sobre nosotros"** (`#/sobre-nosotros`), con su hero, olas y animaciones intactas.

## Cómo probarlo

### Con la base de datos (recomendado)

```bash
npm install
npm run db:init             # crea data/NurseCorum.db con sus 17 tablas
npm run db:seed             # sembrar datos demo (idempotente)
npm start                   # app + API en http://localhost:3000
```

No hace falta `.env`: sin él la app usa SQLite en `data/NurseCorum.db` (esa carpeta
está en `.gitignore`, así que cada quien tiene su base). `npm run db:init` también
crea el archivo si no existía y anota qué versión de esquema aplicó; si la base ya
está al día, no repite ninguna sentencia.

### Copias de seguridad

```bash
npm run db:backup                    # data/backups/NurseCorum-20261029-170455.db
npm run db:restore -- NurseCorum-20261029-170455.db
```

`npm start` hace una copia al arrancar cuando la más nueva tiene más de
`BACKUP_HOURS` horas, y `db:backup` conserva las `BACKUP_KEEP` últimas. Cada copia se
verifica con `PRAGMA integrity_check` antes de darla por buena, y `db:restore` guarda
lo anterior en un `.antes-de-restaurar-…` en vez de sobrescribirlo. Se niega si la base
está abierta (existe su `-shm`, o sea que `npm start` sigue corriendo) o si el `-wal`
aún tiene escrituras sin consolidar. Con
MySQL el respaldo le toca a `mysqldump`; el script imprime el mandato exacto.

#### Con MySQL en vez de SQLite

```bash
copy .env.example .env      # en Windows ·  cp .env.example .env  en otros sistemas
# en .env:  DB_ENGINE=mysql  y tus credenciales
npm run db:init             # CREATE DATABASE NurseCorum + server/schema.mysql.sql
npm run db:seed
npm start
```

Necesita un MySQL 8 funcionando (servicio `MySQL80`, o el de XAMPP) y en `.env`
`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `PORT`; ese archivo está
en `.gitignore`, así que cada quien usa sus propias credenciales. El motor solo se elige
en `server/db.mjs` y `server/dialectos.mjs`, así que ambas bases tienen las mismas tablas
y los mismos endpoints.

Si prefieres seguir programando con Vite, levanta los dos: `npm start` en una
terminal y `npm run dev` en otra. El `vite.config.js` redirige `/api` al puerto 3000,
así que `http://localhost:5173/dev.html` también usa la base de datos. Sin `npm start`
corriendo, esa misma dirección trabaja en modo local (verá el fallo de `/api` y no
insistirá).

### Solo la app (sin base de datos)

```bash
npm install
npm run dev
```

Levanta el servidor de desarrollo (Vite) en `http://localhost:5173/dev.html`
(`dev.html` es la entrada modular; `index.html` es el artefacto autocontenido).

```bash
npm run build      # genera la versión de producción en dist/
npm run pack       # construye y escribe index.html como un solo archivo
npm run preview    # sirve esa build de producción localmente
npm test           # 4 suites: frente (jsdom), API con motor en memoria, API contra SQLite real, y respaldo sobre archivo
```

`index.html` no referencia ningún archivo externo (CSS, JS e icono van embebidos),
así que se puede abrir con doble clic o enviarlo suelto. Después de tocar `js/` o
`css/`, ejecuta `npm run pack` para regenerarlo.

## Cuentas de demostración

| Perfil      | Correo                       | Contraseña |
| ----------- | ---------------------------- | ---------- |
| Estudiante  | `estudiante@NurseCorum.pe`    | `1234`     |
| Profesional | `profesional@NurseCorum.pe`   | `1234`     |

Con base de datos las crea `npm run db:seed`; sin ella, la app las siembra en el
navegador al arrancar. También puedes crear una cuenta nueva desde "Crear cuenta".

## Estructura

```
NurseCorum/
├── dev.html                # Entrada modular (usa css/ y js/) + template "Sobre nosotros"
├── index.html              # App autocontenido generado por npm run pack (no se edita a mano)
├── .env.example            # Plantilla de configuración del servidor (copiar a .env)
├── data/                   # Base de datos SQLite (la crea npm run db:init · no se sube)
├── smoke-test.mjs          # Pruebas del frente (jsdom + IndexedDB simulado)
├── tests-servidor.mjs      # Pruebas de la capa SQL y de la API (motor en memoria)
├── tests-base.mjs          # Pruebas de la API contra SQLite real, en memoria
├── tests-respaldo.mjs      # WAL, versión de esquema, copias y restauración (archivo real)
├── css/
│   ├── landing.css           # Tokens de diseño + estilos de la landing
│   └── app.css               # Estilos de la app (login, panel, módulos)
├── js/
│   ├── main.js               # Bootstrap: almacenamiento, sesión y router
│   ├── router.js             # Navegación por hash, shell (sidebar/topbar), búsqueda rápida
│   ├── store.js              # Estado y persistencia en IndexedDB (API síncrona)
│   ├── db.js                 # Capa IndexedDB con cache en memoria
│   ├── api.js                # Cliente de la API (/api/…) y detección del servidor
│   ├── sync.js               # Puente navegador ↔ base de datos (bajar al entrar, empujar al escribir)
│   ├── library.js            # Biblioteca unificada: base + extras + contenido propio
│   ├── toast.js              # Notificaciones
│   ├── data/
│   │   ├── library-data.js   # Dataset base: NANDA, NIC, NOC, vademécum, manual
│   │   └── library-extra.js  # Contenido adicional (normas MINSA, etc.)
│   └── views/
│       ├── login.js          # Ingreso / registro con roles
│       ├── dashboard.js      # Panel: acceso rápido y consulta rápida
│       ├── biblioteca.js     # Biblioteca unificada (estudiante y profesional)
│       ├── signos-vitales.js # EN11 · Signos vitales
│       ├── estudiante/       # Vistas del rol estudiante (panel, anatomía, casos…)
│       │   └── practicas.js  # Prácticas clínicas + cronómetro de estudio
│       └── sobre-nosotros.js # Landing de presentación dentro de la app
├── server/
│   ├── index.mjs             # http.createServer: API + archivos estáticos
│   ├── api.mjs               # Endpoints: auth, cuenta, datos (GET/POST/DELETE)
│   ├── auth.mjs              # scrypt para contraseñas y sesiones por token
│   ├── db.mjs                # Motor elegido (SQLite o MySQL) con la misma interfaz
│   ├── dialectos.mjs         # Upsert, "ahora" e alta-si-no-existe por motor
│   ├── esquema.mjs           # Lee y parte el archivo SQL del motor activo, y su versión
│   ├── sincronizar.mjs       # Mapa colección del navegador ↔ tabla SQL
│   ├── respaldo.mjs          # Copias con VACUUM INTO, verificación y poda
│   ├── estaticos.mjs         # Sirve la app con lista blanca de rutas
│   ├── config.mjs            # .env parseado a mano (sin dotenv)
│   ├── schema.sqlite.sql     # 17 tablas para node:sqlite (por defecto)
│   └── schema.mysql.sql      # 17 tablas InnoDB / utf8mb4
├── assets/NurseCorum-icon.png
├── scripts/
│   ├── init-db.mjs           # Crea la base y ejecuta el esquema si hace falta
│   ├── seed-demo.mjs         # Cuentas y contenido demo
│   ├── backup-db.mjs         # npm run db:backup → una copia íntegra verificada
│   ├── restore-db.mjs        # npm run db:restore → volver a una copia
│   ├── pack-single-file.mjs  # vite build + inline → index.html de un archivo
│   └── gen-swell-wave.js     # Utilitario del hero (olas)
└── package.json
```

## Rutas

- `#/login` — ingreso / registro
- `#/inicio` — Panel
- `#/biblioteca` — Biblioteca (EN10): Todo · Guías · Farmacología · Favoritos · Descargar
- `#/biblioteca/ver/<id>` — detalle de una entrada
- `#/practicas` — Prácticas y estudio (solo estudiante)
- `#/signos-vitales` — Signos vitales (EN11)
- `#/sobre-nosotros` — presentación del proyecto

## Base de datos

`server/schema.sqlite.sql` y `server/schema.mysql.sql` definen las mismas 17 tablas
(en MySQL, InnoDB con `utf8mb4`):

| Tabla | Qué guarda |
| --- | --- |
| `cuentas` | nombre, correo único, `password_hash`, rol |
| `sesiones` | token de la cookie, cuenta y caducidad |
| `perfiles` | perfil académico (universidad, semestre, docente, código, foto) |
| `practicas`, `estudio_sesiones`, `evaluaciones` | prácticas clínicas, cronómetro de estudio y notas |
| `eventos`, `flashcards`, `animos`, `casos` | agenda, tarjetas, registro de ánimo y casos |
| `pacientes`, `signos_vitales` | EN11, con el paciente vinculado por `paciente_cliente` |
| `favoritos`, `recientes`, `descargas` | estado de la biblioteca, en el orden del navegador |
| `libro_entradas` | contenido propio agregado a la biblioteca (`tags` y `sections` en JSON) |
| `esquema` | una sola fila: qué versión del esquema está aplicada en esta base |

Cada tabla de contenido tiene `(cuenta_id, cliente_id)` único, donde `cliente_id`
es el identificador que genera el navegador. Así la sincronización no tiene que
traducir ids: `POST /api/datos` recibe la colección completa y la resuelve, dentro de
una transacción, en un alta-o-actualización por fila (`ON DUPLICATE KEY UPDATE` en MySQL,
`ON CONFLICT DO UPDATE` en SQLite) más un `DELETE … WHERE cliente_id NOT IN (…)` para lo
que ya no está. Reenviar lo mismo no duplica; borrar en la app borra en la base.

- **Contraseñas**: `scrypt` de `node:crypto` con sal aleatoria y verificación en
  tiempo constante. Nunca se guarda la contraseña en claro ni viaja al navegador.
- **Sesión**: cookie `nc_sesion` `HttpOnly` y `SameSite=Lax`, con el token en la
  tabla `sesiones`. Un 401 del `/api/auth/med` es lo que le dice a la app que hay
  servidor pero no sesión.
- **Archivos estáticos**: Node solo sirve `/`, los `.html`, `assets/`, `css/` y `js/`;
  `server/`, `scripts/`, `data/` y `.env` no son descargables.
- **Dos motores, una lógica**: `server/db.mjs` abre SQLite (`node:sqlite`, sin
  dependencias) o el pool de MySQL según `DB_ENGINE`, y `server/dialectos.mjs` pone las
  tres frases que cambian: el upsert, el `ahora` de las sesiones y el alta-si-no-existe.
  En SQLite las fechas se guardan en hora local (`datetime('now','localtime')`), porque
  su `CURRENT_TIMESTAMP` va en UTC y las caducidades se compararían mal.
- **Durabilidad**: SQLite abre en WAL con `synchronous = NORMAL` y `busy_timeout`, así
  que una escritura no bloquea lecturas y si el proceso muere a mitad el `-wal` recupera
  la base al volver. `server/db.mjs` revierte el `BEGIN` que una sentencia fallida haya
  levantado, para no dejar una transacción colgada que absorba las escrituras siguientes.
  `npm start` cierra el pool al recibir `SIGINT`/`SIGTERM`, consolidando el diario.
- **Copias**: `VACUUM INTO` escribe la copia de una sola vez y con la ruta como parámetro
  (nunca concatenada en el SQL); se verifica con `integrity_check` y se descarta si no
  pasa. La restauración primero resguarda lo anterior y se niega si hay un `-wal` con
  datos sin consolidar.
- **Permisos**: con MySQL, `npm run db:init` crea la base `NurseCorum` desde cero, así que
  usa el usuario con permiso de creación (normalmente `root` en `.env`); `npm start` y
  `npm run db:seed` solo leen y escriben dentro de esa base. Con SQLite el archivo vive
  en `data/` y solo lo toca el proceso de Node.

### Sincronía con el navegador

El frente sigue escribiendo de forma síncrona en IndexedDB (`store.js` no cambió su
API) y `sync.js` se entera por `suscribirCambios`. Cada colección se empuja aparte con
1,2 s de retardo, así que escribir rápido no genera una petición por tecla. Al entrar
o iniciar sesión se baja todo con `GET /api/datos`. Antes de cerrar sesión, lo pendiente
se envía **con la sesión aún viva** (si se enviara después, cada colección saldría vacía
y el servidor borraría el contenido de la cuenta).

## Módulos actuales

### EN10 · Biblioteca
Una sola vista reúne el material que antes estaba repartido en **Mi biblioteca**,
**Guías** y **Farmacología**. Buscador por código, título o palabra clave y pestañas:

- **Todo**: NANDA, NIC, NOC, Vademécum y Manual de procedimientos.
- **Guías**: procedimientos del Manual, videos recomendados y acceso a Enferteca.
- **Farmacología**: vademécum con filtro por grupo terapéutico y dosis Adulto / Pediátrico.
- **★ Favoritos** y **↧ Descargar**: material guardado por usuario.

Cada tarjeta permite marcar favorito o guardarla; el detalle ofrece la descarga a
archivo `.md`, la ficha completa y **Agregar contenido propio** (se suma al catálogo y
se guarda por cuenta, en la base de datos o en el navegador según el modo).

Además, la **Consulta rápida** de la topbar busca en toda la biblioteca y ofrece la
opción de abrir la búsqueda en Google.

### Prácticas y estudio
Ruta `#/practicas` del rol estudiante (a ella apunta la tarjeta **Prácticas** del Panel).
- **Registro de prácticas clínicas**: institución, área/servicio, fecha, horas, docente
  supervisor y notas; se pueden editar o eliminar desde la propia ficha.
- **Cronómetro de estudio**: Iniciar/Pausar/Reiniciar con display tipo monoespaciado.
  Sigue corriendo si navegas a otra sección y, al volver, retoma el mismo tiempo; el
  conteo es por cuenta, así que cambiar de usuario o cerrar sesión lo deja en cero.
- **Historial de sesiones**: cada sesión guardada (mínimo 1 minuto) se almacena como
  registro de estudio **apartado de las horas clínicas**, con nota y fecha, y se puede
  eliminar individualmente.
- KPIs de prácticas, horas clínicas, tiempo total de estudio y número de sesiones.

### EN11 · Signos vitales
- Registro de pacientes: N.º de historia clínica, cama y nombres/apellidos.
- Selección rápida por **cama o historia clínica**.
- Controles con fecha/hora, temperatura (°C), presión arterial (mmHg), frecuencia
  cardíaca (lpm), frecuencia respiratoria (rpm), saturación de O₂ (%), peso (opcional)
  y observaciones.
- Historial de controles por paciente con edición y eliminación, y tarjetas con el
  último control y semáforo por rango (normal / alarma / crítico).
- Validación de rangos clínicos al guardar.

### Sobre nosotros
- La presentación original (propuesta, objetivos, diferencia, funcionalidades y
  equipo) montada a pantalla completa dentro de la app.

## Notas

- Con `npm start` los datos viven en la base (SQLite por defecto, MySQL si lo pides en
  `.env`) y el navegador guarda una copia de trabajo; sin servidor, todo queda en
  IndexedDB del propio navegador.
- La tabla `descargas` registra qué material guardó cada cuenta; `exportar`/`importar`
  desde Configuración sigue disponible como respaldo JSON (al importar con servidor
  corriendo, el respaldo se vuelve a subir).
- Es un proyecto académico: el contenido de la biblioteca es material educativo de
  referencia y puede ampliarse desde la propia app.


  ## Parche 1.0
  Actualizacion de los datos nuevos, nueva interfaz, ícono, distrubución del panel y otros cambios más.

