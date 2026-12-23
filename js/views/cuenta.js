/* ============================================
   views/cuenta.js
   Mi cuenta (Estudiante / Profesional)
   - Foto de perfil (subir o crear avatar local)
   - Datos de cuenta con reglas de edición
   ============================================ */

import { currentUser, getProfile, saveProfile, canEditName, markNameEdited } from '../store.js';
import { renombrarCuenta } from '../sync.js';
import { escapeHtml, forceShellRefresh, render as renderApp } from '../router.js';
import { notify } from '../toast.js';

const AVATAR_COLORS = ['#167d82', '#3D5A99', '#A64A5A', '#3E7D5A', '#B07818', '#6D45A5', '#4C5B65', '#0E7F79'];

function isStudent(user) { return user?.rol === 'estudiante'; }

function makeAvatarDataUrl(name, color) {
  const initial = (String(name || '?').trim().charAt(0) || '?').toUpperCase();
  const bg = AVATAR_COLORS.includes(color) ? color : AVATAR_COLORS[0];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + bg + '" stop-opacity="0.95"/><stop offset="100%" stop-color="' + bg + '" stop-opacity="0.65"/></linearGradient></defs>' +
    '<rect width="96" height="96" rx="48" fill="url(#g)"/>' +
    '<text x="48" y="54" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="38" font-weight="600" fill="#ffffff">' + initial + '</text>' +
    '</svg>';
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

export function render(container) {
  const user = currentUser();
  if (!user) return;
  const perfil = getProfile();
  const student = isStudent(user);
  const nombreLocked = !!perfil.nombreBloqueado;
  const codigoUsuario = perfil.codigoUsuario || perfil.codigo || '—';
  const foto = perfil.foto || '';
  const correoInstitucional = perfil.correoInstitucional || (student ? user.email : '');
  const correoPersonal = perfil.correoPersonal || (!student ? user.email : '');

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Mi cuenta</span>
      <h1>${student ? 'Perfil estudiante' : 'Perfil profesional'}</h1>
      <p>Administra tu información personal y la seguridad de tu cuenta.</p>
    </div>

    <div class="account-layout">
      <section class="stu-panel account-photo">
        <h2 class="h2-inline">Foto de perfil</h2>
        <div class="account-photo__preview" id="acc-photo-preview">
          ${foto
            ? '<img src="' + escapeHtml(foto) + '" alt="Foto de perfil" />'
            : '<span class="account-photo__placeholder">' + escapeHtml((user.nombre || '?').trim().charAt(0).toUpperCase() || '?') + '</span>'}
        </div>
        <p class="stu-hint">Se muestra en tu perfil y en la barra superior.</p>
        <div class="account-photo__actions">
          <label class="btn btn--ghost btn--sm account-upload-btn">
            Subir una foto
            <input type="file" id="acc-foto-input" accept="image/png,image/jpeg,image/webp" hidden />
          </label>
          <button type="button" class="btn btn--ghost btn--sm" id="acc-avatar-toggle">Crear tu avatar</button>
        </div>
        <div class="account-avatar-maker" id="acc-avatar-maker" hidden>
          <p class="stu-hint">Elige un color para tu avatar (se genera localmente con tu inicial).</p>
          <div class="account-avatar-colors" id="acc-avatar-colors">
            ${AVATAR_COLORS.map((c, i) => '<button type="button" class="account-avatar-color" data-avatar-color="' + c + '" style="--av:' + c + '" aria-label="Color ' + (i + 1) + '"></button>').join('')}
          </div>
          <button type="button" class="btn btn--primary btn--sm" id="acc-avatar-apply">Usar este avatar</button>
        </div>
        <p class="stu-hint" id="acc-photo-note">${foto ? 'Imagen guardada localmente en este navegador.' : 'Aún no tienes foto. Puedes subir una o crear un avatar.'}</p>
      </section>

      <section class="stu-panel account-info">
        <h2 class="h2-inline">Mi información</h2>
        <form id="account-form" novalidate>
          <div class="field">
            <label for="acc-nombre">${student ? 'Mi nombre' : 'Nombre completo'}</label>
            <input id="acc-nombre" name="nombre" type="text" value="${escapeHtml(user.nombre)}" ${nombreLocked ? 'disabled' : ''} />
            <p class="field__hint ${nombreLocked ? 'field__hint--warn' : ''}">
              ${nombreLocked
                ? 'Este nombre ya fue editado una vez y no puede modificarse nuevamente.'
                : 'Puedes editar tu nombre <strong>una sola vez</strong>. Después de guardarlo, quedará bloqueado.'}
            </p>
          </div>

          <div class="field">
            <label for="acc-correo">${student ? 'Correo institucional' : 'Correo personal'}</label>
            <input id="acc-correo" name="correo" type="email" value="${escapeHtml(student ? correoInstitucional : correoPersonal)}" placeholder="${student ? 'tu@institucion.edu.pe' : 'tu@correo.com'}" />
            <p class="field__hint">${student ? 'Si cambias tu centro de estudios/institución, deberás adjuntar un documento válido que respalde el cambio.' : 'Puedes actualizar tu correo personal.'}</p>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="acc-telefono">Teléfono</label>
              <input id="acc-telefono" name="telefono" type="tel" value="${escapeHtml(perfil.telefono || '')}" placeholder="Ej. +51 999 999 999" />
            </div>
            <div class="field">
              <label for="acc-fecha-nacimiento">Fecha de Nacimiento</label>
              <input id="acc-fecha-nacimiento" name="fechaNacimiento" type="date" value="${escapeHtml(perfil.fechaNacimiento || '')}" />
            </div>
          </div>

          ${student ? `
          <div class="field-row">
            <div class="field">
              <label for="acc-universidad">Universidad</label>
              <input id="acc-universidad" name="universidad" type="text" value="${escapeHtml(perfil.universidad || '')}" placeholder="Ej. Universidad Nacional" />
            </div>
            <div class="field">
              <label for="acc-semestre">Semestre</label>
              <input id="acc-semestre" name="semestre" type="text" value="${escapeHtml(perfil.semestre || '')}" placeholder="Ej. 5to" />
            </div>
          </div>
          <div class="field" id="acc-doc-wrap" ${perfil.institucionCambioDoc ? '' : 'hidden'}>
            <label for="acc-doc">Documento que respalda el cambio de institución</label>
            <input id="acc-doc" name="docInstitucion" type="file" accept=".pdf,image/*,.jpg,.jpeg,.png,.webp" />
            <p class="field__hint" id="acc-doc-hint">${perfil.institucionCambioDoc ? 'Documento cargado: <strong>' + escapeHtml(perfil.institucionCambioDoc.nombre || 'archivo') + '</strong>. Puedes reemplazarlo si cambiaste de institución.' : 'Adjunta un documento válido si cambias de centro de estudios/institución.'}</p>
          </div>
          ` : ''}

          <div class="field">
            <label for="acc-codigo-usuario">Código de usuario</label>
            <input id="acc-codigo-usuario" type="text" value="${escapeHtml(codigoUsuario)}" disabled />
            <p class="field__hint field__hint--warn"><strong>No compartas este código.</strong> Sirve para pagos y recuperación de contraseña.</p>
          </div>

          ${!student ? `
          <div class="field">
            <label for="acc-codigo-colegio">Código de colegio</label>
            <input id="acc-codigo-colegio" type="text" value="${escapeHtml(perfil.codigoColegio || 'No registrado')}" disabled />
            <p class="field__hint">Este código no es modificable. Si necesitas actualizarlo, contacta al soporte (pendiente de flujo con servidor).</p>
          </div>
          ` : ''}

          <p class="auth__error" data-acc-err hidden></p>

          <div class="lib-form__actions">
            <button type="submit" class="btn btn--primary">Guardar</button>
          </div>
        </form>
      </section>
    </div>
  `;

  let fotoData = foto;
  let avatarColor = AVATAR_COLORS[0];
  let institucionDoc = perfil.institucionCambioDoc || null;
  const originalUniversidad = String(perfil.universidad || '').trim();

  const preview = container.querySelector('#acc-photo-preview');
  const note = container.querySelector('#acc-photo-note');
  function setPreview(src) {
    fotoData = src || '';
    if (src) preview.innerHTML = '<img src="' + escapeHtml(src) + '" alt="Foto de perfil" />';
    else preview.innerHTML = '<span class="account-photo__placeholder">' + escapeHtml((currentUser()?.nombre || '?').trim().charAt(0).toUpperCase() || '?') + '</span>';
    note.textContent = src ? 'Imagen lista para guardarse (almacenamiento local).' : 'Aún no tienes foto. Puedes subir una o crear un avatar.';
  }

  container.querySelector('#acc-foto-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { notify('Selecciona una imagen válida.', 'error'); return; }
    if (file.size > 2 * 1024 * 1024) { notify('La imagen debe pesar máximo 2 MB.', 'error'); return; }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setPreview(dataUrl);
    } catch (err) { notify('No se pudo cargar la imagen.', 'error'); }
  });

  const maker = container.querySelector('#acc-avatar-maker');
  container.querySelector('#acc-avatar-toggle').addEventListener('click', () => {
    maker.hidden = !maker.hidden;
  });
  container.querySelectorAll('[data-avatar-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      avatarColor = btn.getAttribute('data-avatar-color') || AVATAR_COLORS[0];
      container.querySelectorAll('[data-avatar-color]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const url = makeAvatarDataUrl(currentUser()?.nombre || 'N', avatarColor);
      setPreview(url);
    });
  });
  container.querySelector('#acc-avatar-apply').addEventListener('click', () => {
    const url = makeAvatarDataUrl(container.querySelector('#acc-nombre')?.value || currentUser()?.nombre || 'N', avatarColor);
    setPreview(url);
    maker.hidden = true;
    notify('Avatar listo. Guarda para aplicar los cambios.', 'ok');
  });

  const uniInput = container.querySelector('#acc-universidad');
  const docWrap = container.querySelector('#acc-doc-wrap');
  const docInput = container.querySelector('#acc-doc');
  const docHint = container.querySelector('#acc-doc-hint');
  function syncDocVisibility() {
    if (!uniInput || !docWrap) return;
    const changed = String(uniInput.value || '').trim() !== originalUniversidad && String(uniInput.value || '').trim() !== '';
    docWrap.hidden = !changed && !institucionDoc;
    if (docHint) docHint.innerHTML = changed
      ? 'Cambiaste tu universidad/centro de estudios. Adjunta un <strong>documento válido</strong> que respalde el cambio para poder guardarlo.'
      : (institucionDoc ? 'Documento cargado: <strong>' + escapeHtml(institucionDoc.nombre || 'archivo') + '</strong>.' : 'Adjunta un documento válido si cambias de centro de estudios/institución.');
  }
  if (uniInput) {
    uniInput.addEventListener('input', syncDocVisibility);
    syncDocVisibility();
  }
  if (docInput) {
    docInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 3 * 1024 * 1024) { notify('El documento debe pesar máximo 3 MB.', 'error'); docInput.value = ''; return; }
      let dataUrl = '';
      try { dataUrl = await readFileAsDataUrl(file); } catch (_) { dataUrl = ''; }
      institucionDoc = { nombre: file.name, tipo: file.type || 'archivo', tamano: file.size, fecha: new Date().toISOString(), dataUrl };
      notify('Documento adjuntado localmente. Queda pendiente la verificación en servidor.', 'info');
      syncDocVisibility();
    });
  }

  const form = container.querySelector('#account-form');
  const errEl = container.querySelector('[data-acc-err]');
  const showErr = (msg) => { errEl.textContent = msg || ''; errEl.hidden = !msg; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showErr('');
    const fd = new FormData(form);
    const nombre = String(fd.get('nombre') || '').trim();
    const correo = String(fd.get('correo') || '').trim();
    const telefono = String(fd.get('telefono') || '').trim();
    const fechaNacimiento = String(fd.get('fechaNacimiento') || '').trim();
    const universidad = String(fd.get('universidad') || '').trim();
    const semestre = String(fd.get('semestre') || '').trim();

    if (!nombre) return showErr('El nombre no puede estar vacío.');
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return showErr('Ingresa un correo válido.');
    if (student && !universidad) return showErr('La universidad es obligatoria.');

    if (student) {
      const uniChanged = universidad !== originalUniversidad;
      if (uniChanged && !institucionDoc) {
        return showErr('Para cambiar de centro de estudios/institución debes adjuntar un documento válido que respalde el cambio.');
      }
    }

    const current = currentUser();
    const nameChanged = nombre !== current.nombre;
    if (nameChanged && !canEditName()) {
      return showErr('Tu nombre ya fue editado una vez y no puede modificarse nuevamente.');
    }

    if (nameChanged) {
      const res = await renombrarCuenta(nombre);
      if (!res || res.ok === false) return showErr((res && res.error) || 'No se pudo actualizar el nombre.');
      markNameEdited();
    }

    const prev = getProfile();
    const patch = {
      foto: fotoData,
      telefono,
      fechaNacimiento,
      codigoUsuario: prev.codigoUsuario || codigoUsuario,
      codigoColegio: prev.codigoColegio || '',
    };
    if (student) {
      patch.correoInstitucional = correo;
      patch.universidad = universidad;
      patch.semestre = semestre;
      if (universidad !== originalUniversidad && institucionDoc) {
        patch.institucionCambioDoc = { nombre: institucionDoc.nombre, tipo: institucionDoc.tipo, tamano: institucionDoc.tamano, fecha: institucionDoc.fecha, dataUrl: institucionDoc.dataUrl || null };
      } else {
        patch.institucionCambioDoc = prev.institucionCambioDoc || null;
      }
    } else {
      patch.correoPersonal = correo;
      // keep student fields as-is
      patch.correoInstitucional = prev.correoInstitucional || '';
      patch.universidad = prev.universidad || '';
      patch.semestre = prev.semestre || '';
    }

    const history = Array.isArray(prev.historialCuenta) ? prev.historialCuenta.slice() : [];
    history.unshift({ id: 'hist_' + Date.now(), fecha: new Date().toISOString(), tipo: 'perfil', detalle: nameChanged ? 'Se actualizó nombre y datos de cuenta.' : 'Se guardaron cambios de Mi cuenta.' });
    patch.historialCuenta = history.slice(0, 50);

    saveProfile(patch);
    notify('Cambios guardados.', 'ok');
    forceShellRefresh();
    renderApp();
  });
}
