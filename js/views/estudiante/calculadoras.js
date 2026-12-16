/* ============================================
   views/estudiante/calculadoras.js
   Calculadoras: básicas y clínicas en una sola vista (accesibles sin tabs).
   ============================================ */

import * as basicas from './calculadora.js';
import * as clinicas from '../profesional/calculadoras.js';

export function render(container) {
  container.innerHTML = `
    <div id="calc-basicas"></div>
    <div class="calc-divider" aria-hidden="true"></div>
    <div id="calc-clinicas"></div>
  `;

  const basicasEl = container.querySelector('#calc-basicas');
  const clinicasEl = container.querySelector('#calc-clinicas');

  if (basicasEl) basicas.render(basicasEl);
  if (clinicasEl) clinicas.render(clinicasEl);

  return () => {};
}
