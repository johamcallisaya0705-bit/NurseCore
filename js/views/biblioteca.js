/* ============================================
   views/biblioteca.js
   EN10 · Mi biblioteca.
   Tabs por tipo (NANDA/NIC/NOC/Vademécum/Manual),
   búsqueda, filtros (favoritos, recientes, descargas),
   detalle de entrada, descarga y creación de
   contenido propio.
   ============================================ */

import { LIBRARY_TYPES, typeLabel } from '../data/library-data.js';
import { searchLibrary, getEntry, allEntries } from '../library.js';
import {
  isFav,
  toggleFav,
  getFavs,
  getRecents,
  getDownloads,
  addDownload,
  isDownloaded,
  pushRecent,
  addCustomEntry,
} from '../store.js';
import { navigate, escapeHtml } from '../router.js';
import { notify } from '../toast.js';

const state = { tab: 'all', filter: 'all', query: '' };

export function render(container, params = {}) {
  if (params.id) {
    renderDetail(container, params.id);
  } else {
    renderList(container);
  }
}

/* ---------------- Lista ---------------- */

function visibleEntries() {
  let entries = searchLibrary(state.query, state.tab);
  if (state.filter === 'favs') {
    const favs = getFavs();
    entries = entries.filter((e) => favs.includes(e.id));
  }
  if (state.filter === 'recents') {
    const recents = getRecents();
    entries = entries.filter((e) => recents.includes(e.id));
  }
  if (state.filter === 'downloads') {
    const downloads = getDownloads();
    entries = entries.filter((e) => downloads.includes(e.id));
  }
  return entries;
}

export function renderList(container) {
  const count = allEntries().length;
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">EN10</span>
      <h1>Mi biblioteca</h1>
      <p>Diagnósticos, intervenciones, fármacos y procedimientos para consulta rápida. <strong>${count}</strong> entradas disponibles.</p>
    </div>

    <div class="lib-toolbar">
      <div class="lib-tabs">
        ${LIBRARY_TYPES.map(
          (t) => `
            <button type="button" class="lib-tab ${state.tab === t.id ? 'is-active' : ''}" data-tab="${t.id}">
              ${t.label}
            </button>`
        ).join('')}
      </div>

      <div class="lib-search">
        <svg class="app-consult__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="lib-search" type="search" placeholder="Buscar por código, título o palabra clave…" value="${escapeHtml(state.query)}" />
      </div>

      <div class="lib-filters">
        ${[
          ['all', 'Todas'],
          ['favs', 'Favoritas'],
          ['recents', 'Recientes'],
          ['downloads', 'Descargas'],
        ]
          .map(
            ([key, label]) => `
              <button type="button" class="lib-filter ${state.filter === key ? 'is-active' : ''}" data-filter="${key}">
                ${label}
              </button>`
          )
          .join('')}
      </div>

      <button type="button" class="btn btn--ghost btn--sm lib-add" data-action="add">
        + Agregar contenido
      </button>
    </div>

    <div class="lib-genre">
      <span class="lib-genre__label">${genreLabel(state.tab)}</span>
      <span class="lib-genre__count" id="lib-count"></span>
    </div>

    <div class="lib-results" id="lib-results"></div>
  `;

  container.querySelectorAll('.lib-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.tab = tab.dataset.tab;
      state.query = '';
      renderList(container);
    });
  });

  container.querySelectorAll('.lib-filter').forEach((f) => {
    f.addEventListener('click', () => {
      state.filter = f.dataset.filter;
      renderList(container);
    });
  });

  const input = container.querySelector('#lib-search');
  input.addEventListener('input', () => {
    state.query = input.value;
    renderResults(container);
  });

  container.querySelector('[data-action="add"]').addEventListener('click', () => {
    renderAddForm(container);
  });

  renderResults(container);
}

function genreLabel(tab) {
  const map = {
    all: 'Todo el material',
    nanda: 'Diagnósticos NANDA',
    nic: 'Intervenciones NIC',
    noc: 'Resultados NOC',
    vademecum: 'Vademécum',
    manual: 'Manual de procedimientos',
  };
  return map[tab] || tab;
}

function renderResults(container) {
  const resultsEl = container.querySelector('#lib-results');
  const countEl = container.querySelector('#lib-count');
  const entries = visibleEntries();
  countEl.textContent = `${entries.length} resultado${entries.length === 1 ? '' : 's'}`;

  if (!entries.length) {
    resultsEl.innerHTML = `
      <div class="lib-empty">
        <p>No hay entradas que coincidan con esta vista.</p>
        <p class="muted">Prueba con otro filtro o buscando otra palabra.</p>
      </div>
    `;
    return;
  }

  resultsEl.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'lib-grid';
  resultsEl.appendChild(grid);

  entries.forEach((entry) => {
    grid.appendChild(card(entry));
  });
}

function card(entry) {
  const el = document.createElement('a');
  el.className = `lib-card lib-card--${entry.type}`;
  el.href = `#/biblioteca/ver/${entry.id}`;
  el.innerHTML = `
    <div class="lib-card__top">
      <span class="lib-card__badge">${escapeHtml(entry.code || typeLabel(entry.type))}</span>
      ${isFav(entry.id) ? starIcon() : ''}
    </div>
    <h3>${escapeHtml(entry.title)}</h3>
    <p>${escapeHtml(cardPreview(entry))}</p>
    <span class="lib-card__type">${typeLabel(entry.type)}</span>
  `;
  return el;
}

function cardPreview(entry) {
  if (Array.isArray(entry.sections) && entry.sections.length) {
    return entry.sections[0].p.slice(0, 130) + (entry.sections[0].p.length > 130 ? '…' : '');
  }
  return '';
}

/* ---------------- Detalle ---------------- */

function renderDetail(container, id) {
  const entry = getEntry(id);
  if (!entry) {
    container.innerHTML = `
      <div class="view-head"><h1>Entrada no encontrada</h1></div>
      <a href="#/biblioteca" class="btn btn--ghost">← Volver a la biblioteca</a>
    `;
    return;
  }

  pushRecent(entry.id);
  const fav = isFav(entry.id);
  const dl = isDownloaded(entry.id);

  container.innerHTML = `
    <div class="detail">
      <div class="detail__head">
        <a href="#/biblioteca" class="btn btn--ghost btn--sm">← Biblioteca</a>
        <span class="lib-card__type">${typeLabel(entry.type)}</span>
      </div>

      <div class="detail__hero lib-card--${entry.type}">
        <div class="detail__hero-code">${escapeHtml(entry.code)}</div>
        <h1>${escapeHtml(entry.title)}</h1>
        ${entry.tags && entry.tags.length ? `<div class="detail__tags">${entry.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join('')}</div>` : ''}
      </div>

      <div class="detail__actions">
        <button type="button" class="btn ${fav ? 'btn--warm' : 'btn--ghost'}" data-action="fav">
          ${fav ? '★ Favorito' : '☆ Guardar en favoritos'}
        </button>
        <button type="button" class="btn ${dl ? 'btn--ghost' : 'btn--primary'}" data-action="download">
          ${dl ? '✓ Descargado' : '⬇ Descargar'}
        </button>
        <a href="${googleHref(entry)}" target="_blank" rel="noopener" class="btn btn--ghost">
          Buscar en Google
        </a>
        ${entry.custom ? `<button type="button" class="btn btn--danger-ghost" data-action="remove">Eliminar entrada</button>` : ''}
      </div>

      <div class="detail__body">
        ${entry.meta && entry.meta.length ? metaTable(entry.meta) : ''}
        ${(entry.sections || []).map((s) => sectionBlock(s)).join('')}
      </div>
    </div>
  `;

  const favBtn = container.querySelector('[data-action="fav"]');
  if (favBtn) {
    favBtn.addEventListener('click', () => {
      toggleFav(entry.id);
      renderDetail(container, entry.id);
    });
  }

  const dlBtn = container.querySelector('[data-action="download"]');
  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      downloadEntry(entry);
      renderDetail(container, entry.id);
    });
  }

  const removeBtn = container.querySelector('[data-action="remove"]');
  if (removeBtn && entry.custom) {
    removeBtn.addEventListener('click', () => {
      removeCustom(entry.id);
      notify('Entrada eliminada.', 'info');
      navigate('/biblioteca');
    });
  }
}

function metaTable(meta) {
  return `
    <table class="detail__meta">
      ${meta.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join('')}
    </table>
  `;
}

function sectionBlock(s) {
  return `
    <section class="detail__section">
      ${s.h ? `<h2>${escapeHtml(s.h)}</h2>` : ''}
      <p>${escapeHtml(s.p)}</p>
    </section>
  `;
}

function googleHref(entry) {
  const q = `${entry.title} ${entry.type === 'vademecum' ? 'ficha técnica enfermería' : ''} enfermería`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

function starIcon() {
  return `<svg class="lib-card__star" viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3 1.1-6.5L2.6 9.3l6.5-.9L12 2.5z"/></svg>`;
}

function downloadEntry(entry) {
  const lines = [];
  lines.push(`# ${entry.title}`);
  lines.push(`Tipo: ${typeLabel(entry.type)} · Código: ${entry.code}`);
  lines.push('');
  if (entry.tags && entry.tags.length) lines.push(`Etiquetas: ${entry.tags.map((t) => `#${t}`).join(' ')}`);
  lines.push('');
  if (entry.meta && entry.meta.length) {
    entry.meta.forEach(([k, v]) => lines.push(`- **${k}:** ${v}`));
    lines.push('');
  }
  (entry.sections || []).forEach((s) => {
    lines.push(`## ${s.h || ''}`);
    lines.push('');
    lines.push(s.p);
    lines.push('');
  });
  lines.push('---');
  lines.push('Generado con NurseCore.');

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nursecore-${entry.id}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);

  addDownload(entry.id);
  notify('Descargado como archivo .md', 'ok');
}

/* ---------------- Contenido propio ---------------- */

function renderAddForm(container) {
  container.innerHTML = `
    <div class="view-head">
      <a href="#/biblioteca" class="btn btn--ghost btn--sm">← Biblioteca</a>
      <h1>Agregar contenido propio</h1>
      <p>Suma diagnósticos, fármacos o procedimientos que usas en tu día a día. Se guardan en tu dispositivo y se suman a la biblioteca.</p>
    </div>

    <form class="lib-form" id="custom-form" novalidate>
      <div class="field">
        <label for="ce-type">Tipo</label>
        <select id="ce-type" name="type">
          ${['nanda', 'nic', 'noc', 'vademecum', 'manual']
            .map((t) => `<option value="${t}">${typeLabel(t)}</option>`)
            .join('')}
        </select>
      </div>

      <div class="field">
        <label for="ce-code">Código / referencia</label>
        <input id="ce-code" name="code" type="text" placeholder="Ej. 00123 o Amoxicilina/Antibiótico" />
      </div>

      <div class="field">
        <label for="ce-title">Título</label>
        <input id="ce-title" name="title" type="text" placeholder="Ej. Riesgo de caídas" />
      </div>

      <div class="field">
        <label for="ce-tags">Etiquetas <small>(separadas por coma)</small></label>
        <input id="ce-tags" name="tags" type="text" placeholder="caídas, riesgo, seguridad" />
      </div>

      <div class="field">
        <label for="ce-sections">Contenido</label>
        <p class="muted">Usa líneas que empiecen con <code>## </code> para títulos de sección.</p>
        <textarea id="ce-sections" name="sections" rows="8" placeholder="## Definición&#10;Texto de la definición…&#10;&#10;## Factores de riesgo&#10;Más contenido…"></textarea>
      </div>

      <p class="auth__error" data-err hidden></p>

      <div class="lib-form__actions">
        <button type="submit" class="btn btn--primary">Guardar entrada</button>
        <a href="#/biblioteca" class="btn btn--ghost">Cancelar</a>
      </div>
    </form>
  `;

  const form = container.querySelector('#custom-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errEl = form.querySelector('[data-err]');
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const code = String(fd.get('code') || '').trim();
    const type = String(fd.get('type') || 'nanda');
    const tags = String(fd.get('tags') || '')
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    const sections = parseSections(String(fd.get('sections') || ''));

    if (!title) {
      errEl.textContent = 'Escribe un título para la entrada.';
      errEl.hidden = false;
      return;
    }
    if (!sections.length) {
      errEl.textContent = 'Agrega al menos un bloque de contenido.';
      errEl.hidden = false;
      return;
    }

    const entry = addCustomEntry({ type, code: code || typeLabel(type), title, tags, sections });
    notify('Entrada agregada a tu biblioteca.', 'ok');
    navigate(`/biblioteca/ver/${entry.id}`);
  });
}

function parseSections(raw) {
  const blocks = [];
  let current = { h: '', p: [] };
  const flush = () => {
    if (current.p.length) blocks.push({ h: current.h, p: current.p.join('\n') });
    current = { h: '', p: [] };
  };
  raw.split('\n').forEach((line) => {
    const m = line.match(/^##\s+(.*)$/);
    if (m) {
      flush();
      current.h = m[1].trim();
    } else if (line.trim()) {
      current.p.push(line);
    }
  });
  flush();
  return blocks;
}

function removeCustom(id) {
  const custom = JSON.parse(localStorage.getItem('nc_library_custom') || '[]');
  localStorage.setItem('nc_library_custom', JSON.stringify(custom.filter((c) => c.id !== id)));
}