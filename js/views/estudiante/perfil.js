/* ============================================
   views/estudiante/perfil.js
   Mi Perfil Académico:
   - Datos personales y académicos
   - Foto de perfil (carga local)
   ============================================ */

import { currentUser, getProfile, saveProfile } from '../../store.js';
import { renombrarCuenta } from '../../sync.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

export function render(container) {
  const user = currentUser();
  if (!user) return;

  const perfil = getProfile();
  const foto = perfil.foto || '';

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Mi Perfil Académico</span>
      <h1>Perfil académico</h1>
      <p>La documentación de tu identidad dentro de NurseCore.</p>
    </div>

    <div class="perfil-layout">
      <div class="stu-panel">
        <h2 class="h2-inline">Datos</h2>
        <form id="perfil-form">
          <div class="field">
            <label for="pf-nombre">Nombres</label>
            <input id="pf-nombre" name="nombre" type="text" required value="${escapeHtml(user.nombre)}" />
          </div>
          <div class="field-row">
            <div class="field">
              <label for="pf-universidad">Universidad</label>
              <input id="pf-universidad" name="universidad" type="text" value="${escapeHtml(perfil.universidad)}" placeholder="Ej. Universidad Nacional" />
            </div>
            <div class="field">
              <label for="pf-semestre">Semestre</label>
              <input id="pf-semestre" name="semestre" type="text" value="${escapeHtml(perfil.semestre)}" placeholder="Ej. 5.º" />
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="pf-docente">Docente supervisor</label>
              <input id="pf-docente" name="docente" type="text" value="${escapeHtml(perfil.docente)}" placeholder="Nombre de tu docente" />
            </div>
            <div class="field">
              <label for="pf-codigo">Identificador / código</label>
              <input id="pf-codigo" name="codigo" type="text" value="${escapeHtml(perfil.codigo)}" placeholder="Ej. 2024-12345" />
            </div>
          </div>
          <div class="field">
            <label for="pf-email">Correo (cuenta)</label>
            <input type="text" value="${escapeHtml(user.email)}" disabled />
          </div>
          <div class="lib-form__actions">
            <button type="submit" class="btn btn--primary">Guardar perfil</button>
          </div>
        </form>
      </div>

      <div class="stu-panel">
        <h2 class="h2-inline">Foto de perfil</h2>
        <div class="perfil-foto">
          ${
            foto
              ? `<img src="${foto}" alt="Foto de perfil" />`
              : `<span class="perfil-foto__placeholder">${escapeHtml(user.nombre.trim().charAt(0).toUpperCase() || '?')}</span>`
          }
        </div>
        <div class="field">
          <label for="pf-foto">Subir foto <small>(JPG o PNG)</small></label>
          <input id="pf-foto" name="foto" type="file" accept="image/*" />
        </div>
        ${
          foto
            ? '<p class="stu-hint">La imagen se guarda localmente en tu navegador.</p>'
            : '<p class="stu-hint">Sin foto por ahora. Elige una y guarda el perfil.</p>'
        }
      </div>
    </div>
  `;

  let fotoData = foto;

  container.querySelector('#pf-foto').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      fotoData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });

  container.querySelector('#perfil-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const nombre = String(data.get('nombre') || '').trim();
    if (fotoData && !fotoData.startsWith('data:image')) {
      notify('Formato de foto no válido.', 'error');
      return;
    }
    saveProfile({
      universidad: String(data.get('universidad') || '').trim(),
      semestre: String(data.get('semestre') || '').trim(),
      docente: String(data.get('docente') || '').trim(),
      codigo: String(data.get('codigo') || '').trim(),
      foto: fotoData,
    });
    if (nombre && nombre !== user.nombre) renombrarCuenta(nombre);
    notify('Perfil actualizado.', 'ok');
    render(container);
  });
}