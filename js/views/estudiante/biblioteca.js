/* ============================================
   views/estudiante/biblioteca.js
   Biblioteca Digital del estudiante:
   buscador + pestañas (Todo / Favoritos / Descargas),
   fichas y vista de detalle.
   ============================================ */

import {
  allEntries,
  getEntry,
  searchLibrary,
} from '../../library.js';
import {
  isFav,
  toggleFav,
  getFavs,
  getDownloads,
  addDownload,
  pushRecent,
} from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const TYPE_LABEL = {
  nanda: 'NANDA',
  nic: 'NIC',
  noc: 'NOC',
  vademecum: 'Vademécum',
  manual: 'Manual',
};

function cardHtml(e) {
  return `
    <article class="lib-card lib-card--${e.type}">
      <div class="lib-card__top">
        <span class="lib-card__badge">${escapeHtml(TYPE_LABEL[e.type] || e.type)}</span>
        <button type="button" class="lib-card__star" data-fav="${e.id}" aria-label="Favorito">
          ${isFav(e.id) ? '★' : '☆'}
        </button>
      </div>
      <h3>${escapeHtml(e.title)}</h3>
      <p>${escapeHtml(e.sections?.[0]?.p?.slice(0, 120) || e.sections?.[0]?.h || '')}…</p>
      <div class="lib-card__foot">
        <span class="lib-card__type">${escapeHtml(e.code || '')}</span>
        <a class="stu-inline-link" href="#/biblioteca/ver/${e.id}">Abrir →</a>
      </div>
    </article>
  `;
}

function empty(text) {
  return `<div class="lib-empty"><p>${text}</p></div>`;
}

export function render(container, params) {
  if (params && params.id) {
    renderDetail(container, params.id);
    return;
  }
  renderList(container);
}

function renderList(container) {
  const favs = getFavs();
  const downloads = getDownloads();

  let tab = 'todo';
  let filter = '';
  const body = container;

  function applyVisible(entries) {
    const q = filter.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      `${e.title} ${e.code} ${(e.tags || []).join(' ')}`.toLowerCase().includes(q)
    );
  }

  function renderContent() {
    let pool = [];
    if (tab === 'favoritos') pool = getFavs().map(getEntry).filter(Boolean);
    else if (tab === 'descargas') pool = getDownloads().map(getEntry).filter(Boolean);
    else pool = allEntries();

    const list = applyVisible(pool);

    let html = '';
    if (tab === 'favoritos') {
      html += `<div class="lib-genre"><span class="lib-genre__label">★ Favoritos</span><span class="lib-genre__count">${favs.length || 0}</span></div>`;
    } else if (tab === 'descargas') {
      html += `<div class="lib-genre"><span class="lib-genre__label">↧ Descargas</span><span class="lib-genre__count">${downloads.length || 0}</span></div>`;
    }

    html += list.length
      ? `<div class="lib-grid">${list.map(cardHtml).join('')}</div>`
      : empty(tab === 'todo' ? 'Sin resultados para tu búsqueda.' : 'Aún no tienes elementos aquí. Usa ★ o ↧ para guardarlos.');

    body.querySelector('[data-lib-content]').innerHTML = html;
    bindCardActions();
  }

  function bindCardActions() {
    body.querySelectorAll('[data-fav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFav(btn.dataset.fav);
        notify(isFav(btn.dataset.fav) ? 'Agregado a favoritos.' : 'Quitado de favoritos.', 'info');
        renderContent();
      });
    });
    body.querySelectorAll('[data-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addDownload(btn.dataset.dl);
        notify('Guardado en tus descargas.', 'ok');
        renderContent();
      });
    });
  }

  container.innerHTML = `
    <div class="view-head view-head--row">
      <div>
        <span class="eyebrow">Biblioteca Digital</span>
        <h1>Mi biblioteca</h1>
        <p>NANDA · NIC · NOC · Vademécum · Manual de procedimientos.</p>
      </div>
    </div>

    <div class="lib-toolbar">
      <div class="lib-tabs">
        <button type="button" class="lib-tab is-active" data-tab="todo">Todo</button>
        <button type="button" class="lib-tab" data-tab="favoritos">★ Favoritos</button>
        <button type="button" class="lib-tab" data-tab="descargas">↧ Descargas</button>
      </div>
      <div class="lib-search">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" placeholder="Buscar en la biblioteca…" autocomplete="off" />
      </div>
    </div>

    <div data-lib-content></div>
  `;

  const tabs = container.querySelectorAll('[data-tab]');
  tabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.toggle('is-active', t === tabBtn));
      tab = tabBtn.dataset.tab;
      renderContent();
    });
  });

  const searchInput = container.querySelector('.lib-search input');
  searchInput.addEventListener('input', () => {
    filter = searchInput.value;
    renderContent();
  });

  renderContent();
}

function renderDetail(container, id) {
  const entry = getEntry(id);

  if (!entry) {
    container.innerHTML = `
      <div class="view-head"><h1>Entrada no encontrada</h1></div>
      <div class="lib-empty"><p>La entrada que buscas ya no existe.</p>
      <a class="btn btn--ghost" href="#/biblioteca">Volver a la biblioteca</a></div>
    `;
    return;
  }

  pushRecent(id);
  const fav = isFav(id);

  const metaRows = (entry.meta || [])
    .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
    .join('');

  const sections = (entry.sections || [])
    .map((s) => `<div class="detail__section"><h2>${escapeHtml(s.h)}</h2><p>${escapeHtml(s.p)}</p></div>`)
    .join('');

  container.innerHTML = `
    <div class="detail">
      <div class="detail__head">
        <a class="btn btn--ghost btn--sm" href="#/biblioteca">← Biblioteca</a>
        <div class="sv-head-actions">
          <button type="button" class="btn btn--ghost btn--sm" data-fav-detail>${fav ? '★ Quitar de favoritos' : '☆ Agregar a favoritos'}</button>
          <button type="button" class="btn btn--primary btn--sm" data-dl-detail>↧ Guardar en descargas</button>
        </div>
      </div>

      <div class="detail__hero lib-card--${entry.type}">
        <div class="detail__hero-code">${escapeHtml(TYPE_LABEL[entry.type] || entry.type)}${entry.code ? ` · ${escapeHtml(entry.code)}` : ''}</div>
        <h1>${escapeHtml(entry.title)}</h1>
        <div class="detail__tags">
          ${(entry.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>

      ${
        metaRows ? `<table class="detail__meta">${metaRows}</table>` : ''
      }

      <div class="detail__body">${sections}</div>
    </div>
  `;

  container.querySelector('[data-fav-detail]')?.addEventListener('click', () => {
    toggleFav(id);
    notify(isFav(id) ? 'Agregado a favoritos.' : 'Quitado de favoritos.', 'info');
    renderDetail(container, id);
  });

  container.querySelector('[data-dl-detail]')?.addEventListener('click', () => {
    addDownload(id);
    notify('Guardado en tus descargas.', 'ok');
  });
}