/* ============================================
   views/estudiante/calculadora.js
   Calculadora Médica:
   - Cálculo de dosis (regla de tres: vol. a administrar)
   - IMC con rangos normales
   ============================================ */

import { escapeHtml } from '../../router.js';

function imcEstado(imc) {
  if (imc < 18.5) return { label: 'Bajo peso', color: 'is-warn', desc: 'Peso inferior al rango saludable.' };
  if (imc < 25) return { label: 'Peso normal', color: 'is-ok', desc: 'Dentro del rango saludable.' };
  if (imc < 30) return { label: 'Sobrepeso', color: 'is-warn', desc: 'Ligeramente por encima del rango.' };
  if (imc < 35) return { label: 'Obesidad I', color: 'is-crit', desc: 'Obesidad grado I.' };
  if (imc < 40) return { label: 'Obesidad II', color: 'is-crit', desc: 'Obesidad grado II.' };
  return { label: 'Obesidad III', color: 'is-crit', desc: 'Obesidad mórbida / grado III.' };
}

export function render(container) {
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Calculadora Médica</span>
      <h1>Calculadoras</h1>
      <p>Herramientas de apoyo al cálculo clínico. Verifica siempre con fuente oficial.</p>
    </div>

    <div class="calc-layout">
      <section class="stu-panel">
        <h2 class="h2-inline">Cálculo de dosis</h2>
        <p class="muted">Volumen a administrar si tienes la concentración de la presentación:</p>
        <p class="calc-formula">Volumen = (Dosis prescrita × Vol. presentación) ÷ Concentración</p>

        <div class="field-row">
          <div class="field">
            <label for="calc-dosis">Dosis prescrita (mg)</label>
            <input id="calc-dosis" type="number" inputmode="decimal" placeholder="Ej. 500" />
          </div>
          <div class="field">
            <label for="calc-conc">Concentración (mg/ml)</label>
            <input id="calc-conc" type="number" inputmode="decimal" placeholder="Ej. 250" />
          </div>
          <div class="field">
            <label for="calc-vol">Vol. de presentación (ml)</label>
            <input id="calc-vol" type="number" inputmode="decimal" placeholder="Ej. 5" />
          </div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-dosis-btn">Calcular volumen</button>
          <button type="button" class="btn btn--ghost" data-clear-dosis>Limpiar</button>
        </div>
        <div data-result-dosis></div>
      </section>

      <section class="stu-panel">
        <h2 class="h2-inline">Cálculo de IMC</h2>
        <p class="muted">Índice de masa corporal (peso / talla²):</p>
        <div class="field-row">
          <div class="field">
            <label for="calc-peso">Peso (kg)</label>
            <input id="calc-peso" type="number" inputmode="decimal" placeholder="Ej. 68" />
          </div>
          <div class="field">
            <label for="calc-talla">Talla (cm)</label>
            <input id="calc-talla" type="number" inputmode="decimal" placeholder="Ej. 165" />
          </div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-imc-btn">Calcular IMC</button>
          <button type="button" class="btn btn--ghost" data-clear-imc>Limpiar</button>
        </div>
        <div data-result-imc></div>
        <div class="imc-rangos">
          <span data-imc><strong>↓ 18.5</strong> Bajo peso</span>
          <span data-imc class="is-ok"><strong>18.5–24.9</strong> Normal</span>
          <span data-imc class="is-warn"><strong>25–29.9</strong> Sobrepeso</span>
          <span data-imc class="is-crit"><strong>≥ 30</strong> Obesidad</span>
        </div>
      </section>
    </div>
  `;

  const dosisResult = container.querySelector('[data-result-dosis]');
  container.querySelector('#calc-dosis-btn').addEventListener('click', () => {
    const dosis = Number(container.querySelector('#calc-dosis').value);
    const conc = Number(container.querySelector('#calc-conc').value);
    const vol = Number(container.querySelector('#calc-vol').value);

    if (!dosis || !conc || !vol) {
      dosisResult.innerHTML = '<p class="calc-result calc-result--error">Completa los tres campos con valores positivos.</p>';
      return;
    }
    if (conc <= 0) {
      dosisResult.innerHTML = '<p class="calc-result calc-result--error">La concentración debe ser mayor que 0.</p>';
      return;
    }

    const volumen = (dosis * vol) / conc;
    dosisResult.innerHTML = `
      <div class="calc-result">
        <span class="calc-result__label">Volumen a administrar</span>
        <strong>${volumen.toFixed(1)} ml</strong>
        <small>${dosis} mg × ${vol} ml ÷ ${conc} mg/ml</small>
      </div>
    `;
  });

  container.querySelector('[data-clear-dosis]').addEventListener('click', () => {
    ['#calc-dosis', '#calc-conc', '#calc-vol'].forEach((sel) => (container.querySelector(sel).value = ''));
    dosisResult.innerHTML = '';
  });

  const imcResult = container.querySelector('[data-result-imc]');
  container.querySelector('#calc-imc-btn').addEventListener('click', () => {
    const peso = Number(container.querySelector('#calc-peso').value);
    const talla = Number(container.querySelector('#calc-talla').value);

    if (!peso || !talla) {
      imcResult.innerHTML = '<p class="calc-result calc-result--error">Ingresa peso y talla válidos.</p>';
      return;
    }
    const m = talla / 100;
    const imc = peso / (m * m);
    const estado = imcEstado(imc);
    imcResult.innerHTML = `
      <div class="calc-result">
        <span class="calc-result__label">Tu IMC</span>
        <strong class="${estado.color}">${imc.toFixed(1)}</strong>
        <small>${escapeHtml(estado.label)} · ${escapeHtml(estado.desc)}</small>
      </div>
    `;
  });

  container.querySelector('[data-clear-imc]').addEventListener('click', () => {
    container.querySelector('#calc-peso').value = '';
    container.querySelector('#calc-talla').value = '';
    imcResult.innerHTML = '';
  });
}