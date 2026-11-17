/* =====================================================
   Calculadoras del estudiante
   - Cálculo de dosis por concentración
   - IMC con contexto según edad y sexo
   ===================================================== */

import { escapeHtml } from '../../router.js';

function imcAdulto(imc) {
  if (imc < 18.5) return { label: 'Bajo peso', color: 'is-warn', desc: 'IMC inferior a 18.5 kg/m².' };
  if (imc < 25) return { label: 'Rango habitual', color: 'is-ok', desc: 'IMC entre 18.5 y 24.9 kg/m².' };
  if (imc < 30) return { label: 'Sobrepeso', color: 'is-warn', desc: 'IMC entre 25.0 y 29.9 kg/m².' };
  if (imc < 35) return { label: 'Obesidad clase I', color: 'is-crit', desc: 'IMC entre 30.0 y 34.9 kg/m².' };
  if (imc < 40) return { label: 'Obesidad clase II', color: 'is-crit', desc: 'IMC entre 35.0 y 39.9 kg/m².' };
  return { label: 'Obesidad clase III', color: 'is-crit', desc: 'IMC igual o superior a 40 kg/m².' };
}

function numberOrNull(value) {
  const n = Number(value);
  return value === '' || !Number.isFinite(n) ? null : n;
}

export function render(container) {
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Calculadora Médica</span>
      <h1>Calculadoras</h1>
      <p>Herramientas de apoyo académico. Verifica los cálculos y las indicaciones con la fuente clínica correspondiente.</p>
    </div>

    <div class="calc-layout">
      <section class="stu-panel">
        <h2 class="h2-inline">Cálculo de dosis</h2>
        <p class="muted">Calcula el volumen a administrar a partir de una dosis prescrita y la concentración disponible.</p>
        <p class="calc-formula">Volumen (mL) = dosis prescrita × volumen de presentación ÷ concentración</p>

        <div class="field-row">
          <div class="field"><label for="calc-dosis">Dosis prescrita (mg)</label><input id="calc-dosis" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 500" /></div>
          <div class="field"><label for="calc-conc">Concentración (mg)</label><input id="calc-conc" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 250" /></div>
          <div class="field"><label for="calc-vol">Vol. presentación (mL)</label><input id="calc-vol" type="number" min="0" step="any" inputmode="decimal" placeholder="Ej. 5" /></div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-dosis-btn">Calcular volumen</button>
          <button type="button" class="btn btn--ghost" data-clear-dosis>Limpiar</button>
        </div>
        <div data-result-dosis aria-live="polite"></div>
        <p class="clinical-disclaimer">Comprueba siempre unidades, vía, dilución, compatibilidad, dosis máxima y prescripción. Este cálculo no valida que la dosis sea apropiada.</p>
      </section>

      <section class="stu-panel">
        <h2 class="h2-inline">Índice de masa corporal (IMC)</h2>
        <p class="muted">IMC = peso (kg) ÷ talla² (m). La interpretación depende de la edad y, en menores, del sexo y la curva de referencia.</p>
        <div class="field-row">
          <div class="field"><label for="calc-peso">Peso (kg)</label><input id="calc-peso" type="number" min="0.1" step="0.1" inputmode="decimal" placeholder="Ej. 68" /></div>
          <div class="field"><label for="calc-talla">Talla (cm)</label><input id="calc-talla" type="number" min="1" step="0.1" inputmode="decimal" placeholder="Ej. 165" /></div>
        </div>
        <div class="field-row">
          <div class="field"><label for="calc-edad">Edad (años)</label><input id="calc-edad" type="number" min="0" max="120" step="0.1" inputmode="decimal" placeholder="Ej. 24" /></div>
          <div class="field"><label for="calc-sexo">Sexo para la curva pediátrica</label><select id="calc-sexo"><option value="">No especificado</option><option value="female">Femenino</option><option value="male">Masculino</option></select></div>
        </div>
        <div class="lib-form__actions">
          <button type="button" class="btn btn--primary" id="calc-imc-btn">Calcular IMC</button>
          <button type="button" class="btn btn--ghost" data-clear-imc>Limpiar</button>
        </div>
        <div data-result-imc aria-live="polite"></div>
        <div class="imc-rangos" data-imc-reference>
          <span><strong>Adultos</strong> 18.5–24.9 kg/m²: rango de referencia habitual.</span>
          <span><strong>Menores</strong> IMC para la edad y sexo; no usar los cortes de adulto.</span>
        </div>
        <div class="clinical-links">
          <a href="https://www.who.int/tools/child-growth-standards/standards/body-mass-index-for-age-bmi-for-age" target="_blank" rel="noopener">OMS · IMC para la edad, 0–5 años ↗</a>
          <a href="https://www.who.int/tools/growth-reference-data-for-5to19-years/indicators/bmi-for-age" target="_blank" rel="noopener">OMS · IMC para la edad, 5–19 años ↗</a>
        </div>
        <p class="clinical-disclaimer">En menores de 2 años se prioriza la evaluación antropométrica apropiada para la edad (por ejemplo, peso para longitud). Esta calculadora no calcula puntajes Z ni percentiles; consulta la curva OMS para el sexo y la edad exactos.</p>
      </section>
    </div>
  `;

  container.querySelector('#calc-dosis-btn').addEventListener('click', () => {
    const dosis = numberOrNull(container.querySelector('#calc-dosis').value);
    const conc = numberOrNull(container.querySelector('#calc-conc').value);
    const vol = numberOrNull(container.querySelector('#calc-vol').value);
    const out = container.querySelector('[data-result-dosis]');
    if (dosis === null || conc === null || vol === null || dosis <= 0 || conc <= 0 || vol <= 0) {
      out.innerHTML = '<div class="calc-result calc-result--error">Ingresa valores mayores que cero en los tres campos.</div>';
      return;
    }
    const result = (dosis * vol) / conc;
    out.innerHTML = `<div class="calc-result"><span class="calc-result__label">Volumen calculado</span><strong>${result.toFixed(2)} mL</strong><small>Resultado matemático: (${dosis} × ${vol}) ÷ ${conc}.</small></div>`;
  });
  container.querySelector('[data-clear-dosis]').addEventListener('click', () => {
    ['#calc-dosis', '#calc-conc', '#calc-vol'].forEach((selector) => { container.querySelector(selector).value = ''; });
    container.querySelector('[data-result-dosis]').innerHTML = '';
  });

  container.querySelector('#calc-imc-btn').addEventListener('click', () => {
    const peso = numberOrNull(container.querySelector('#calc-peso').value);
    const talla = numberOrNull(container.querySelector('#calc-talla').value);
    const edad = numberOrNull(container.querySelector('#calc-edad').value);
    const sexo = container.querySelector('#calc-sexo').value;
    const out = container.querySelector('[data-result-imc]');
    if (peso === null || talla === null || peso <= 0 || talla <= 0 || edad === null || edad < 0) {
      out.innerHTML = '<div class="calc-result calc-result--error">Ingresa peso, talla y edad válidos.</div>';
      return;
    }
    const imc = peso / ((talla / 100) ** 2);
    let interpretation;
    if (edad < 2) {
      interpretation = 'Para menores de 2 años no interpretes el IMC con los rangos adultos. Utiliza los indicadores antropométricos recomendados para esta edad y la curva correspondiente.';
    } else if (edad < 20) {
      if (!sexo) {
        interpretation = 'Selecciona el sexo utilizado por la curva de referencia y consulta el gráfico OMS de IMC para la edad.';
      } else if (edad < 5) {
        interpretation = 'Etapa: 2 a 4 años. Contrasta este resultado con la curva OMS de IMC para la edad (0–5 años), según sexo. No se aplican los rangos adultos.';
      } else {
        interpretation = 'Etapa: niño/adolescente. OMS 5–19 años: delgadez < −2 DE; delgadez severa < −3 DE; sobrepeso > +1 DE; obesidad > +2 DE. El puntaje Z debe obtenerse con edad y sexo exactos.';
      }
    } else {
      const state = imcAdulto(imc);
      interpretation = `${state.label}: ${state.desc}`;
    }
    out.innerHTML = `<div class="calc-result"><span class="calc-result__label">IMC calculado · ${escapeHtml(edad < 20 ? 'Evaluación por edad' : 'Adulto')}</span><strong>${imc.toFixed(1)} kg/m²</strong><small>${escapeHtml(interpretation)}</small></div>`;
  });
  container.querySelector('[data-clear-imc]').addEventListener('click', () => {
    ['#calc-peso', '#calc-talla', '#calc-edad'].forEach((selector) => { container.querySelector(selector).value = ''; });
    container.querySelector('#calc-sexo').value = '';
    container.querySelector('[data-result-imc]').innerHTML = '';
  });
}
