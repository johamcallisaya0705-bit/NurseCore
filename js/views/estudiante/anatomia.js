/* ============================================
   views/estudiante/anatomia.js
   Anatomía:
   - Modelo interactivo SVG del cuerpo humano
   - Patologías frecuentes por sistema
   ============================================ */

import { escapeHtml } from '../../router.js';

const ORGANOS = {
  cerebro: {
    nombre: 'Cerebro',
    sistema: 'Sistema nervioso',
    info: 'Controla la función motora, sensitiva y las funciones cognitivas. Frecuencia de valoración en alteraciones del nivel de conciencia.',
    nombre2: 'Medula espinal',
    sistema2: 'Sistema nervioso',
    info2: 'Conduce impulsos entre el encéfalo y el resto del cuerpo.',
  },
  pulmones: {
    nombre: 'Pulmones',
    sistema: 'Sistema respiratorio',
    info: 'Realizan el intercambio gaseoso (O₂/CO₂). Su valoración se apoya en frecuencia respiratoria, saturación y auscultación.',
    nombre2: 'Tráquea',
    sistema2: 'Sistema respiratorio',
    info2: 'Vía aérea principal; su permeabilidad es prioridad en emergencias.',
  },
  corazon: {
    nombre: 'Corazón',
    sistema: 'Sistema cardiovascular',
    info: 'Bomba que impulsa la sangre. Se valora mediante pulso, presión arterial, frecuencia y ruidos cardíacos.',
    nombre2: '',
    sistema2: '',
    info2: '',
  },
  higado: {
    nombre: 'Hígado',
    sistema: 'Sistema digestivo / hepático',
    info: 'Metabolismo, detoxificación y síntesis de proteínas. Vigilar función hepática en uso prolongado de fármacos.',
    nombre2: 'Vesícula biliar',
    sistema2: 'Sistema digestivo',
    info2: 'Almacena la bilis para la digestión de grasas.',
  },
  estomago: {
    nombre: 'Estómago',
    sistema: 'Sistema digestivo',
    info: 'Digestión química de los alimentos. Alteraciones frecuentes: gastritis, reflujo y úlcera péptica.',
    nombre2: 'Páncreas',
    sistema2: 'Sistema digestivo + endócrino',
    info2: 'Produce enzimas digestivas e insulina.',
  },
  rinones: {
    nombre: 'Riñones',
    sistema: 'Sistema renal',
    info: 'Filtran la sangre y regulan líquidos, electrolitos y presión. En insuficiencia renal se ajustan las dosis de fármacos.',
    nombre2: 'Vejiga',
    sistema2: 'Sistema urinario',
    info2: 'Almacena la orina hasta la micción. Relacionada con el balance hídrico.',
  },
};

const PATOLOGIAS = [
  {
    organo: 'Corazón / vasos',
    nombre: 'Hipertensión arterial',
    desc: 'Presión arterial mantenida ≥ 140/90 mmHg. Cuidados: dieta baja en sodio, adherencia al tratamiento, control de PA y peso.',
  },
  {
    organo: 'Páncreas',
    nombre: 'Diabetes mellitus tipo 2',
    desc: 'Resistencia a la insulina con hiperglucemia. Cuidados: glucemia capilar, pie diabético, educación nutricional y ejercicio.',
  },
  {
    organo: 'Pulmones',
    nombre: 'EPOC',
    desc: 'Obstrucción crónica del flujo aéreo. Cuidados: oxigenoterapia, técnica inhalatoria, cesación tabáquica y vacunación.',
  },
  {
    organo: 'Pulmones / vía aérea',
    nombre: 'Asma',
    desc: 'Inflamación reversible de la vía aérea. Cuidados: plan de acción, broncodilatadores de rescate y control de desencadenantes.',
  },
  {
    organo: 'Estómago',
    nombre: 'Gastritis / úlcera péptica',
    desc: 'Inflamación o úlcera de la mucosa gástrica. Cuidados: comidas fraccionadas, evitar AINE, IBP y vigilar sangrado.',
  },
  {
    organo: 'Riñones',
    nombre: 'Insuficiencia renal crónica',
    desc: 'Pérdida progresiva de la función renal. Cuidados: balance hídrico, dieta, fármacos ajustados al eGFR y diálisis si aplica.',
  },
  {
    organo: 'Pulmones',
    nombre: 'Neumonía',
    desc: 'Infección del parénquima pulmonar. Cuidados: oxigenoterapia, fisioterapia respiratoria, hidratación y antibióticos.',
  },
  {
    organo: 'Corazón',
    nombre: 'Infarto de miocardio',
    desc: 'Oclusión de una arteria coronaria. Cuidados: monitoreo, ECG de urgencia, oxígeno, nitratos y tiempos puerta-balón.',
  },
];

function check(name, cx, cy, r) {
  return `
    <circle class="punto" cx="${cx}" cy="${cy}" r="${r}" data-organo="${name}">
      <title>${name}</title>
    </circle>`;
}

export function render(container) {
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Anatomía</span>
      <h1>Modelo interactivo</h1>
      <p>Toca un órgano para conocerlo, o revisa las patologías frecuentes.</p>
    </div>

    <div class="anatomia">
      <div class="anatomia__modelo">
        <svg viewBox="0 0 300 640" role="img" aria-label="Modelo anatómico interactivo">
          <!-- Silueta -->
          <path class="sombra" d="M90 250 C 62 285 50 330 52 380 L64 560 C66 600 92 622 128 622 C118 570 120 520 118 470 L118 300 Z" />
          <path class="sombra" d="M210 250 C 238 285 250 330 248 380 L236 560 C234 600 208 622 172 622 C182 570 180 520 182 470 L182 300 Z" />

          <g class="cuerpo">
            <ellipse cx="150" cy="58" rx="40" ry="40" class="silueta cabeza" />
            <ellipse cx="150" cy="70" rx="30" ry="30" class="silueta cabeza" />
            <line x1="150" y1="98" x2="150" y2="150" class="silueta" />
          </g>

          <!-- Torso -->
          <path class="silueta" d="M118 150 L118 340 Q 118 380 150 380 Q 182 380 182 340 L182 150 Z" />

          <!-- Brazo izquierdo -->
          <path d="M118 150 L84 190 L84 340 L104 356 L118 260 Z" class="silueta" />
          <!-- Brazo derecho -->
          <path d="M182 150 L216 190 L216 340 L196 356 L182 260 Z" class="silueta" />

          <!-- Piernas -->
          <path d="M126 380 L124 470 Q 122 520 118 560 L150 590 L182 560 Q 178 520 176 470 L174 380 Z" class="silueta" />

          <!-- Pulmones -->
          <ellipse class="organo pulm-i" cx="132" cy="190" rx="26" ry="38" />
          <ellipse class="organo pulm-d" cx="168" cy="190" rx="26" ry="38" />
          <path class="organo organo--linea traquea" d="M150 150 L138 176 M150 150 L162 176" />

          <!-- Corazón -->
          <path class="organo corazon" d="M150 196 C146 188 132 190 132 200 C132 208 146 214 150 218 C154 214 168 208 168 200 C168 190 154 188 150 196 Z" />

          <!-- Hígado -->
          <path class="organo higado" d="M158 228 C170 224 182 230 184 240 C184 250 174 258 150 260 L142 240 Z" />

          <!-- Estómago -->
          <ellipse class="organo estomago" cx="132" cy="252" rx="18" ry="26" />

          <!-- Riñones -->
          <ellipse class="organo rinon r-izq" cx="100" cy="300" rx="14" ry="20" />
          <ellipse class="organo rinon r-der" cx="200" cy="300" rx="14" ry="20" />

          <!-- Psuntos interactivos -->
          ${check('cerebro', 150, 52, 16)}
          ${check('pulmones', 132, 190, 18)}
          ${check('pulmones', 168, 190, 18)}
          ${check('corazon', 150, 202, 14)}
          ${check('higado', 168, 238, 15)}
          ${check('estomago', 132, 252, 14)}
          ${check('rinones', 100, 300, 13)}
          ${check('rinones', 200, 300, 13)}
        </svg>
      </div>

      <div class="anatomia__info">
        <div class="stu-panel">
          <h3 class="stu-subhead">Selecciona un órgano</h3>
          <p class="muted" data-organo-default>Pulsa cualquiera de los puntos brillantes para ver su descripción y sistema.</p>
          <div data-organo-info hidden>
            <h4 data-o-nombre></h4>
            <span class="ficha__sub" data-o-sistema></span>
            <p data-o-info></p>
          </div>
          <div data-organo-info2 hidden>
            <h4 data-o-nombre2></h4>
            <span class="ficha__sub" data-o-sistema2></span>
            <p data-o-info2></p>
          </div>
        </div>
      </div>
    </div>

    <section class="stu-section">
      <div class="stu-panel__head">
        <h2 class="h2-inline">Patologías frecuentes</h2>
      </div>
      <div class="mod-grid mod-grid--patologias">
        ${PATOLOGIAS.map(
          (p) => `
          <div class="ficha">
            <span class="ficha__sub">${escapeHtml(p.organo)}</span>
            <h4>${escapeHtml(p.nombre)}</h4>
            <p>${escapeHtml(p.desc)}</p>
          </div>`
        ).join('')}
      </div>
    </section>
  `;

  const defaultEl = container.querySelector('[data-organo-default]');
  const infoEl = container.querySelector('[data-organo-info]');
  const info2El = container.querySelector('[data-organo-info2]');
  const [n, s, i] = [
    container.querySelector('[data-o-nombre]'),
    container.querySelector('[data-o-sistema]'),
    container.querySelector('[data-o-info]'),
  ];
  const [n2, s2, i2] = [
    container.querySelector('[data-o-nombre2]'),
    container.querySelector('[data-o-sistema2]'),
    container.querySelector('[data-o-info2]'),
  ];

  container.querySelectorAll('[data-organo]').forEach((punto) => {
    punto.addEventListener('click', () => {
      container.querySelectorAll('.organo').forEach((o) => o.classList.remove('is-selected'));
      container.querySelectorAll('.punto').forEach((p) => p.classList.remove('is-lit'));
      punto.classList.add('is-lit');

      const organo = ORGANOS[punto.dataset.organo];
      if (!organo) return;

      const sel = punto.dataset.organo;
      if (sel === 'cerebro') container.querySelector('.silueta.cabeza').classList.add('is-selected');
      if (sel === 'pulmones') {
        container.querySelectorAll('.pulm-i, .pulm-d, .traquea').forEach((o) => o.classList.add('is-selected'));
      }
      if (sel === 'corazon') container.querySelector('.corazon').classList.add('is-selected');
      if (sel === 'higado') container.querySelector('.higado').classList.add('is-selected');
      if (sel === 'estomago') container.querySelector('.estomago').classList.add('is-selected');
      if (sel === 'rinones') container.querySelectorAll('.rinon').forEach((o) => o.classList.add('is-selected'));

      defaultEl.hidden = true;
      infoEl.hidden = false;
      n.textContent = organo.nombre;
      s.textContent = organo.sistema;
      i.textContent = organo.info;
      if (organo.nombre2) {
        info2El.hidden = false;
        n2.textContent = organo.nombre2;
        s2.textContent = organo.sistema2;
        i2.textContent = organo.info2;
      } else {
        info2El.hidden = true;
      }
    });
  });
}