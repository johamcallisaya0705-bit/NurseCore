/* ============================================
   views/estudiante/anatomia.js
   Anatomía:
   - Modelo interactivo 3D del cuerpo humano
     (WebGL / Three.js) con órganos clicables
   - Patologías frecuentes por sistema
   ============================================ */

import { escapeHtml } from '../../router.js';
import { canUseWebGL, createAnatomiaScene } from '../../anatomia-3d.js';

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
    desc: 'Obstrucción crónica del flujo aéreo. Cuidados: oxigenoterapia, técnica inhalatoria, cesación tabúquica y vacunación.',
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

function chipsHtml(activeKey) {
  const ICONS = {
    cerebro: '🧠',
    pulmones: '🫁',
    corazon: '❤️',
    higado: '🟤',
    estomago: '🟠',
    rinones: '🫘',
  };
  return Object.keys(ORGANOS)
    .map(
      (k) => `
      <button type="button" class="anatomia-3d__chip ${activeKey === k ? 'is-active' : ''}" data-org-chip="${k}">
        <span aria-hidden="true">${ICONS[k] || '•'}</span>
        ${escapeHtml(ORGANOS[k].nombre)}
      </button>`
    )
    .join('');
}

export function render(container) {
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Anatomía</span>
      <h1>Modelo interactivo 3D</h1>
      <p>Gira el cuerpo con el ratón, toca un órgano para conocerlo, o usa los atajos. Revisa también las patologías frecuentes.</p>
    </div>

    <div class="anatomia">
      <div class="anatomia__modelo">
        <div class="anatomia-3d" id="anatomia-3d-host" aria-label="Modelo anatómico 3D del cuerpo humano"></div>

        <div class="anatomia-3d__tools">
          <button type="button" class="btn btn--ghost btn--sm" data-3d-rotate>⟳ Girar</button>
          <button type="button" class="btn btn--ghost btn--sm" data-3d-reset>⊹ Centrar</button>
          <span class="anatomia-3d__hint">Arrastra para rotar · rueda para zoom</span>
        </div>

        <div class="anatomia-3d__chips">
          ${chipsHtml('')}
        </div>
      </div>

      <div class="anatomia__info">
        <div class="stu-panel">
          <h3 class="stu-subhead">Selecciona un órgano</h3>
          <p class="muted" data-organo-default>Pulsa sobre un órgano del cuerpo 3D o un atajo para ver su descripción y sistema.</p>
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

  const host = container.querySelector('#anatomia-3d-host');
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

  let activeChip = null;

  function selectOrgan(key) {
    const organo = ORGANOS[key];
    if (!organo) return;

    container.querySelectorAll('[data-org-chip]').forEach((c) => {
      c.classList.toggle('is-active', c.dataset.orgChip === key);
    });
    activeChip = key;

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
  }

  /* Atajos: chips de selección rápida */
  container.querySelectorAll('[data-org-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.orgChip;
      selectOrgan(key);
      if (scene) scene.select(key);
    });
  });

  const rotateBtn = container.querySelector('[data-3d-rotate]');
  const resetBtn = container.querySelector('[data-3d-reset]');

  let scene = null;

  if (canUseWebGL()) {
    scene = createAnatomiaScene(host, { onSelect: selectOrgan });
  }

  if (scene) {
    rotateBtn.addEventListener('click', () => {
      const willRotate = !rotateBtn.classList.contains('is-active');
      rotateBtn.classList.toggle('is-active', willRotate);
      scene.setAutoRotate(willRotate);
    });
    resetBtn.addEventListener('click', () => {
      scene.resetView();
      rotateBtn.classList.remove('is-active');
    });
    /* Selección inicial amigable: pulmones */
    selectOrgan('pulmones');
    scene.select('pulmones');
  } else {
    host.innerHTML = `
      <div class="anatomia-3d__fallback">
        <p>Tu navegador o dispositivo no puede mostrar el modelo 3D (WebGL no disponible).</p>
        <p class="muted">Puedes explorar los órganos con los atajos de la derecha.</p>
      </div>
    `;
    rotateBtn.hidden = true;
    resetBtn.hidden = true;
  }

  return function cleanup() {
    if (scene) scene.dispose();
    scene = null;
  };
}