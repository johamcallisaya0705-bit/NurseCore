# App Enfermería — Profesional

Sitio web para el perfil profesional de enfermería: gestión de pacientes, Kardex,
recordatorios, calculadoras médicas, IA de apoyo y biblioteca clínica.

Stack: **HTML / CSS / JS puro**, sin frameworks ni build step. Se abre directo en
el navegador o se sirve con cualquier servidor estático.

## Estado actual

- [x] Estructura base del proyecto
- [x] **EN01 — Registro e inicio de sesión** (prototipo con `localStorage`)
- [ ] EN02 — Pacientes
- [ ] EN03 — Vademécum de medicamentos
- [ ] EN04 — Kardex
- [ ] EN05 — Vacunas
- [ ] EN06 — Recordatorios
- [ ] EN07 — Documentos clínicos
- [ ] EN08 — Calculadoras médicas (IMC, goteo, Glasgow)
- [ ] EN09 — IA de Enfermería
- [ ] EN10 — Mi biblioteca

## Estructura de carpetas

```
app-enfermeria/
├── package.json           # scripts: dev / build / preview (Vite)
├── vite.config.js          # servidor dev + entradas multi-página
├── index.html              # Login (EN01)
├── registro.html            # Registro de cuenta (EN01)
├── dashboard.html            # Panel principal, protegido por sesión
├── css/
│   └── styles.css        # Design tokens + estilos de toda la app
├── js/
│   ├── storage.js        # Capa de datos (hoy: localStorage)
│   └── auth.js            # Validaciones, hash de password, login/registro
├── pages/
│   ├── pacientes/         # EN02 (pendiente)
│   ├── kardex/             # EN04 (pendiente)
│   ├── calculadoras/       # EN08 (pendiente)
│   ├── ia/                  # EN09 (pendiente)
│   └── biblioteca/          # EN10 (pendiente)
└── assets/
```

## Cómo funciona el módulo de autenticación (EN01)

Es un **prototipo sin backend**: los usuarios se guardan en `localStorage` del
navegador, con la contraseña pasada por SHA-256 (`crypto.subtle`) antes de
guardarse — así no queda texto plano, aunque esto **no reemplaza** un backend
real con salt + bcrypt/argon2 cuando el proyecto pase a producción.

- `js/storage.js` concentra todo el acceso a datos. El día que se conecte un
  backend real, solo hay que reescribir las funciones de este archivo — el
  resto de la app no cambia.
- `js/auth.js` valida los campos (nombre, celular peruano, correo, password) y
  maneja el flujo de registro / login / logout / guard de sesión.
- `requireSession()` protege cualquier página que la llame: si no hay sesión,
  redirige a `index.html`.

## Cómo probarlo

```bash
npm install
npm run dev
```

Esto levanta un servidor de desarrollo (Vite) en `http://localhost:5173` y abre
`index.html` automáticamente. No hay build step para desarrollar — Vite sirve
los archivos tal cual están, con recarga automática al guardar.

Otros comandos disponibles:

```bash
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve esa build de producción localmente
```

> **Importante:** agrega `node_modules/` y `dist/` a tu `.gitignore` si no
> están ya — Vite y sus dependencias no deben subirse al repo.

## Siguiente paso sugerido

Módulo de **Pacientes + Kardex** (EN02 / EN04), que es el corazón funcional
de la app y donde vale la pena definir primero el modelo de datos.
