# NurseCore — App de gestión para enfermería

Aplicación funcional de enfermería con acceso por roles (Estudiante / Profesional),
construida en **HTML / CSS / JS puro + Vite** (sin frameworks), con datos locales en
`localStorage`.

La antigua landing de presentación se conserva dentro de la app como la vista
**"Sobre nosotros"** (`#/sobre-nosotros`), con su hero, olas y animaciones intactas.

## Cómo probarlo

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
```

`index.html` no referencia ningún archivo externo (CSS, JS e icono van embebidos),
así que se puede abrir con doble clic o enviarlo suelto. Después de tocar `js/` o
`css/`, ejecuta `npm run pack` para regenerarlo.

## Cuentas de demostración

| Perfil      | Correo                       | Contraseña |
| ----------- | ---------------------------- | ---------- |
| Estudiante  | `estudiante@nursecore.pe`    | `1234`     |
| Profesional | `profesional@nursecore.pe`   | `1234`     |

También puedes crear una cuenta nueva desde la pestaña "Crear cuenta".

## Estructura

```
NurseCore/
├── dev.html                # Entrada modular (usa css/ y js/) + template "Sobre nosotros"
├── index.html              # App autocontenido generado por npm run pack (no se edita a mano)
├── css/
│   ├── landing.css           # Tokens de diseño + estilos de la landing
│   └── app.css               # Estilos de la app (login, panel, módulos)
├── js/
│   ├── main.js               # Bootstrap: sesión inicial y router
│   ├── router.js             # Navegación por hash, shell (sidebar/topbar), búsqueda rápida
│   ├── store.js              # Persistencia localStorage (usuarios, favoritos, pacientes…)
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
├── assets/nursecore-icon.png
├── scripts/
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

## Módulos actuales

### EN10 · Biblioteca
Una sola vista reúne el material que antes estaba repartido en **Mi biblioteca**,
**Guías** y **Farmacología**. Buscador por código, título o palabra clave y pestañas:

- **Todo**: NANDA, NIC, NOC, Vademécum y Manual de procedimientos.
- **Guías**: procedimientos del Manual, videos recomendados y acceso a Enferteca.
- **Farmacología**: vademécum con filtro por grupo terapéutico y dosis Adulto / Pediátrico.
- **★ Favoritos** y **↧ Descargar**: material guardado por usuario.

Cada tarjeta permite marcar favorito o guardarla; el detalle ofrece la descarga a
archivo `.md`, la ficha completa y **Agregar contenido propio** (se guarda en
`localStorage` y se suma al catálogo).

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

- Todos los datos son locales al navegador (`localStorage`); no hay backend.
- Es un proyecto académico: el contenido de la biblioteca es material educativo de
  referencia y puede ampliarse desde la propia app.