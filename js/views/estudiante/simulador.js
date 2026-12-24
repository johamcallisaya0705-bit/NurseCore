import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const CASES = [
  {
    id: 'sep-01', specialty: 'EMERGENCIAS', difficulty: 'Intermedio', nivel: 'Intermedio',
    title: 'Px con fiebre y signos de hipoperfusión',
    patient: 'Hombre, 65 años. Antecedente de hipertensión.',
    estadoGeneral: 'Paciente decaído, diaforético, piel fría, llenado capilar > 3 seg. Sensorio conservado pero lento.',
    descripcion: 'Ingresa por fiebre de 24 h, disnea y disminución de la diuresis. A la valoración presenta taquicardia, hipotensión y saturación limítrofe. Se sospecha proceso infeccioso sistémico con compromiso hemodinámico.',
    antecedentes: 'Hipertensión arterial desde hace 10 años (tratamiento irregular). No DM conocida. Cirugía abdominal hace 1 mes. Niega tabaquismo.',
    laboratorio: 'Leucocitos: 16,800/mm³ (neutrofilia 86%) · Hb: 12.1 g/dL · Plaquetas: 138,000/mm³ · Lactato: 3.4 mmol/L · PCR: 120 mg/L · Creatinina: 1.6 mg/dL.',
    vitals: { fc: 110, fr: 25, pa: '90/60', spo2: 91, temp: 38.5 },
    hemograma: 'Leucocitos: 16,800/mm³ (neutrofilia 86%) · Hemoglobina: 12.1 g/dL · Plaquetas: 138,000/mm³ · Lactato: 3.4 mmol/L',
    alergias: 'Penicilina (rash cutáneo)',
    questions: [
      {
        q: '¿Cuál es la primera intervención prioritaria como enfermera?',
        options: [
          { text: 'Administrar antipirético VO y reevaluar en 2 horas.', correct: false, feedback: 'Retrasa la atención de una posible sepsis con hipoperfusión.' },
          { text: 'Valorar ABC, administrar oxígeno y avisar al equipo por posible sepsis/hipoperfusión.', correct: true, feedback: 'Correcto: prioriza oxigenación, valoración inicial y activación de respuesta oportuna.' },
          { text: 'Indicar reposo absoluto y esperar resultado de hemocultivos.', correct: false, feedback: 'Esperar sin estabilizar compromete la perfusión y oxigenación.' },
          { text: 'Canalizar vía y administrar antibiótico sin verificar alergias.', correct: false, feedback: 'La vía es necesaria, pero nunca se administra medicación sin verificar alergias (penicilina).' },
        ],
        answer: 'Priorizar ABC, oxigenoterapia, monitorización y aviso al equipo ante signos de sepsis/hipoperfusión; toda medicación se verifica con alergias.'
      },
      {
        q: '¿Cuál es el Dx de Enfermería prioritario?',
        options: [
          { text: 'Perfusión tisular periférica ineficaz relacionada con hipoperfusión secundaria a proceso infeccioso.', correct: true, feedback: 'Correcto: se evidencia por hipotensión, taquicardia, piel fría y lactato elevado.' },
          { text: 'Estreñimiento funcional relacionado con inmovilidad.', correct: false, feedback: 'No es la prioridad ante signos de hipoperfusión.' },
          { text: 'Riesgo de lesión por presión.', correct: false, feedback: 'Es un riesgo secundario, no la prioridad inmediata.' },
          { text: 'Déficit de autocuidado en la alimentación.', correct: false, feedback: 'No corresponde al problema agudo presentado.' },
        ],
        answer: 'Perfusión tisular periférica ineficaz / deterioro del intercambio gaseoso relacionados con sepsis e hipoperfusión.'
      },
      {
        q: '¿Qué intervención de Enfermería es la más segura considerando sus alergias?',
        options: [
          { text: 'Administrar amoxicilina IV inmediata.', correct: false, feedback: 'Contraindicado: el paciente refiere alergia a penicilina.' },
          { text: 'Verificar alergias, etiquetar alerta y confirmar antibiótico alternativo prescrito antes de administrar.', correct: true, feedback: 'Correcto: seguridad del paciente y administración segura de medicamentos.' },
          { text: 'Omitir el reporte de alergia porque es solo un rash.', correct: false, feedback: 'Toda alergia debe registrarse y considerarse antes de administrar.' },
          { text: 'Administrar cualquier betalactámico a dosis baja.', correct: false, feedback: 'Riesgo de reacción; se debe evitar y consultar alternativa.' },
        ],
        answer: 'Verificar alergias, registrar alerta y confirmar esquema antibiótico alternativo seguro antes de administrar.'
      },
    ],
  },
  {
    id: 'ped-01', specialty: 'PEDIATRÍA', difficulty: 'Básico', nivel: 'Básico',
    title: 'Lactante con dificultad respiratoria',
    patient: 'Niña, 8 meses. Cuadro de 3 días de tos y fiebre.',
    estadoGeneral: 'Irritable, con tiraje subcostal leve, aleteo nasal ocasional. Acepta lactancia con dificultad.',
    descripcion: 'Lactante con rinorrea, tos y fiebre progresiva. Presenta aumento del trabajo respiratorio y saturación en límite bajo para la edad.',
    antecedentes: 'Nacida a término, vacunas al día. Sin hospitalizaciones previas. Contacto familiar con infección respiratoria.',
    laboratorio: 'Leucocitos: 11,200/mm³ (predominio linfocitario) · Hb: 11.4 g/dL · Plaquetas: 290,000/mm³ · PCR: 18 mg/L.',
    vitals: { fc: 150, fr: 52, pa: '85/50', spo2: 93, temp: 38.2 },
    hemograma: 'Leucocitos: 11,200/mm³ (predominio linfocitario) · Hemoglobina: 11.4 g/dL · Plaquetas: 290,000/mm³',
    alergias: 'Niega alergias conocidas (NKDA)',
    questions: [
      {
        q: '¿Cuál es la primera intervención prioritaria como enfermera?',
        options: [
          { text: 'Posicionar, valorar vía aérea/respiración y administrar oxígeno según indicación.', correct: true, feedback: 'Correcto: prioriza la oxigenación y el trabajo respiratorio.' },
          { text: 'Iniciar alimentación forzada para evitar deshidratación.', correct: false, feedback: 'Con dificultad respiratoria puede aumentar riesgo de aspiración.' },
          { text: 'Esperar a que la fiebre baje sola.', correct: false, feedback: 'No aborda la dificultad respiratoria ni la fiebre.' },
          { text: 'Realizar ejercicios físicos para expandir pulmones.', correct: false, feedback: 'Inapropiado para lactante con distrés respiratorio.' },
        ],
        answer: 'Valorar respiración, posicionar, oxigenoterapia según indicación y monitorizar saturación/signos.'
      },
      {
        q: '¿Cuál es el Dx de Enfermería más adecuado?',
        options: [
          { text: 'Patrón respiratorio ineficaz relacionado con proceso infeccioso de vías respiratorias.', correct: true, feedback: 'Correcto: taquipnea, tiraje y saturación disminuida lo sustentan.' },
          { text: 'Riesgo de estreñimiento.', correct: false, feedback: 'No es prioritario ni relacionado al cuadro.' },
          { text: 'Movilidad física deteriorada.', correct: false, feedback: 'No es el problema principal.' },
          { text: 'Déficit de volumen de líquidos por sangrado.', correct: false, feedback: 'No hay evidencia de sangrado.' },
        ],
        answer: 'Patrón respiratorio ineficaz / deterioro del intercambio gaseoso.'
      }
    ],
  },
  {
    id: 'ger-01', specialty: 'GERIATRÍA', difficulty: 'Avanzado', nivel: 'Avanzado',
    title: 'Adulto mayor con caída y confusión',
    patient: 'Mujer, 82 años. Encontrada en el suelo; confusa.',
    estadoGeneral: 'Desorientada en tiempo y espacio, Glasgow 13/15, dolor en cadera derecha a la movilización.',
    descripcion: 'Ingresa tras caída en domicilio. Familiar refiere episodios de confusión reciente y disminución de ingesta. Se debe descartar causa traumática, infecciosa o metabólica.',
    antecedentes: 'HTA, artrosis, polifarmacia. Usa antihipertensivo y analgésico ocasional. Antecedente de caídas.',
    laboratorio: 'Leucocitos: 10,900/mm³ · Hb: 10.8 g/dL · Plaquetas: 215,000/mm³ · Glucemia capilar: 68 mg/dL · Sodio: 131 mEq/L.',
    vitals: { fc: 96, fr: 20, pa: '138/82', spo2: 95, temp: 36.8 },
    hemograma: 'Leucocitos: 10,900/mm³ · Hemoglobina: 10.8 g/dL · Plaquetas: 215,000/mm³ · Glucemia capilar: 68 mg/dL',
    alergias: 'Sulfamidas (urticaria)',
    questions: [
      {
        q: '¿Cuál es la primera intervención prioritaria como enfermera?',
        options: [
          { text: 'Levantarla rápidamente para evitar rigidez.', correct: false, feedback: 'Puede agravar una lesión traumática no evaluada.' },
          { text: 'Valorar ABC, estado neurológico, glucemia y posible lesión antes de movilizar.', correct: true, feedback: 'Correcto: seguridad, valoración neurológica y causas reversibles (hipoglucemia).' },
          { text: 'Administrar sedante para calmar la confusión.', correct: false, feedback: 'Puede empeorar el delirium y ocultar signos clínicos.' },
          { text: 'Dejarla en observación sin monitorización.', correct: false, feedback: 'Requiere valoración y vigilancia inmediata.' },
        ],
        answer: 'Valorar ABC, neurológico, glucemia y trauma antes de movilizar; prevenir nuevas caídas.'
      },
      {
        q: '¿Cuál es el Dx de Enfermería prioritario?',
        options: [
          { text: 'Confusión aguda relacionada con alteración metabólica/neurológica evidenciada por desorientación.', correct: true, feedback: 'Correcto: hay desorientación y factores como hipoglucemia/hiponatremia posibles.' },
          { text: 'Lactancia materna ineficaz.', correct: false, feedback: 'No aplica al caso.' },
          { text: 'Riesgo de sangrado por herida quirúrgica.', correct: false, feedback: 'No hay herida quirúrgica reportada.' },
          { text: 'Diarrea.', correct: false, feedback: 'No hay datos de diarrea.' },
        ],
        answer: 'Confusión aguda y riesgo de lesión relacionados con caída y alteraciones metabólicas.'
      }
    ],
  },
];

function findCase(id) { return CASES.find((c) => c.id === id) || CASES[0]; }

export function render(container) {
  let selected = CASES[0];
  let step = 0;
  let selectedOption = null;
  let answered = false;
  let showAntecedentes = false;
  let showLabs = false;

  const specialties = [...new Set(CASES.map((c) => c.specialty))];
  container.innerHTML = `
    <div class="practice-clinical">
      <div class="practice-clinical__head">
        <div>
          <span class="eyebrow">Simulación clínica</span>
          <h2 class="h2-inline" style="margin:2px 0 4px;">Simulador de casos clínicos</h2>
          <p class="stu-hint">Resuelve casos interactivos y recibe retroalimentación inmediata.</p>
        </div>
      </div>
      <div class="field-row" style="margin-bottom:14px;">
        <div class="field"><label for="sim-specialty">Especialidad</label><select id="sim-specialty">${specialties.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select></div>
        <div class="field"><label for="sim-case">Caso</label><select id="sim-case"></select></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="sim-start">Iniciar práctica</button></div>
      </div>
      <div id="sim-body"></div>
    </div>
  `;

  const specialtySelect = container.querySelector('#sim-specialty');
  const caseSelect = container.querySelector('#sim-case');

  function refreshCases() {
    const sp = specialtySelect.value;
    const opts = CASES.filter((c) => c.specialty === sp);
    caseSelect.innerHTML = opts.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)} (${escapeHtml(c.nivel || c.difficulty)})</option>`).join('');
  }
  specialtySelect.addEventListener('change', refreshCases);
  refreshCases();

  function renderCase() {
    const body = container.querySelector('#sim-body');
    const q = selected.questions[step];
    const opts = q.options || [];
    body.innerHTML = `
      <section class="sim-case">
        <div class="sim-case__hero">
          <div>
            <span class="sim-case__specialty">${escapeHtml(selected.specialty)}</span>
            <h3 class="sim-case__title">${escapeHtml(selected.title)}</h3>
            <p class="sim-case__meta">Nivel: <strong>${escapeHtml(selected.nivel || selected.difficulty)}</strong> · ${escapeHtml(selected.patient)}</p>
          </div>
        </div>

        <div class="sim-case__grid">
          <div class="sim-box">
            <h4 class="sim-box__title">Signos vitales</h4>
            <div class="clinical-vitals-grid">
              <span><small>FC</small><strong>${selected.vitals.fc} lpm</strong></span>
              <span><small>FR</small><strong>${selected.vitals.fr} rpm</strong></span>
              <span><small>PA</small><strong>${escapeHtml(selected.vitals.pa)} mmHg</strong></span>
              <span><small>SpO₂</small><strong>${selected.vitals.spo2} %</strong></span>
              <span><small>T°</small><strong>${selected.vitals.temp} °C</strong></span>
            </div>
          </div>
          <div class="sim-box">
            <h4 class="sim-box__title">Estado general</h4>
            <p class="caso-cuerpo">${escapeHtml(selected.estadoGeneral || 'Sin datos.')}</p>
          </div>
        </div>

        <div class="sim-box" style="margin-top:12px;">
          <h4 class="sim-box__title">Descripción detallada del caso clínico</h4>
          <p class="caso-cuerpo">${escapeHtml(selected.descripcion || '')}</p>
          <div class="sim-case__quick">
            <button type="button" class="btn btn--ghost btn--sm" data-sim-toggle="ant">Ver antecedentes</button>
            <button type="button" class="btn btn--ghost btn--sm" data-sim-toggle="lab">Exámenes de laboratorio</button>
          </div>
          <div class="sim-case__extra" data-sim-extra="ant" ${showAntecedentes ? '' : 'hidden'}>
            <strong>Antecedentes</strong>
            <p class="caso-cuerpo">${escapeHtml(selected.antecedentes || 'No registrados.')}</p>
          </div>
          <div class="sim-case__extra" data-sim-extra="lab" ${showLabs ? '' : 'hidden'}>
            <strong>Exámenes de laboratorio</strong>
            <p class="caso-cuerpo">${escapeHtml(selected.laboratorio || selected.hemograma || 'No registrados.')}</p>
            <p class="caso-cuerpo" style="margin-top:6px;"><strong>Alergias:</strong> ${escapeHtml(selected.alergias || 'No registradas.')}</p>
          </div>
        </div>

        <div class="sim-question">
          <div class="sim-question__head">
            <span class="eyebrow">Pregunta ${step + 1} de ${selected.questions.length}</span>
            <h4 class="sim-question__title">${escapeHtml(q.q)}</h4>
          </div>
          <div class="sim-options">
            ${opts.map((o, i) => `
              <label class="sim-option" data-opt-index="${i}">
                <input type="radio" name="sim-opt" value="${i}" ${selectedOption === i ? 'checked' : ''} ${answered ? 'disabled' : ''} />
                <span class="sim-option__marker" aria-hidden="true"></span>
                <span class="sim-option__text">${escapeHtml(o.text)}</span>
                <span class="sim-option__badge" aria-hidden="true"></span>
              </label>`).join('')}
          </div>
          <div id="sim-feedback" class="sim-feedback-wrap"></div>
          <div class="sim-question__actions">
            <button class="btn btn--primary" type="button" id="sim-submit">${answered ? (step + 1 === selected.questions.length ? 'Finalizar' : 'Enviar rpta y continuar →') : 'Enviar rpta y continuar →'}</button>
          </div>
        </div>
      </section>
    `;

    body.querySelectorAll('[data-sim-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-sim-toggle');
        if (key === 'ant') showAntecedentes = !showAntecedentes;
        if (key === 'lab') showLabs = !showLabs;
        renderCase();
      });
    });

    body.querySelectorAll('input[name="sim-opt"]').forEach((inp) => {
      inp.addEventListener('change', () => { selectedOption = Number(inp.value); });
    });

    body.querySelector('#sim-submit').addEventListener('click', () => {
      if (!answered) {
        if (selectedOption === null || !opts[selectedOption]) { notify('Selecciona una respuesta antes de continuar.', 'error'); return; }
        answered = true;
        showFeedback();
        return;
      }
      // continue
      step += 1;
      selectedOption = null;
      answered = false;
      if (step >= selected.questions.length) {
        body.innerHTML = `
          <section class="stu-panel">
            <span class="eyebrow">Simulación completada</span>
            <h2 class="h2-inline">¡Buen trabajo!</h2>
            <p class="muted">Has completado el caso "${escapeHtml(selected.title)}".</p>
            <p>Revisa la retroalimentación y repite el caso para reforzar tu razonamiento clínico.</p>
            <button class="btn btn--primary" type="button" id="sim-restart">Volver a intentar</button>
          </section>`;
        body.querySelector('#sim-restart').addEventListener('click', () => { step = 0; selectedOption = null; answered = false; renderCase(); });
      } else {
        renderCase();
      }
    });
  }

  function showFeedback() {
    const q = selected.questions[step];
    const opts = q.options || [];
    const chosen = opts[selectedOption];
    const correctIndex = opts.findIndex((o) => o.correct);
    // mark options
    container.querySelectorAll('.sim-option').forEach((el) => {
      const idx = Number(el.getAttribute('data-opt-index'));
      el.classList.toggle('is-correct', idx === correctIndex);
      el.classList.toggle('is-wrong', idx === selectedOption && idx !== correctIndex);
      el.classList.toggle('is-selected', idx === selectedOption);
      const input = el.querySelector('input');
      if (input) input.disabled = true;
    });
    const fb = container.querySelector('#sim-feedback');
    const ok = !!chosen?.correct;
    fb.innerHTML = `
      <div class="quiz-feedback ${ok ? 'is-correct' : 'is-wrong'}">
        <strong>${ok ? '✓ Respuesta correcta' : '✗ Respuesta incorrecta'}</strong>
        <p>${escapeHtml(chosen?.feedback || '')}</p>
        ${!ok && correctIndex >= 0 ? `<p><strong>Respuesta esperada:</strong> ${escapeHtml(opts[correctIndex].text)}</p>` : ''}
        <p class="muted" style="margin-top:6px;">${escapeHtml(q.answer || '')}</p>
      </div>`;
    const submit = container.querySelector('#sim-submit');
    if (submit) submit.textContent = step + 1 === selected.questions.length ? 'Finalizar' : 'Enviar rpta y continuar →';
  }

  container.querySelector('#sim-start').addEventListener('click', () => {
    selected = findCase(caseSelect.value);
    step = 0;
    selectedOption = null;
    answered = false;
    showAntecedentes = false;
    showLabs = false;
    renderCase();
  });

  // auto-start first case
  container.querySelector('#sim-start').click();
  return () => {};
}
