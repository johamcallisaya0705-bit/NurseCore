/* ============================================
   views/login.js
   Pantalla de ingreso: iniciar sesión o crear
   cuenta con rol Estudiante/Profesional.
   ============================================ */

import { iniciarSesion, crearCuenta } from '../sync.js';
import { navigate } from '../router.js';
import { notify } from '../toast.js';

let currentMode = 'login';

function tpl() {
  return `
    <div class="auth">
      <div class="auth__card">
        <div class="auth__brand">
          <img src="assets/nursecore-icon.png" alt="Lámpara NurseCore" />
          <h1>NurseCore</h1>
          <p>Sistema de gestión para enfermería</p>
        </div>

        <div class="auth__tabs">
          <button type="button" class="auth__tab ${currentMode === 'login' ? 'is-active' : ''}" data-mode="login">Iniciar sesión</button>
          <button type="button" class="auth__tab ${currentMode === 'register' ? 'is-active' : ''}" data-mode="register">Crear cuenta</button>
        </div>

        <form id="auth-form" class="auth__form" novalidate>
          <div class="field" data-f="nombre" ${currentMode === 'register' ? '' : 'hidden'}>
            <label for="f-nombre">Nombre completo</label>
            <input id="f-nombre" name="nombre" type="text" placeholder="Ej. María López" autocomplete="name" />
          </div>

          <div class="field">
            <label for="f-email">Correo electrónico</label>
            <input id="f-email" name="email" type="email" placeholder="tu@correo.com" autocomplete="email" />
          </div>

          <div class="field">
            <label for="f-password">Contraseña</label>
            <input id="f-password" name="password" type="password" placeholder="••••••••" autocomplete="${currentMode === 'login' ? 'current-password' : 'new-password'}" />
          </div>

          <div class="field" data-f="rol" ${currentMode === 'register' ? '' : 'hidden'}>
            <label>Perfil</label>
            <div class="role-picker">
              <label class="role-option">
                <input type="radio" name="rol" value="estudiante" checked />
                <span>
                  <strong>Estudiante</strong>
                  <small>Biblioteca, casos, prácticas y signos vitales.</small>
                </span>
              </label>
              <label class="role-option">
                <input type="radio" name="rol" value="profesional" />
                <span>
                  <strong>Profesional</strong>
                  <small>Gestión clínica, pacientes y signos vitales.</small>
                </span>
              </label>
            </div>
          </div>

          <p class="auth__error" data-err hidden></p>

          <button type="submit" class="btn btn--primary btn--block">
            ${currentMode === 'login' ? 'Entrar a la app' : 'Crear cuenta y entrar'}
          </button>
        </form>

        ${currentMode === 'login' ? tplDemo() : ''}
      </div>
    </div>
  `;
}

function tplDemo() {
  return `
    <div class="auth__demo">
      <p>Cuentas de demostración</p>
      <code>estudiante@nursecore.pe</code> / <code>1234</code><br />
      <code>profesional@nursecore.pe</code> / <code>1234</code>
    </div>
  `;
}

function switchMode(mode) {
  currentMode = mode;
  render(containerEl);
}

let containerEl = null;

export function render(container) {
  containerEl = container;
  container.innerHTML = tpl();

  container.querySelectorAll('.auth__tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.mode;
      if (mode && mode !== currentMode) switchMode(mode);
    });
  });

  const form = container.querySelector('#auth-form');

  function validate() {
    const data = formToData(form);
    if (currentMode === 'register' && !data.nombre.trim()) return 'Escribe tu nombre completo.';
    if (!data.email.trim()) return 'Escribe tu correo electrónico.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return 'Correo inválido.';
    if (!data.password) return 'Escribe tu contraseña.';
    if (currentMode === 'register' && data.password.length < 4) return 'La contraseña debe tener al menos 4 caracteres.';
    return null;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = form.querySelector('[data-err]');
    const err = validate();
    if (err) {
      errorEl.textContent = err;
      errorEl.hidden = false;
      return;
    }

    const enviar = form.querySelector('button[type="submit"]');
    const texto = enviar.textContent;
    enviar.disabled = true;
    enviar.textContent = currentMode === 'login' ? 'Entrando…' : 'Creando cuenta…';

    const data = formToData(form);
    const res = currentMode === 'login'
      ? await iniciarSesion(data.email, data.password)
      : await crearCuenta({ ...data, rol: data.rol || 'estudiante' });

    enviar.disabled = false;
    enviar.textContent = texto;

    if (!res.ok) {
      errorEl.textContent = res.error;
      errorEl.hidden = false;
      return;
    }
    notify(currentMode === 'login' ? `Hola, ${res.user.nombre}!` : `Cuenta creada. Bienvenido, ${res.user.nombre}!`, 'ok');
    navigate('/inicio');
  });
}

function formToData(form) {
  const fd = new FormData(form);
  const email = String(fd.get('email') || '').trim();
  const password = String(fd.get('password') || '');
  const nombre = String(fd.get('nombre') || '');
  const rol = String(fd.get('rol') || 'estudiante');
  return { email, password, nombre, rol };
}