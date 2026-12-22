/* ============================================
   views/login.js
   Pantalla de ingreso y registro.
   - Login: correo/usuario + contraseña.
   - Registro: selector Profesional/Estudiante.
   ============================================ */

import { iniciarSesion, crearCuenta } from '../sync.js';
import { navigate } from '../router.js';
import { notify } from '../toast.js';
import { saveProfile, getProfile } from '../store.js';
import { NurseCorumLogoBlock, initNurseCorumLogo } from '../components/nursecorum-logo.js';

const state = {
  mode: 'login', // 'login' | 'register'
  profile: 'profesional', // 'profesional' | 'estudiante'
  forgotOpen: false,
  draft: {
    nombre: '',
    email: '',
    institucion: '',
    codigoColegio: '',
    password: '',
    confirmPassword: '',
  },
};

let containerEl = null;

const REGISTER_NOTE =
  'Crea tu cuenta para acceder a herramientas clínicas, biblioteca y seguimiento según tu perfil.';

function isStudent() {
  return state.profile === 'estudiante';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function tplLogin() {
  return `
    <div class="auth__head">
      <p class="auth__eyebrow">Bienvenida</p>
      <h2 class="auth__title">¡Hola de nuevo!</h2>
      <p class="auth__subtitle">Accede a NurseCorum</p>
    </div>

    <form id="auth-form" class="auth__form" novalidate>
      <div class="field">
        <label for="f-email">Correo electrónico o usuario</label>
        <input id="f-email" name="email" type="email" placeholder="tu@correo.com" autocomplete="username" value="${escapeHtml(state.draft.email)}" />
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="********" autocomplete="current-password" value="${escapeHtml(state.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
        <div class="auth__forgot-row">
          <button type="button" class="auth__link" data-action="forgot">¿Olvidaste tu contraseña?</button>
        </div>
      </div>

      ${state.forgotOpen ? `
        <div class="auth__help" role="status">
          <strong>Recuperación de contraseña</strong>
          <p>Esta función estará disponible próximamente. Si usas una cuenta de demostración, la contraseña es <code>1234</code>.</p>
        </div>
      ` : ''}

      <p class="auth__error" data-err hidden></p>

      <button type="submit" class="btn btn--primary btn--block auth__submit">Iniciar sesión</button>
    </form>

    <div class="auth__switch">
      <p>¿Aún no tienes una cuenta?</p>
      <button type="button" class="btn btn--ghost btn--block" data-action="go-register">Registrarse</button>
    </div>

    <div class="auth__demo">
      <p>Cuentas de demostración</p>
      <code>estudiante@NurseCorum.pe</code> / <code>1234</code><br />
      <code>profesional@NurseCorum.pe</code> / <code>1234</code>
    </div>
  `;
}

function tplRegister() {
  const student = isStudent();
  return `
    <div class="auth__head">
      <p class="auth__eyebrow">Registro</p>
      <h2 class="auth__title">Crea tu cuenta</h2>
      <p class="auth__subtitle">Empieza a usar NurseCorum</p>
    </div>

    <div class="auth__note">
      <p>${escapeHtml(REGISTER_NOTE)}</p>
    </div>

    <form id="auth-form" class="auth__form" novalidate>
      <div class="field">
        <label>Perfil</label>
        <div class="auth__profile-switch" role="radiogroup" aria-label="Perfil">
          <label class="auth__profile-option">
            <input type="radio" name="perfil" value="profesional" ${!student ? 'checked' : ''} />
            <span>Profesional</span>
          </label>
          <label class="auth__profile-option">
            <input type="radio" name="perfil" value="estudiante" ${student ? 'checked' : ''} />
            <span>Estudiante</span>
          </label>
        </div>
      </div>

      <div class="field">
        <label for="f-nombre">Nombre completo</label>
        <input id="f-nombre" name="nombre" type="text" placeholder="Ej. María López" autocomplete="name" value="${escapeHtml(state.draft.nombre)}" />
      </div>

      <div class="field">
        <label for="f-email">${student ? 'Correo institucional' : 'Correo electrónico'}</label>
        <input id="f-email" name="email" type="email" placeholder="${student ? 'tu@institucion.edu.pe' : 'tu@correo.com'}" autocomplete="email" value="${escapeHtml(state.draft.email)}" />
      </div>

      <div class="field" data-student-only ${student ? '' : 'hidden'}>
        <label for="f-institucion">Institución</label>
        <input id="f-institucion" name="institucion" type="text" placeholder="Ej. Universidad Nacional de Enfermería" autocomplete="organization" value="${escapeHtml(state.draft.institucion)}" />
      </div>

      <div class="field" data-profesional-only ${student ? 'hidden' : ''}>
        <label for="f-colegio">Código de Colegio</label>
        <input id="f-colegio" name="codigoColegio" type="text" placeholder="Ej. CEP 12345" autocomplete="off" value="${escapeHtml(state.draft.codigoColegio)}" />
        <p class="field__hint">Este código nos ayuda a verificar que eres un profesional activo.</p>
      </div>

      <div class="field">
        <label for="f-password">Contraseña</label>
        <div class="auth__password-wrap">
          <input id="f-password" name="password" type="password" placeholder="Mínimo 4 caracteres" autocomplete="new-password" value="${escapeHtml(state.draft.password)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
      </div>

      <div class="field">
        <label for="f-password2">${student ? 'Vuelve a ingresar tu contraseña' : 'Vuelve a ingresar contraseña'}</label>
        <div class="auth__password-wrap">
          <input id="f-password2" name="password2" type="password" placeholder="Repite tu contraseña" autocomplete="new-password" value="${escapeHtml(state.draft.confirmPassword)}" />
          <button type="button" class="auth__toggle-pass" data-toggle-pass="f-password2" aria-label="Mostrar contraseña" aria-pressed="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>
          </button>
        </div>
      </div>

      <p class="auth__error" data-err hidden></p>

      <button type="submit" class="btn btn--primary btn--block auth__submit">Crear y entrar</button>
    </form>

    <div class="auth__switch">
      <p>¿Ya tienes una cuenta?</p>
      <button type="button" class="btn btn--ghost btn--block" data-action="go-login">Inicia sesión</button>
    </div>
  `;
}

function tpl() {
  return `
    <div class="auth">
      <div class="auth__card">
        <div class="auth__brand auth__brand--logo">
          ${NurseCorumLogoBlock({ animate: true, showWordmark: true, size: 'md', showReplay: false })}
        </div>

        ${state.mode === 'login' ? tplLogin() : tplRegister()}
      </div>
    </div>
  `;
}

function readForm(form) {
  const fd = new FormData(form);
  return {
    nombre: String(fd.get('nombre') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    institucion: String(fd.get('institucion') || '').trim(),
    codigoColegio: String(fd.get('codigoColegio') || '').trim(),
    password: String(fd.get('password') || ''),
    confirmPassword: String(fd.get('password2') || ''),
    perfil: String(fd.get('perfil') || state.profile),
  };
}

function syncDraftFromForm(form) {
  if (!form) return;
  const d = readForm(form);
  // Preserve shared fields.
  if (d.email) state.draft.email = d.email;
  else {
    // keep existing draft email if input exists but empty? no, read actual
    state.draft.email = d.email;
  }
  state.draft.nombre = d.nombre;
  state.draft.institucion = d.institucion;
  state.draft.codigoColegio = d.codigoColegio;
  state.draft.password = d.password;
  state.draft.confirmPassword = d.confirmPassword;
  if (d.perfil === 'estudiante' || d.perfil === 'profesional') state.profile = d.perfil;
}

function showError(form, msg) {
  const el = form.querySelector('[data-err]');
  if (!el) return;
  el.textContent = msg;
  el.hidden = !msg;
}

function validateLogin(data) {
  if (!data.email) return 'Escribe tu correo electrónico o usuario.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'Escribe un correo electrónico válido.';
  if (!data.password) return 'Escribe tu contraseña.';
  return null;
}

function validateRegister(data) {
  if (!data.nombre.trim()) return 'Escribe tu nombre completo.';
  if (!data.email) return isStudent() ? 'Escribe tu correo institucional.' : 'Escribe tu correo electrónico.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return 'El correo no tiene un formato válido.';
  if (isStudent() && !data.institucion.trim()) return 'Indica tu institución.';
  if (!isStudent() && !data.codigoColegio.trim()) return 'Ingresa tu código de colegio.';
  if (!data.password) return 'Escribe una contraseña.';
  if (data.password.length < 4) return 'La contraseña debe tener al menos 4 caracteres.';
  if (!data.confirmPassword) return 'Vuelve a ingresar tu contraseña.';
  if (data.password !== data.confirmPassword) return 'Las contraseñas no coinciden.';
  return null;
}

function rerender() {
  render(containerEl);
}

export function render(container) {
  containerEl = container;
  container.innerHTML = tpl();
  initNurseCorumLogo(container);

  const form = container.querySelector('#auth-form');
  if (!form) return;

  // Cambiar login <-> registro
  container.querySelectorAll('[data-action="go-register"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncDraftFromForm(form);
      state.mode = 'register';
      state.forgotOpen = false;
      rerender();
    });
  });
  container.querySelectorAll('[data-action="go-login"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncDraftFromForm(form);
      state.mode = 'login';
      rerender();
    });
  });

  // Olvidaste tu contraseña
  container.querySelectorAll('[data-action="forgot"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      syncDraftFromForm(form);
      state.forgotOpen = !state.forgotOpen;
      rerender();
      // devolver foco al campo de correo
      const email = containerEl?.querySelector('#f-email');
      if (email) email.focus();
    });
  });

  // Mostrar/ocultar contraseña
  container.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-pass');
      const input = id ? container.querySelector('#' + CSS.escape(id)) : null;
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
      btn.innerHTML = show
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.5 5.1A11.4 11.4 0 0 1 12 4.8c6.5 0 10 7.2 10 7.2a15.6 15.6 0 0 1-3.8 4.7M6.2 6.3C2.8 8.2 1 12 1 12s3.5 7.2 10 7.2c1.8 0 3.4-.5 4.8-1.1"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>';
    });
  });

  // Selector de perfil (registro)
  form.querySelectorAll('input[name="perfil"]').forEach((input) => {
    input.addEventListener('change', () => {
      syncDraftFromForm(form);
      state.profile = input.value === 'estudiante' ? 'estudiante' : 'profesional';
      rerender();
      // Mantener contexto: enfocar el primer campo relevante.
      const target = containerEl?.querySelector('#f-email');
      if (target) target.focus();
    });
  });

  // Envío
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncDraftFromForm(form);
    const data = readForm(form);

    const err = state.mode === 'login' ? validateLogin(data) : validateRegister(data);
    if (err) {
      showError(form, err);
      return;
    }

    const submit = form.querySelector('button[type="submit"]');
    const original = submit.textContent;
    submit.disabled = true;
    submit.textContent = state.mode === 'login' ? 'Entrando…' : 'Creando cuenta…';

    let res;
    if (state.mode === 'login') {
      res = await iniciarSesion(data.email, data.password);
    } else {
      res = await crearCuenta({
        nombre: data.nombre,
        email: data.email,
        password: data.password,
        rol: state.profile,
      });

      // Guardar datos de perfil local (backend de registro no acepta estos campos).
      if (res.ok) {
        try {
          const perfil = { ...getProfile() };
          if (isStudent() && data.institucion) perfil.universidad = data.institucion;
          if (!isStudent() && data.codigoColegio) perfil.codigoColegio = data.codigoColegio;
          saveProfile(perfil);
        } catch (_) {
          /* no bloquea el registro */
        }
      }
    }

    submit.disabled = false;
    submit.textContent = original;

    if (!res.ok) {
      showError(form, res.error || 'No se pudo completar la acción.');
      return;
    }

    notify(
      state.mode === 'login'
        ? `Hola, ${res.user.nombre}!`
        : `Cuenta creada. Bienvenido, ${res.user.nombre}!`,
      'ok'
    );

    // Limpiar contraseña del borrador tras éxito.
    state.draft.password = '';
    state.draft.confirmPassword = '';
    state.draft.codigoColegio = '';
    navigate('/inicio');
  });
}


