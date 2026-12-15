/* ============================================
   views/estudiante/anatomia.js
   Anatomía:
   - Modelo interactivo 3D del cuerpo humano
     (WebGL / Three.js) con órganos clicables
   - Ficha de enfermería por órgano
   - Patologías frecuentes por sistema

   La selección de un órgano alimenta tres
   bloques: el resaltado del modelo, la ficha
   de cuidados y el filtro de patologías.
   ============================================ */

import { escapeHtml } from '../../router.js';
import { canUseWebGL, createAnatomiaScene } from '../../anatomia-3d.js';

/* ---------- Contenido clínico ---------- */

const ORGANOS = {
  cerebro: {
    nombre: 'Cerebro',
    sistema: 'Sistema nervioso',
    icono: '🧠',
    resumen:
      'Dirige la función motora, sensitiva y cognitiva. Su valoración se centra en el nivel de conciencia, la respuesta pupilar y los signos de focalización.',
    cuidados: [
      'Valorar el nivel de conciencia, las pupilas y cualquier signo de focalización.',
      'Aplicar medidas de seguridad: barandas altas, cama baja y control del riesgo de caída.',
      'Orientar en tiempo, espacio y persona; evitar la contención innecesaria.',
    ],
    estructuras: [
      {
        nombre: 'Médula espinal',
        sistema: 'Sistema nervioso',
        info: 'Conduce los impulsos entre el encéfalo y el resto del cuerpo. Una lesión medular produce pérdida de fuerza y de sensibilidad por debajo del nivel afectado.',
      },
      {
        nombre: 'Cerebelo',
        sistema: 'Sistema nervioso',
        info: 'Coordina el equilibrio, la postura y la precisión del movimiento. Su alteración se manifiesta como ataxia y marcha inestable.',
      },
    ],
  },
  pulmones: {
    nombre: 'Pulmones',
    sistema: 'Sistema respiratorio',
    icono: '🫁',
    resumen:
      'Realizan el intercambio gaseoso (O₂/CO₂). La valoración se apoya en la frecuencia respiratoria, la saturación, la auscultación y el trabajo respiratorio.',
    cuidados: [
      'Vigilar FR, SpO₂, uso de músculos accesorios y coloración de la piel.',
      'Auscultar ambos campos pulmonares antes y después de la fisioterapia.',
      'Favorecer la expansión torácica: posición semi-Fowler y ejercicios respiratorios.',
    ],
    estructuras: [
      {
        nombre: 'Tráquea',
        sistema: 'Sistema respiratorio',
        info: 'Vía aérea principal. Su obstrucción es una emergencia: valorar estridor, tiraje y capacidad de hablar.',
      },
      {
        nombre: 'Alvéolos',
        sistema: 'Sistema respiratorio',
        info: 'Lugar donde ocurre el intercambio de gases. En la neumonía se llenan de exudado y la difusión cae.',
      },
    ],
  },
  corazon: {
    nombre: 'Corazón',
    sistema: 'Sistema cardiovascular',
    icono: '❤️',
    resumen:
      'Bomba central del circuito: impulsa la sangre a la circulación pulmonar y sistémica. Se valora con pulso, presión arterial, ruidos cardíacos y perfusión periférica.',
    cuidados: [
      'Controlar PA, FC y pulso; anotar los cambios con el cambio de posición.',
      'Vigilar signos de bajo gasto: piel fría, oliguria y confusión.',
      'Educar en adherencia, dieta baja en sodio y control de peso diario.',
    ],
    estructuras: [
      {
        nombre: 'Aorta',
        sistema: 'Sistema cardiovascular',
        info: 'Distribuye la sangre oxigenada al organismo. Su presión es la que se mide como presión arterial sistólica.',
      },
      {
        nombre: 'Arterias coronarias',
        sistema: 'Sistema cardiovascular',
        info: 'Riegan el propio músculo cardíaco. Su oclusión produce el infarto agudo de miocardio.',
      },
    ],
  },
  higado: {
    nombre: 'Hígado',
    sistema: 'Sistema digestivo / hepatobiliar',
    icono: '🟤',
    resumen:
      'Metaboliza nutrientes y fármacos, detoxifica y sintetiza proteínas y factores de coagulación. Su fallo altera la coagulación y el nivel de conciencia.',
    cuidados: [
      'Vigilar ictericia, color de orina y heces, y el estado de la piel (prurito).',
      'Controlar pruebas de coagulación y signos de sangrado en encías o heces.',
      'Evitar hepatotóxicos (alcohol, paracetamol en exceso) y ajustar dosis.',
    ],
    estructuras: [
      {
        nombre: 'Vesícula biliar',
        sistema: 'Sistema digestivo',
        info: 'Almacena y concentra la bilis para digerir las grasas. Su inflamación produce dolor en hipocondrio derecho tras las comidas.',
      },
      {
        nombre: 'Vena porta',
        sistema: 'Sistema cardiovascular',
        info: 'Lleva sangre del intestino al hígado. En la cirrosis la presión aumenta y aparece ascitis y varices esofágicas.',
      },
    ],
  },
  estomago: {
    nombre: 'Estómago',
    sistema: 'Sistema digestivo',
    icono: '🟠',
    resumen:
      'Realiza la digestión química y mecánica y actúa como primera barrera frente a fármacos irritantes. Se valora la tolerancia oral, el dolor y las características del vómito.',
    cuidados: [
      'Valorar tolerancia oral, náuseas, vómitos y su aspecto.',
      'Fraccionar las comidas y evitar AINE, alcohol y tabaco.',
      'Vigilar signos de sangrado digestivo: melena y hematemesis.',
    ],
    estructuras: [
      {
        nombre: 'Páncreas',
        sistema: 'Digestivo + endocrino',
        info: 'Produce enzimas digestivas e insulina. Su afectación explica la diabetes tipo 2 y la pancreatitis aguda.',
      },
      {
        nombre: 'Intestino delgado',
        sistema: 'Sistema digestivo',
        info: 'Absorbe la mayor parte de los nutrientes. Su alteración produce diarrea, distensión y déficit nutricional.',
      },
    ],
  },
  rinones: {
    nombre: 'Riñones',
    sistema: 'Sistema urinario',
    icono: '🫘',
    resumen:
      'Filtran la sangre y regulan líquidos, electrolitos y el equilibrio ácido-base. Cuando fallan hay que ajustar las dosis de los fármacos.',
    cuidados: [
      'Balance hídrico estricto y peso diario en la misma báscula.',
      'Vigilar diuresis, creatinina, electrolitos y potasio.',
      'Ajustar los fármacos al eGFR y evitar nefrotóxicos.',
    ],
    estructuras: [
      {
        nombre: 'Uréteres',
        sistema: 'Sistema urinario',
        info: 'Transportan la orina del riñón a la vejiga. Un cálculo impactado produce cólico renal intenso.',
      },
      {
        nombre: 'Vejiga',
        sistema: 'Sistema urinario',
        info: 'Almacena la orina hasta la micción. Su retención se detecta con globo vesical y dolor suprapúbico.',
      },
    ],
  },
};

const ORDEN_ORGANOS = ['cerebro', 'pulmones', 'corazon', 'higado', 'estomago', 'rinones'];

const PATOLOGIAS = [
  {
    id: 'iam',
    organo: 'corazon',
    nombre: 'Infarto agudo de miocardio',
    resumen: 'Oclusión de una arteria coronaria con necrosis del músculo cardíaco. El tiempo de reperfusión define el pronóstico.',
    cuidados: ['ECG en los primeros 10 minutos y vía venosa permeable.', 'Monitorizar ritmo, dolor y tiempos puerta-balón.'],
    prioridad: true,
  },
  {
    id: 'hta',
    organo: 'corazon',
    nombre: 'Hipertensión arterial',
    resumen: 'Presión arterial mantenida en 140/90 mmHg o más. Suele ser asintomática y el daño aparece en los órganos diana.',
    cuidados: ['Educar en dieta baja en sodio, peso y actividad física.', 'Verificar la técnica de medición y la adherencia.'],
  },
  {
    id: 'ic',
    organo: 'corazon',
    nombre: 'Insuficiencia cardíaca',
    resumen: 'El corazón no bombea lo suficiente para la demanda del organismo, con congestión pulmonar o sistémica.',
    cuidados: ['Balance hídrico estricto y peso diario.', 'Posición semi-Fowler y vigilancia de disnea y edemas.'],
  },
  {
    id: 'epoc',
    organo: 'pulmones',
    nombre: 'EPOC',
    resumen: 'Obstrucción crónica y poco reversible del flujo aéreo, casi siempre ligada al consumo de tabaco.',
    cuidados: ['Enseñar la técnica inhalatoria y el uso del espaciador.', 'Oxigenoterapia controlada (1-2 L/min) y vacunación.'],
  },
  {
    id: 'asma',
    organo: 'pulmones',
    nombre: 'Asma bronquial',
    resumen: 'Inflamación reversible de la vía aérea con broncoconstricción episódica y sibilancias.',
    cuidados: ['Reforzar el plan de acción escrito y el inhalador de rescate.', 'Identificar y evitar desencadenantes: polvo, humo, frío.'],
  },
  {
    id: 'neumonia',
    organo: 'pulmones',
    nombre: 'Neumonía',
    resumen: 'Infección del parénquima pulmonar con fiebre, tos y consolidación en la radiografía.',
    cuidados: ['Vigilar FR, SpO₂ y temperatura; fomentar la hidratación.', 'Fisioterapia respiratoria y antibiótico a la hora indicada.'],
  },
  {
    id: 'acv',
    organo: 'cerebro',
    nombre: 'Accidente cerebrovascular',
    resumen: 'Interrupción del flujo sanguíneo cerebral. Cada minuto sin tratamiento destruye tejido nervioso.',
    cuidados: ['Registrar la hora exacta de inicio de los síntomas.', 'No dar nada por boca hasta valorar la deglución.'],
    prioridad: true,
  },
  {
    id: 'epilepsia',
    organo: 'cerebro',
    nombre: 'Crisis epiléptica',
    resumen: 'Descarga neuronal anormal y sincrónica que produce convulsión, pérdida de conciencia o ausencias.',
    cuidados: ['Proteger la cabeza y no introducir nada en la boca.', 'Registrar duración, tipo de movimiento y estado posterior.'],
  },
  {
    id: 'cirrosis',
    organo: 'higado',
    nombre: 'Cirrosis hepática',
    resumen: 'Fibrosis progresiva del hígado con pérdida de función, hipertensión portal y riesgo de sangrado.',
    cuidados: ['Vigilar ictericia, ascitis y signos de sangrado digestivo.', 'Controlar coagulación y nivel de conciencia (encefalopatía).'],
  },
  {
    id: 'colelitiasis',
    organo: 'higado',
    nombre: 'Colelitiasis y colecistitis',
    resumen: 'Cálculos en la vesícula que pueden inflamarla y obstruir la vía biliar.',
    cuidados: ['Valorar dolor en hipocondrio derecho y signo de Murphy.', 'Dieta baja en grasas y vigilancia de ictericia o fiebre.'],
  },
  {
    id: 'gastritis',
    organo: 'estomago',
    nombre: 'Gastritis y úlcera péptica',
    resumen: 'Inflamación o lesión de la mucosa gástrica, a menudo por Helicobacter pylori o por AINE.',
    cuidados: ['Comidas fraccionadas y evitar AINE, alcohol y tabaco.', 'Vigilar melena, hematemesis y dolor epigástrico.'],
  },
  {
    id: 'dm2',
    organo: 'estomago',
    nombre: 'Diabetes mellitus tipo 2',
    resumen: 'Resistencia a la insulina con hiperglucemia sostenida; el páncreas pierde la capacidad de compensar.',
    cuidados: ['Glucemia capilar y educación sobre la hipoglucemia.', 'Revisión diaria de los pies y cuidado de la piel.'],
  },
  {
    id: 'erc',
    organo: 'rinones',
    nombre: 'Insuficiencia renal crónica',
    resumen: 'Pérdida progresiva del filtrado glomerular con retención de toxinas y alteración de electrolitos.',
    cuidados: ['Balance hídrico, peso diario y control de la diuresis.', 'Ajustar fármacos al eGFR y vigilar potasio y creatinina.'],
  },
  {
    id: 'itu',
    organo: 'rinones',
    nombre: 'Infección urinaria',
    resumen: 'Infección de la vía urinaria, desde la cistitis hasta la pielonefritis con fiebre y dolor lumbar.',
    cuidados: ['Fomentar la ingesta de líquidos y la micción frecuente.', 'Vigilar fiebre, dolor lumbar y aspecto de la orina.'],
  },
];

/* ---------- Plantillas ---------- */

function chipsHtml() {
  return ORDEN_ORGANOS.map(
    (k) => `
      <button type="button" class="anat-chip" data-org-chip="${k}" aria-pressed="false">
        <span aria-hidden="true">${ORGANOS[k].icono}</span>
        ${escapeHtml(ORGANOS[k].nombre)}
      </button>`
  ).join('');
}

function fallbackHtml() {
  return `
    <div class="anat-fallback">
      <p class="anat-fallback__title">Este dispositivo no puede mostrar el modelo 3D</p>
      <div class="anat-fallback__grid">
        ${ORDEN_ORGANOS.map(
          (k) => `
          <button type="button" class="anat-fallback__btn" data-org-chip="${k}" aria-pressed="false">
            <span class="anat-fallback__icon" aria-hidden="true">${ORGANOS[k].icono}</span>
            <strong>${escapeHtml(ORGANOS[k].nombre)}</strong>
            <small>${escapeHtml(ORGANOS[k].sistema)}</small>
          </button>`
        ).join('')}
      </div>
    </div>`;
}

function fichaHtml(key) {
  const o = ORGANOS[key];
  const patologias = PATOLOGIAS.filter((p) => p.organo === key);

  return `
    <span class="anat-badge">${escapeHtml(o.sistema)}</span>
    <h2 class="anat-panel__title">${escapeHtml(o.nombre)}</h2>
    <p class="anat-panel__lead">${escapeHtml(o.resumen)}</p>

    <h3 class="anat-panel__h3">Cuidados de enfermería</h3>
    <ul class="anat-cuidados">
      ${o.cuidados.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <h3 class="anat-panel__h3">Estructuras relacionadas</h3>
    <div class="anat-structs">
      ${o.estructuras
        .map(
          (e) => `
        <details class="anat-struct">
          <summary>
            <span class="anat-struct__name">${escapeHtml(e.nombre)}</span>
            <span class="anat-struct__sys">${escapeHtml(e.sistema)}</span>
          </summary>
          <p>${escapeHtml(e.info)}</p>
        </details>`
        )
        .join('')}
    </div>

    <h3 class="anat-panel__h3">Patologías frecuentes</h3>
    <div class="anat-links">
      ${patologias
        .map(
          (p) => `
        <button type="button" class="anat-link" data-goto-pat="${p.id}">
          <span>${escapeHtml(p.nombre)}</span>
          <span aria-hidden="true">→</span>
        </button>`
        )
        .join('')}
    </div>
  `;
}

function pathoHtml(p) {
  const o = ORGANOS[p.organo];
  return `
    <article class="anat-patho" data-pat="${p.id}">
      <div class="anat-patho__top">
        <span class="anat-patho__org"><span aria-hidden="true">${o.icono}</span>${escapeHtml(o.nombre)}</span>
        ${p.prioridad ? '<span class="anat-patho__flag">Alta vigilancia</span>' : ''}
      </div>
      <h3>${escapeHtml(p.nombre)}</h3>
      <p>${escapeHtml(p.resumen)}</p>
      <ul class="anat-patho__list">
        ${p.cuidados.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
      </ul>
      <button type="button" class="anat-patho__cta" data-ver-organo="${p.organo}">
        Ver ${escapeHtml(o.nombre)} en 3D <span aria-hidden="true">→</span>
      </button>
    </article>`;
}

/* ---------- Vista ---------- */

export function render(container) {
  const reduceMotion =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Anatomía</span>
      <h1>El cuerpo humano, órgano por órgano</h1>
      <p>Gira el modelo, elige un órgano y revisa su función, los cuidados de enfermería y las patologías más frecuentes.</p>
    </div>

    <div class="anat-hero" data-anat-hero>
      <section class="anat-stage" aria-labelledby="anat-stage-title">
        <div class="anat-stage__head">
          <div>
            <h2 class="anat-stage__title" id="anat-stage-title">Modelo 3D</h2>
            <p class="anat-stage__sub" id="anat-stage-hint">Arrastra para rotar · rueda o pinza para acercar</p>
          </div>
          <div class="anat-stage__tools">
            <button type="button" class="anat-tool" data-3d-rotate aria-pressed="false">Girar</button>
            <button type="button" class="anat-tool" data-3d-reset>Centrar</button>
          </div>
        </div>

        <div
          class="anat-stage__canvas"
          id="anatomia-3d-host"
          aria-label="Modelo anatómico 3D del cuerpo humano"
          aria-describedby="anat-stage-hint"
        ></div>

        <div class="anat-chips" role="group" aria-label="Seleccionar órgano">
          ${chipsHtml()}
        </div>
      </section>

      <aside class="anat-panel" aria-labelledby="anat-panel-title">
        <h2 class="sr-only" id="anat-panel-title">Ficha del órgano seleccionado</h2>
        <div data-anat-ficha></div>
      </aside>
    </div>

    <p class="sr-only" role="status" data-anat-status></p>

    <section class="anat-pathos" aria-labelledby="anat-pathos-title">
      <div class="anat-pathos__head">
        <div>
          <h2 class="h2-inline" id="anat-pathos-title">Patologías frecuentes</h2>
          <p class="anat-pathos__sub" data-pathos-resumen></p>
        </div>
        <div class="anat-filters" role="group" aria-label="Filtrar patologías por órgano" data-pathos-filtros></div>
      </div>
      <div class="anat-pathos__grid" data-pathos-grid></div>
    </section>
  `;

  const host = container.querySelector('#anatomia-3d-host');
  const heroEl = container.querySelector('[data-anat-hero]');
  const panelEl = container.querySelector('.anat-panel');
  const fichaEl = container.querySelector('[data-anat-ficha]');
  const statusEl = container.querySelector('[data-anat-status]');
  const filtrosEl = container.querySelector('[data-pathos-filtros]');
  const gridEl = container.querySelector('[data-pathos-grid]');
  const resumenEl = container.querySelector('[data-pathos-resumen]');
  const pathosEl = container.querySelector('.anat-pathos');
  const rotateBtn = container.querySelector('[data-3d-rotate]');
  const resetBtn = container.querySelector('[data-3d-reset]');

  let scene = null;
  let seleccion = null;
  let filtro = null;
  let flashTimer = null;

  const scrollBehavior = () => (reduceMotion ? 'auto' : 'smooth');

  /* Desplazamiento tolerante: algunos entornos (p. ej. pruebas en jsdom)
     no implementan scrollIntoView. */
  function desplazar(el, block = 'start') {
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: scrollBehavior(), block });
    }
  }

  /* ---------- Ficha y selección ---------- */

  function marcarChips(key) {
    container.querySelectorAll('[data-org-chip]').forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.orgChip === key));
    });
  }

  function seleccionar(key, { desdeUsuario = false } = {}) {
    const organo = ORGANOS[key];
    if (!organo) return;

    seleccion = key;
    fichaEl.innerHTML = fichaHtml(key);
    marcarChips(key);
    if (statusEl) {
      statusEl.textContent = `Órgano seleccionado: ${organo.nombre}. ${organo.sistema}.`;
    }
    if (scene) scene.select(key);

    /* Si el usuario eligió el órgano, las patologías de abajo lo siguen. */
    if (desdeUsuario) {
      filtrarPor(key);
      revelarPanel();
    }
  }

  function revelarPanel() {
    if (!window.matchMedia || !window.matchMedia('(max-width: 980px)').matches) return;
    desplazar(panelEl, 'nearest');
  }

  /* ---------- Patologías ---------- */

  function pintarFiltros() {
    const items = [{ key: null, label: 'Todas', icono: '✦' }].concat(
      ORDEN_ORGANOS.map((k) => ({ key: k, label: ORGANOS[k].nombre, icono: ORGANOS[k].icono }))
    );
    filtrosEl.innerHTML = items
      .map(
        (i) => `
      <button type="button" class="anat-filter" data-filtro="${i.key || ''}" aria-pressed="${(filtro || '') === (i.key || '')}">
        <span aria-hidden="true">${i.icono}</span>${escapeHtml(i.label)}
      </button>`
      )
      .join('');
  }

  function pintarPathos() {
    const lista = filtro ? PATOLOGIAS.filter((p) => p.organo === filtro) : PATOLOGIAS;
    resumenEl.textContent = filtro
      ? `${lista.length} de ${PATOLOGIAS.length} patologías · ${ORGANOS[filtro].nombre}`
      : `${PATOLOGIAS.length} patologías sobre ${ORDEN_ORGANOS.length} órganos`;
    gridEl.innerHTML = lista.map(pathoHtml).join('');
  }

  function filtrarPor(key) {
    filtro = key && ORGANOS[key] ? key : null;
    pintarFiltros();
    pintarPathos();
  }

  function irAPatologia(id) {
    const card = gridEl.querySelector(`[data-pat="${id}"]`);
    if (!card) return;
    desplazar(card, 'center');
    card.classList.remove('is-flash');
    void card.offsetWidth;
    card.classList.add('is-flash');
    if (flashTimer) window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => card.classList.remove('is-flash'), 1800);
    const cta = card.querySelector('[data-ver-organo]');
    if (cta) cta.focus({ preventScroll: true });
  }

  /* ---------- Delegación de eventos ---------- */

  container.addEventListener('click', (e) => {
    const objetivo = e.target;

    const filtroBtn = objetivo.closest('[data-filtro]');
    if (filtroBtn) {
      filtrarPor(filtroBtn.dataset.filtro || null);
      return;
    }

    const chip = objetivo.closest('[data-org-chip]');
    if (chip) {
      seleccionar(chip.dataset.orgChip, { desdeUsuario: true });
      return;
    }

    const verOrgano = objetivo.closest('[data-ver-organo]');
    if (verOrgano) {
      const key = verOrgano.dataset.verOrgano;
      seleccionar(key, { desdeUsuario: true });
      desplazar(heroEl, 'start');
      return;
    }

    const irA = objetivo.closest('[data-goto-pat]');
    if (irA) {
      const pat = PATOLOGIAS.find((p) => p.id === irA.dataset.gotoPat);
      if (!pat) return;
      if (seleccion !== pat.organo) seleccionar(pat.organo);
      filtrarPor(pat.organo);
      desplazar(pathosEl, 'start');
      irAPatologia(pat.id);
    }
  });

  /* ---------- Escena 3D ---------- */

  function pintarEstadoGiro(activo) {
    if (!rotateBtn) return;
    rotateBtn.setAttribute('aria-pressed', String(!!activo));
  }

  if (canUseWebGL()) {
    scene = createAnatomiaScene(host, {
      onSelect: (key) => seleccionar(key, { desdeUsuario: true }),
      onRotateChange: pintarEstadoGiro,
      autoRotate: !reduceMotion,
    });
  }

  if (scene) {
    pintarEstadoGiro(!reduceMotion);
    rotateBtn.addEventListener('click', () => {
      const activo = rotateBtn.getAttribute('aria-pressed') === 'true';
      scene.setAutoRotate(!activo);
    });
    resetBtn.addEventListener('click', () => scene.resetView());
  } else {
    if (host) {
      host.classList.add('anat-stage__canvas--fallback');
      host.innerHTML = fallbackHtml();
    }
    const hintEl = container.querySelector('#anat-stage-hint');
    if (hintEl) hintEl.textContent = 'Elige un órgano de la lista para leer su ficha y sus patologías.';
    rotateBtn.hidden = true;
    resetBtn.hidden = true;
  }

  /* ---------- Arranque ---------- */

  pintarFiltros();
  pintarPathos();
  seleccionar('pulmones');

  return function cleanup() {
    if (flashTimer) window.clearTimeout(flashTimer);
    flashTimer = null;
    if (scene) scene.dispose();
    scene = null;
  };
}
