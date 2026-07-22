# NurseCore — Página de presentación

Landing page que presenta qué es NurseCore: propuesta de valor, a quién está
dirigido, y (próximamente) objetivos e integrantes del equipo.

Stack: **HTML / CSS puro**, sin frameworks ni JavaScript. Se sirve con Vite
solo como servidor de desarrollo — no hay build complejo detrás.

## Estructura

```
NurseCore/
├── index.html          # Única página del sitio
├── css/
│   └── landing.css       # Autosuficiente: tokens, reset y estilos, todo aquí
├── assets/
│   └── nursecore-icon.png
├── package.json
└── vite.config.js
```

## Secciones actuales

- [x] Hero + qué es NurseCore (propuesta de valor, a quién está dirigido)
- [ ] Objetivos del proyecto
- [ ] Integrantes del equipo
- [ ] Funcionalidades (resumen de EN01–EN10)

## Cómo probarlo

```bash
npm install
npm run dev
```

Levanta un servidor de desarrollo (Vite) en `http://localhost:5173`.

```bash
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve esa build de producción localmente
```

> Agrega `node_modules/` y `dist/` a tu `.gitignore` si no están ya.

## Nota de alcance

Este repo tuvo antes un sistema funcional completo (login, registro con
roles Estudiante/Profesional, dashboard) pensado para gestión real de
enfermería. Se descartó porque el entregable pedido era esta página de
presentación, no la app funcional. Si en algún momento se retoma esa
dirección, vale la pena partir de cero con lo aprendido en vez de revivir
ese código — quedó fuera del repo a propósito.
