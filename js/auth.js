/* ============================================
   auth.js
   Lógica de registro / inicio de sesión.
   Nota: el hash de contraseña usa SubtleCrypto
   (SHA-256) solo para no guardar texto plano en
   este prototipo. No reemplaza un backend real
   con salt + bcrypt/argon2 para producción.
   ============================================ */

const Validate = {
  nombre(v) {
    return v.trim().length >= 3 ? null : "Ingresa tu nombre completo.";
  },
  celular(v) {
    const digits = v.replace(/\D/g, "");
    return /^9\d{8}$/.test(digits) ? null : "Celular peruano válido: 9 dígitos, empieza con 9.";
  },
  correo(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : "Correo electrónico no válido.";
  },
  password(v) {
    if (v.length < 8) return "Mínimo 8 caracteres.";
    if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return "Combina letras y números.";
    return null;
  },
  passwordMatch(v, original) {
    return v === original ? null : "Las contraseñas no coinciden.";
  },
};

async function hashPassword(plain) {
  const encoded = new TextEncoder().encode(plain);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function showBanner(el, message, type) {
  el.textContent = message;
  el.className = `banner show banner-${type}`;
}

function setFieldError(fieldEl, message) {
  const errorEl = fieldEl.querySelector(".field-error");
  const input = fieldEl.querySelector("input");
  if (errorEl) errorEl.textContent = message || "";
  if (input) input.dataset.touched = "true";
}

// ---------------- Registro ----------------
function initRegisterForm() {
  const form = document.getElementById("register-form");
  if (!form) return;

  const banner = document.getElementById("form-banner");
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    banner.classList.remove("show");

    const nombre = form.nombre.value;
    const celular = form.celular.value;
    const correo = form.correo.value;
    const password = form.password.value;
    const password2 = form.password2.value;

    const errors = {
      nombre: Validate.nombre(nombre),
      celular: Validate.celular(celular),
      correo: Validate.correo(correo),
      password: Validate.password(password),
      password2: Validate.passwordMatch(password2, password),
    };

    Object.entries(errors).forEach(([field, msg]) => {
      const wrap = form.querySelector(`[data-field="${field}"]`);
      if (wrap) setFieldError(wrap, msg);
    });

    if (Object.values(errors).some(Boolean)) return;

    if (Storage.findUserByEmail(correo)) {
      showBanner(banner, "Ya existe una cuenta registrada con ese correo.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Creando cuenta…";

    const passwordHash = await hashPassword(password);
    const user = {
      id: crypto.randomUUID(),
      nombre: nombre.trim(),
      celular: celular.replace(/\D/g, ""),
      correo: correo.trim().toLowerCase(),
      passwordHash,
      creado: Date.now(),
    };

    Storage.addUser(user);
    Storage.setSession(user.id);
    window.location.href = "dashboard.html";
  });
}

// ---------------- Login ----------------
function initLoginForm() {
  const form = document.getElementById("login-form");
  if (!form) return;

  const banner = document.getElementById("form-banner");
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    banner.classList.remove("show");

    const correo = form.correo.value;
    const password = form.password.value;

    const correoError = Validate.correo(correo);
    const wrap = form.querySelector('[data-field="correo"]');
    if (wrap) setFieldError(wrap, correoError);
    if (correoError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Ingresando…";

    const user = Storage.findUserByEmail(correo);
    const passwordHash = await hashPassword(password);

    if (!user || user.passwordHash !== passwordHash) {
      showBanner(banner, "Correo o contraseña incorrectos.", "error");
      submitBtn.disabled = false;
      submitBtn.textContent = "Ingresar";
      return;
    }

    Storage.setSession(user.id);
    window.location.href = "dashboard.html";
  });
}

// ---------------- Guard de sesión ----------------
function requireSession() {
  const user = Storage.getCurrentUser();
  if (!user) {
    window.location.href = "index.html";
    return null;
  }
  return user;
}

function logout() {
  Storage.clearSession();
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  initRegisterForm();
  initLoginForm();
});
