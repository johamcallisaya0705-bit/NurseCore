/* ============================================
   views/estudiante/farmacologia.js
   Farmacología:
   - Clasificación de medicamentos (por grupos)
   - Dosis de medicamento con filtros Adulto / Pediátrico
   ============================================ */

import { allEntries } from '../../library.js';
import { escapeHtml } from '../../router.js';

const CLASSES = [
  {
    id: 'analgesicos',
    nombre: 'Analgésicos y antitérmicos',
    keywords: ['paracetamol', 'ibuprofeno', 'analgesico', 'antipiretico', 'dolor', 'fiebre', 'aines'],
  },
  {
    id: 'antibioticos',
    nombre: 'Antibióticos',
    keywords: ['antibiotico', 'penicilina', 'amoxicilina', 'infeccion', 'bacteria'],
  },
  {
    id: 'gastro',
    nombre: 'Gastroprotección y digestivo',
    keywords: ['gastritis', 'reflujo', 'ulcera', 'protector', 'proteccion gastrica', 'inhibidor de bomba'],
  },
  {
    id: 'respiratorio',
    nombre: 'Respiratorio y broncodilatadores',
    keywords: ['asma', 'broncodilatador', 'sibilancia', 'epoc', 'inhalato', 'broncoespasmo'],
  },
  {
    id: 'carbio',
    nombre: 'Cardiovascular e hipertensión',
    keywords: ['hipertension', 'presion arterial', 'ara ii', 'antihipertensivo', 'corazon', 'cardio'],
  },
  {
    id: 'diabetes',
    nombre: 'Diabetes y antidiabéticos',
    keywords: ['diabetes', 'glucosa', 'antidiabetico', 'insulina', 'metformina'],
  },
];

function classify(entry) {
  const hay = `${entry.title} ${entry.code} ${(entry.tags || []).join(' ')}`.toLowerCase();
  const clase = CLASSES.find((c) => c.keywords.some((k) => hay.includes(k)));
  return clase ? clase.id : 'otros';
}

function metaOf(entry, key) {
  const row = (entry.meta || []).find(([k]) => k.toLowerCase().includes(key));
  return row ? row[1] : '';
}

export function render(container) {
  const farmacos = allEntries().filter((e) => e.type === 'vademecum');
  const adultos = farmacos.filter((e) => metaOf(e, 'adulto'));
  const peds = farmacos.filter((e) => metaOf(e, 'pediátrica') || metaOf(e, 'pediatrica') || metaOf(e, 'pediatrico'));
  const dosisFuente = [...new Set([...adultos, ...peds])];

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Farmacología</span>
      <h1>Medicamentos y dosis</h1>
      <p>Clasificación terapéutica y dosis de referencia por edad.</p>
    </div>

    <section class="stu-section">
      <h2 class="h2-inline">Clasificación de medicamentos</h2>
      <div class="mod-grid mod-grid--classes">
        ${CLASSES.map(
          (c) => `
          <button type="button" class="mod-card" data-class="${c.id}">
            <h3>${escapeHtml(c.nombre)}</h3>
            <span class="mod-card__sub">${c.keywords[0]}</span>
          </button>`
        ).join('')}
      </div>
      <div data-class-results></div>
    </section>

    <section class="stu-section">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Dosis de medicamento</h2>
      </div>
      <div class="lib-toolbar">
        <div class="lib-search" style="flex:1;min-width:220px">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="search" placeholder="Buscar fármaco (ej. paracetamol)…" />
        </div>
        <div class="stu-seg" data-dosis-ambito>
          <button type="button" class="stu-seg__btn is-active" data-ambito="adulto">Adulto</button>
          <button type="button" class="stu-seg__btn" data-ambito="pediatrico">Pediátrico</button>
        </div>
      </div>
      <div data-dosis-list></div>
    </section>
  `;

  /* ---- Clasificación ---- */
  const classResults = container.querySelector('[data-class-results]');
  container.querySelectorAll('[data-class]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.class;
      const lista = farmacos.filter((e) => classify(e) === id);
      container.querySelectorAll('[data-class]').forEach((b) => b.classList.toggle('is-active', b === btn));
      classResults.innerHTML = `
        <h3 class="stu-subhead">${escapeHtml(CLASSES.find((c) => c.id === id)?.nombre || 'Otros')}</h3>
        ${
          lista.length
            ? `<div class="lib-grid">${lista
                .map(
                  (e) => `
                  <div class="ficha">
                    <h4>${escapeHtml(e.title)}</h4>
                    <span class="ficha__sub">${escapeHtml(e.code)}</span>
                    ${metaOf(e, 'dosis') ? `<p>${escapeHtml(metaOf(e, 'dosis').slice(0, 90))}</p>` : ''}
                    <a class="stu-inline-link" href="#/biblioteca/ver/${e.id}">Ver ficha completa →</a>
                  </div>`
                )
                .join('')}</div>`
            : '<div class="lib-empty"><p>Sin fármacos registrados en este grupo.</p></div>'
        }
      `;
    });
  });

  /* ---- Dosis ---- */
  const dosisList = container.querySelector('[data-dosis-list]');
  let ambito = 'adulto';
  let query = '';

  function doseLines(f) {
    const key = ambito === 'adulto' ? 'adulto' : 'pediátrica';
    const row = (f.meta || []).find(([k]) => k.toLowerCase().includes(key));
    return row ? `<p class="ficha__dosis">${escapeHtml(row[1])}</p>` : '';
  }

  function renderDosis() {
    const q = query.toLowerCase();
    const pool = dosisFuente.filter(
      (f) => q === '' || `${f.title} ${f.code} ${(f.tags || []).join(' ')}`.toLowerCase().includes(q)
    );
    dosisList.innerHTML = pool.length
      ? `<div class="lib-grid">${pool
          .map(
            (f) => `
            <div class="ficha">
              <h4>${escapeHtml(f.title)}</h4>
              <span class="ficha__sub">${escapeHtml(f.code)}</span>
              ${doseLines(f) || '<p class="ficha__dosis faded">Sin dosis para este ámbito.</p>'}
              <p class="ficha__meta">${escapeHtml((f.meta?.[0]?.[1] || '').slice(0, 60))}</p>
              <a class="stu-inline-link" href="#/biblioteca/ver/${f.id}">Cuidados y contraindicaciones →</a>
            </div>`
          )
          .join('')}</div>`
      : '<div class="lib-empty"><p>Ningún fármaco coincide con tu búsqueda.</p></div>';
  }

  container.querySelectorAll('[data-ambito]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ambito = btn.dataset.ambito;
      container.querySelectorAll('[data-ambito]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderDosis();
    });
  });

  container.querySelector('.lib-search input').addEventListener('input', (e) => {
    query = e.target.value;
    renderDosis();
  });

  renderDosis();
}