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

Levanta el servidor de desarrollo (Vite) en `http://localhost:5173`.

```bash
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve esa build de producción localmente
```

## Cuentas de demostración

| Perfil      | Correo                       | Contraseña |
| ----------- | ---------------------------- | ---------- |
| Estudiante  | `estudiante@nursecore.pe`    | `1234`     |
| Profesional | `profesional@nursecore.pe`   | `1234`     |

También puedes crear una cuenta nueva desde la pestaña "Crear cuenta".

## Estructura

```
NurseCore/
├── index.html              # Shell de la app + template de "Sobre nosotros"
├── css/
│   ├── landing.css           # Tokens de diseño + estilos de la landing
│   └── app.css               # Estilos de la app (login, dashboard, módulos)
├── js/
│   ├── main.js               # Bootstrap: sesión inicial y router
│   ├── router.js             # Navegación por hash, shell (sidebar/topbar), búsqueda rápida
│   ├── store.js              # Persistencia localStorage (usuarios, favoritos, pacientes…)
│   ├── library.js            # Biblioteca unificada: base + contenido propio
│   ├── toast.js              # Notificaciones
│   ├── data/
│   │   └── library-data.js   # Dataset base: NANDA, NIC, NOC, vademécum, manual
│   └── views/
│       ├── login.js          # Ingreso / registro con roles
│       ├── dashboard.js      # Inicio: acceso rápido y consulta rápida
│       ├── biblioteca.js     # EN10 · Mi biblioteca
│       ├── signos-vitales.js # EN11 · Signos vitales
│       └── sobre-nosotros.js # Landing de presentación dentro de la app
├── assets/nursecore-icon.png
├── scripts/                 # Utilitarios de generación del hero (olas)
└── package.json
```

## Rutas

- `#/login` — ingreso / registro
- `#/inicio` — panel de inicio
- `#/biblioteca` — Mi biblioteca (EN10)
- `#/biblioteca/ver/<id>` — detalle de una entrada
- `#/signos-vitales` — Signos vitales (EN11)
- `#/sobre-nosotros` — presentación del proyecto

## Módulos actuales

### EN10 · Mi biblioteca
- Contenido por tipo: **NANDA** (diagnósticos), **NIC** (intervenciones), **NOC**
  (resultados), **Vademécum** (fármacos) y **Manual de procedimientos**.
- Buscador por código, título o palabra clave.
- Filtros: **Favoritos**, **Recientes** y **Descargas** (por usuario).
- Detalle de entrada con descarga a archivo `.md`.
- **Agregar contenido propio** desde la app (se guarda en `localStorage` y se suma
  al catálogo), pensado para ir incorporando más material poco a poco.
- **Consulta rápida** global en la topbar: busca en la biblioteca y ofrece la opción
  de abrir la búsqueda en Google.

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