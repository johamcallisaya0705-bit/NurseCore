/* ============================================
   views/biblioteca.js
   Biblioteca unificada: reúne "Mi biblioteca",
   "Guías" y "Farmacología" en una sola vista con
   buscador y pestañas
   Todo · Guías · Farmacología · Favoritos · Descargar.
   ============================================ */

import { typeLabel } from '../data/library-data.js';
import { getEntry, searchLibrary, matchesQuery } from '../library.js';
import {
  isFav,
  toggleFav,
  getFavs,
  getDownloads,
  addDownload,
  isDownloaded,
  pushRecent,
  addCustomEntry,
  deleteCustomEntry,
} from '../store.js';
import { navigate, escapeHtml } from '../router.js';
import { notify } from '../toast.js';

const TABS = [
  { id: 'todo', label: 'Todo' },
  { id: 'nanda', label: 'NANDA' },
  { id: 'nic', label: 'NIC' },
  { id: 'noc', label: 'NOC' },
  { id: 'guias', label: 'Guías' },
  { id: 'farmacologia', label: 'Farmacología' },
  { id: 'terminologia', label: 'Terminología y abreviatura' },
  { id: 'codigo-deontologico', label: 'Código Ético y Deontología' },
  { id: 'favoritos', label: '★ Favoritos' },
  { id: 'descargar', label: '↓ Descargar' },
];

const TAB_TYPE = {
  nanda: 'nanda',
  nic: 'nic',
  noc: 'noc',
  guias: 'manual',
  farmacologia: 'vademecum',
  terminologia: 'terminologia',
  'codigo-deontologico': 'deontologia',
};

const VIDEOS = [
  { titulo: 'Lavado de manos quirúrgico', tema: 'Bioseguridad', q: 'lavado de manos quirúrgico enfermería técnica' },
  { titulo: 'Toma de signos vitales correcta', tema: 'Valoración', q: 'toma de signos vitales enfermería temperatura pulso respiración presión' },
  { titulo: 'Administración segura de medicamentos', tema: 'Farmacología', q: 'regla de los 5 correctos administración de medicamentos enfermería' },
  { titulo: 'Cateterismo urinario femenino', tema: 'Procedimiento invasivo', q: 'sondaje vesical femenino técnica enfermería' },
  { titulo: 'Vendaje de miembros inferiores', tema: 'Cuidados', q: 'técnica de vendaje miembro inferior enfermería' },
  { titulo: 'RCP básico en adulto', tema: 'Emergencia', q: 'reanimación cardiopulmonar básico adulto RCP' },
];

const GRUPOS = [
  { id: 'analgesicos', nombre: 'Analgésicos y antitérmicos', keywords: ['paracetamol', 'ibuprofeno', 'analgesico', 'antipiretico', 'dolor', 'fiebre', 'aines'] },
  { id: 'antibioticos', nombre: 'Antibióticos', keywords: ['antibiotico', 'penicilina', 'amoxicilina', 'infeccion', 'bacteria'] },
  { id: 'gastro', nombre: 'Gastroprotección y digestivo', keywords: ['gastritis', 'reflujo', 'ulcera', 'protector', 'proteccion gastrica', 'inhibidor de bomba'] },
  { id: 'respiratorio', nombre: 'Respiratorio y broncodilatadores', keywords: ['asma', 'broncodilatador', 'sibilancia', 'epoc', 'inhalato', 'broncoespasmo'] },
  { id: 'carbio', nombre: 'Cardiovascular e hipertensión', keywords: ['hipertension', 'presion arterial', 'ara ii', 'antihipertensivo', 'corazon', 'cardio'] },
  { id: 'diabetes', nombre: 'Diabetes y antidiabéticos', keywords: ['diabetes', 'glucosa', 'antidiabetico', 'insulina', 'metformina'] },
];

const state = { tab: 'todo', query: '', grupo: 'todos', ambito: 'adulto', agregando: false };

export function render(container, params = {}) {
  if (params && params.id) {
    renderDetail(container, params.id);
    return;
  }
  renderList(container);
}

/* ---------------- Grupo terapéutico ---------------- */

function grupoDe(entry) {
  const hay = `${entry.title} ${entry.code} ${(entry.tags || []).join(' ')}`.toLowerCase();
  const g = GRUPOS.find((c) => c.keywords.some((k) => hay.includes(k)));
  return g ? g.id : 'otros';
}

function metaOf(entry, key) {
  const row = (entry.meta || []).find(([k]) => k.toLowerCase().includes(key));
  return row ? row[1] : '';
}

/* ---------------- Lista ---------------- */

function entriesForTab() {
  const type = TAB_TYPE[state.tab];
  if (state.tab === 'favoritos' || state.tab === 'descargar') {
    const ids = state.tab === 'favoritos' ? getFavs() : getDownloads();
    return ids.map(getEntry).filter(Boolean).filter((e) => matchesQuery(e, state.query));
  }
  return searchLibrary(state.query, type || 'all');
}

function cardHtml(e) {
  const preview = (e.sections?.[0]?.p || '').slice(0, 130);
  return `
    <article class="lib-card lib-card--${e.type}">
      <div class="lib-card__top">
        <span class="lib-card__badge">${escapeHtml(e.code || typeLabel(e.type))}</span>
        <span class="lib-card__actions">
          <button type="button" class="lib-card__star" data-fav="${escapeHtml(e.id)}" aria-pressed="${isFav(e.id)}" title="Favorito">
            ${isFav(e.id) ? '★' : '☆'}
          </button>
          <button type="button" class="lib-card__dl" data-dl="${escapeHtml(e.id)}" aria-pressed="${isDownloaded(e.id)}" title="Guardar en descargas">
            ${isDownloaded(e.id) ? '✓' : '↧'}
          </button>
        </span>
      </div>
      <h3><a href="#/biblioteca/ver/${e.id}">${escapeHtml(e.title)}</a></h3>
      <p>${escapeHtml(preview)}${preview.length >= 130 ? '…' : ''}</p>
      <div class="lib-card__foot">
        <span class="lib-card__type">${escapeHtml(typeLabel(e.type))}</span>
        <a class="stu-inline-link" href="#/biblioteca/ver/${e.id}">Abrir →</a>
      </div>
    </article>`;
}

function fichaHtml(e) {
  const clave = state.ambito === 'pediatrico' ? 'pedi' : 'adulto';
  const dosis = metaOf(e, clave);
  return `
    <div class="ficha">
      <h4>${escapeHtml(e.title)}</h4>
      <span class="ficha__sub">${escapeHtml(e.code || '')}</span>
      <p class="ficha__dosis${dosis ? '' : ' faded'}">${escapeHtml(dosis || `Sin dosis para ${state.ambito}.`)}</p>
      <p class="ficha__meta">${escapeHtml((e.meta?.[0]?.[1] || '').slice(0, 90))}</p>
      <a class="stu-inline-link" href="#/biblioteca/ver/${e.id}">Ficha completa →</a>
    </div>`;
}

function genreLabel() {
  if (state.tab === 'favoritos') return '★ Tus favoritos';
  if (state.tab === 'descargar') return '↧ Tus descargas';
  if (state.tab === 'nanda') return 'NANDA · Diagnósticos de Enfermería';
  if (state.tab === 'nic') return 'NIC · Intervenciones de Enfermería';
  if (state.tab === 'noc') return 'NOC · Resultados de Enfermería';
  if (state.tab === 'guias') return 'Guías y procedimientos';
  if (state.tab === 'farmacologia') return 'Vademécum y dosis';
  if (state.tab === 'terminologia') return 'Terminología y abreviatura';
  if (state.tab === 'codigo-deontologico') return 'Código Ético y Deontología (CEP)';
  return 'Todo el material';
}

function guiasExtras() {
  return `
    <section class="stu-section">
      <h2 class="stu-subhead">Videos recomendados</h2>
      <div class="mod-grid mod-grid--videos">
        ${VIDEOS.map(
          (v) => `
          <a class="mod-card" href="https://www.youtube.com/results?search_query=${encodeURIComponent(v.q)}" target="_blank" rel="noopener">
            <span class="mod-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M8 5v14l11-7z"/></svg>
            </span>
            <div>
              <h3>${escapeHtml(v.titulo)}</h3>
              <span class="mod-card__sub">${escapeHtml(v.tema)} · YouTube</span>
            </div>
          </a>`
        ).join('')}
      </div>
    </section>

    <section class="stu-section">
      <a class="enferteca" href="https://enferteca.com" target="_blank" rel="noopener">
        <span class="enferteca__logo" aria-hidden="true">E</span>
        <div>
          <h3>Enferteca</h3>
          <p>La gran biblioteca digital de enfermería: más de 100 volúmenes, manuales y libros de referencia de acceso oficial.</p>
          <span class="stu-inline-link">Visitar enferteca.com →</span>
        </div>
      </a>
    </section>`;
}

function farmacologiaExtras(list) {
  const conteo = {};
  list.forEach((e) => {
    const g = grupoDe(e);
    conteo[g] = (conteo[g] || 0) + 1;
  });
  const grupos = [{ id: 'todos', nombre: 'Todos los grupos' }, ...GRUPOS, { id: 'otros', nombre: 'Otros' }]
    .filter((g) => g.id === 'todos' || conteo[g.id])
    .map(
      (g) => `
      <button type="button" class="lib-filter ${state.grupo === g.id ? 'is-active' : ''}" data-grupo="${g.id}">
        ${escapeHtml(g.nombre)} <span>${conteo[g.id] || list.length}</span>
      </button>`
    )
    .join('');

  return `
    <section class="stu-section">
      <div class="lib-filters" data-grupos>${grupos}</div>
      <div class="stu-panel__head">
        <h2 class="stu-subhead">Dosis de referencia</h2>
        <div class="stu-seg" data-ambito>
          <button type="button" class="stu-seg__btn${state.ambito === 'adulto' ? ' is-active' : ''}" data-ambito-btn="adulto">Adulto</button>
          <button type="button" class="stu-seg__btn${state.ambito === 'pediatrico' ? ' is-active' : ''}" data-ambito-btn="pediatrico">Pediátrico</button>
        </div>
      </div>
      <div data-fichas>
        ${
          list.length
            ? `<div class="lib-grid">${list.map(fichaHtml).join('')}</div>`
            : '<div class="lib-empty"><p>Ningún fármaco coincide con tu búsqueda.</p></div>'
        }
      </div>
    </section>`;
}

function visibles() {
  const list = entriesForTab();
  if (state.tab !== 'farmacologia' || state.grupo === 'todos') return list;
  return list.filter((e) => grupoDe(e) === state.grupo);
}

function renderResults(container) {
  const list = visibles();
  const body = container.querySelector('[data-lib-content]');

  const html = `
    <div class="lib-genre">
      <span class="lib-genre__label">${genreLabel()}</span>
      <span class="lib-genre__count">${list.length} resultado${list.length === 1 ? '' : 's'}</span>
    </div>

    ${
      list.length
        ? `<div class="lib-grid">${list.map(cardHtml).join('')}</div>`
        : '<div class="lib-empty"><p>No hay entradas que coincidan con esta vista.</p><p class="muted">Prueba con otra pestaña o con otra palabra.</p></div>'
    }
    ${state.tab === 'guias' && list.length ? guiasExtras() : ''}
    ${state.tab === 'farmacologia' ? farmacologiaExtras(list) : ''}`;

  body.innerHTML = html;
  bindContentActions(container);
}

function bindContentActions(container) {
  container.querySelectorAll('[data-fav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleFav(btn.dataset.fav);
      notify(isFav(btn.dataset.fav) ? 'Agregado a favoritos.' : 'Quitado de favoritos.', 'info');
      renderResults(container);
    });
  });

  container.querySelectorAll('[data-dl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addDownload(btn.dataset.dl);
      notify('Guardado en tus descargas.', 'ok');
      renderResults(container);
    });
  });

  container.querySelectorAll('[data-grupo]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.grupo = chip.dataset.grupo;
      renderResults(container);
    });
  });

  container.querySelectorAll('[data-ambito-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ambito = btn.dataset.ambitoBtn;
      renderResults(container);
    });
  });
}

function renderList(container) {
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Material de consulta</span>
      <h1>Biblioteca</h1>
      <p>NANDA · NIC · NOC · Guías · Farmacología · Terminología y abreviatura · Código Ético y Deontología, todo en un solo lugar.</p>
    </div>

    <div class="lib-toolbar">
      <div class="lib-tabs">
        ${TABS.map(
          (t) => `
          <button type="button" class="lib-tab ${state.tab === t.id ? 'is-active' : ''}" data-tab="${t.id}">
            ${t.label}
          </button>`
        ).join('')}
      </div>

      <div class="lib-search">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" placeholder="Buscar por código, título o palabra clave…" autocomplete="off" value="${escapeHtml(state.query)}" />
      </div>

      <button type="button" class="btn btn--ghost btn--sm lib-add" data-action="add">
        ${state.agregando ? '← Cerrar' : '+ Agregar contenido'}
      </button>
    </div>
    <div data-lib-add>${state.agregando ? addFormHtml() : ''}</div>
    <div data-lib-content></div>
  `;

  const tabs = container.querySelectorAll('.lib-tabs [data-tab]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.dataset.tab;
      state.tab = id;
      state.grupo = 'todos';
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      renderResults(container);
    });
  });

  const input = container.querySelector('.lib-search input');
  input.addEventListener('input', () => {
    state.query = input.value;
    renderResults(container);
  });

  container.querySelector('[data-action="add"]').addEventListener('click', () => {
    state.agregando = !state.agregando;
    renderList(container);
  });

  bindAddForm(container);
  renderResults(container);
}

/* ---------------- Contenido propio ---------------- */

function addFormHtml() {
  return `
    <form class="lib-form" data-custom-form novalidate>
      <div class="field">
        <label for="ce-type">Tipo</label>
        <select id="ce-type" name="type">
          ${['nanda', 'nic', 'noc', 'vademecum', 'manual', 'terminologia', 'deontologia']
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
        <button type="button" class="btn btn--ghost" data-cancel-add>Cancelar</button>
      </div>
    </form>`;
}

function bindAddForm(container) {
  container.querySelector('[data-cancel-add]')?.addEventListener('click', () => {
    state.agregando = false;
    renderList(container);
  });

  const form = container.querySelector('[data-custom-form]');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const code = String(fd.get('code') || '').trim();
    const type = String(fd.get('type') || 'nanda');
    const tags = String(fd.get('tags') || '')
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    const sections = parseSections(String(fd.get('sections') || ''));
    const errEl = form.querySelector('[data-err]');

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

    state.agregando = false;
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
        <span class="lib-card__type">${escapeHtml(typeLabel(entry.type))}</span>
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
        ${entry.custom ? '<button type="button" class="btn btn--danger-ghost" data-action="remove">Eliminar entrada</button>' : ''}
      </div>

      <div class="detail__body">
        ${entry.meta && entry.meta.length ? metaTable(entry.meta) : ''}
        ${(entry.sections || []).map(sectionBlock).join('')}
      </div>
    </div>
  `;

  container.querySelector('[data-action="fav"]').addEventListener('click', () => {
    toggleFav(entry.id);
    notify(isFav(entry.id) ? 'Agregado a favoritos.' : 'Quitado de favoritos.', 'info');
    renderDetail(container, entry.id);
  });

  container.querySelector('[data-action="download"]').addEventListener('click', () => {
    downloadEntry(entry);
    renderDetail(container, entry.id);
  });

  container.querySelector('[data-action="remove"]')?.addEventListener('click', () => {
    deleteCustomEntry(entry.id);
    notify('Entrada eliminada.', 'info');
    navigate('/biblioteca');
  });
}

function metaTable(meta) {
  return `
    <table class="detail__meta">
      ${meta.map(([k, v]) => {
        const isUrl = /^https?:\/\//i.test(String(v || '').trim());
        const cell = isUrl
          ? `<a href="${escapeHtml(v)}" target="_blank" rel="noopener noreferrer" class="stu-inline-link">${escapeHtml(v)} ↗</a>`
          : escapeHtml(v);
        return `<tr><th>${escapeHtml(k)}</th><td>${cell}</td></tr>`;
      }).join('')}
    </table>`;
}

function sectionBlock(s) {
  return `
    <section class="detail__section">
      ${s.h ? `<h2>${escapeHtml(s.h)}</h2>` : ''}
      <p>${escapeHtml(s.p)}</p>
    </section>`;
}

function googleHref(entry) {
  const q = `${entry.title} ${entry.type === 'vademecum' ? 'ficha técnica enfermería' : ''} enfermería`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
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
  lines.push('Generado con NurseCorum.');

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NurseCorum-${entry.id}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);

  addDownload(entry.id);
  notify('Descargado como archivo .md', 'ok');
}





