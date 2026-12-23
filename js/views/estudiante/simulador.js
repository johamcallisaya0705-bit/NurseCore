import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

const CASES = [
  {
    id: 'sep-01', specialty: 'Emergencias', difficulty: 'Intermedio',
    title: 'Paciente con fiebre y signos de hipoperfusión',
    patient: 'Hombre, 65 años. Antecedente de hipertensión.',
    vitals: { fc: 110, fr: 25, pa: '90/60', spo2: 91, temp: 38.5 },
    hemograma: 'Leucocitos: 16,800/mm³ (neutrofilia 86%) · Hemoglobina: 12.1 g/dL · Plaquetas: 138,000/mm³ · Lactato: 3.4 mmol/L',
    alergias: 'Penicilina (rash cutáneo)',
    questions: [
      { q: '¿Cuál es el Dx médico presuntivo?', answer: 'Sepsis con hipoperfusión tisular (posible shock séptico temprano): taquicardia, taquipnea, hipotensión, hipoxemia, fiebre, leucocitosis con neutrofilia y lactato elevado sugieren infección sistémica con compromiso hemodinámico.' },
      { q: '¿Qué información adicional necesitas y qué debes vigilar según sus alergias?', answer: 'Foco infeccioso, diuresis horaria, función renal, cultivos previos y comorbilidades. Por alergia a penicilina, evitar betalactámicos contraindicados y verificar el esquema antibiótico alternativo con el médico.' },
      { q: '¿Cuál es el Dx de Enfermería?', answer: 'Deterioro del intercambio gaseoso, riesgo de shock y perfusión tisular periférica ineficaz relacionados con proceso infeccioso sistémico e hipoperfusión.' },
      { q: '¿Qué necesidades están comprometidas?', answer: 'Oxigenación, perfusión tisular, termorregulación y eliminación.' },
      { q: '¿Qué intervenciones de Enfermería priorizarías?', answer: 'Oxigenoterapia, monitorización continua, accesos venosos periféricos, líquidos IV según prescripción, control térmico, verificación de alergias antes de administrar antibióticos y aviso oportuno al equipo médico.' },
    ],
  },
  {
    id: 'ped-01', specialty: 'Pediatría', difficulty: 'Básico',
    title: 'Lactante con dificultad respiratoria',
    patient: 'Niña, 8 meses. Cuadro de 3 días de tos y fiebre.',
    vitals: { fc: 150, fr: 52, pa: '85/50', spo2: 93, temp: 38.2 },
    hemograma: 'Leucocitos: 11,200/mm³ (predominio linfocitario) · Hemoglobina: 11.4 g/dL · Plaquetas: 290,000/mm³',
    alergias: 'Niega alergias conocidas (NKDA)',
    questions: [
      { q: '¿Cuál es el Dx médico presuntivo?', answer: 'Infección respiratoria aguda baja (posible bronquiolitis o neumonía viral): taquipnea, taquicardia, hipoxemia leve y fiebre con predominio linfocitario.' },
      { q: '¿Qué información adicional necesitas?', answer: 'Retracciones, sibilancias, alimentación, hidratación, vacunas y antecedentes de prematuridad.' },
      { q: '¿Cuál es el Dx de Enfermería?', answer: 'Deterioro del intercambio gaseoso y patrón respiratorio ineficaz relacionados con inflamación/secreciones de vías respiratorias.' },
      { q: '¿Qué diagnósticos secundarios considerarías?', answer: 'Riesgo de deshidratación, hipertermia y ansiedad familiar.' },
      { q: '¿Qué intervenciones de Enfermería priorizarías?', answer: 'Oxigenoterapia, control de temperatura, hidratación, posición semi-Fowler y educación a cuidadores.' },
    ],
  },
  {
    id: 'ger-01', specialty: 'Geriatría', difficulty: 'Avanzado',
    title: 'Adulto mayor con caída y confusión',
    patient: 'Mujer, 82 años. Encontrada en el suelo; confusa.',
    vitals: { fc: 96, fr: 20, pa: '138/82', spo2: 95, temp: 36.8 },
    hemograma: 'Leucocitos: 10,900/mm³ · Hemoglobina: 10.8 g/dL · Plaquetas: 215,000/mm³ · Glucemia capilar pendiente',
    alergias: 'Sulfamidas (urticaria)',
    questions: [
      { q: '¿Cuál es el Dx médico presuntivo?', answer: 'Síndrome confusional agudo (delirium) secundario a descartar causa traumática, infecciosa o metabólica tras caída.' },
      { q: '¿Qué información adicional necesitas?', answer: 'Hora de caída, medicación habitual, anticoagulantes, glucemia, dolor, fracturas, infección urinaria y verificación de alergia a sulfamidas.' },
      { q: '¿Cuál es el Dx de Enfermería?', answer: 'Confusión aguda y riesgo de lesión relacionados con edad avanzada, alteración neurológica y antecedente de caída.' },
      { q: '¿Qué necesidades están comprometidas?', answer: 'Seguridad, cognición y movilidad.' },
      { q: '¿Qué intervenciones de Enfermería priorizarías?', answer: 'Valoración neurológica, inmovilización si sospecha fractura, monitorización, prevención de caídas y coordinación médica.' },
    ],
  },
];

export function render(container) {
  let selected = CASES[0];
  let step = 0;
  let answers = [];
  const specialties = [...new Set(CASES.map((c) => c.specialty))];
  container.innerHTML = `
    <div class="view-head">
      <span class="eyebrow">Simulación clínica</span>
      <h1>Simulador de casos clínicos</h1>
      <p>Resuelve casos ficticios con dificultad progresiva y recibe retroalimentación explicativa.</p>
    </div>
    <div class="field-row">
      <div class="field"><label for="sim-specialty">Especialidad</label><select id="sim-specialty">${specialties.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}</select></div>
      <div class="field"><label for="sim-case">Caso</label><select id="sim-case"></select></div>
      <div class="field"><label>&nbsp;</label><button class="btn btn--primary" type="button" id="sim-start">Iniciar</button></div>
    </div>
    <div id="sim-body"></div>
  `;

  const specialtySelect = container.querySelector('#sim-specialty');
  const caseSelect = container.querySelector('#sim-case');
  function refreshCases() {
    const sp = specialtySelect.value;
    const opts = CASES.filter((c) => c.specialty === sp);
    caseSelect.innerHTML = opts.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)} (${escapeHtml(c.difficulty)})</option>`).join('');
  }
  specialtySelect.addEventListener('change', refreshCases);
  refreshCases();

  function renderCase() {
    const body = container.querySelector('#sim-body');
    body.innerHTML = `
      <section class="stu-panel">
        <h2 class="h2-inline">${escapeHtml(selected.title)}</h2>
        <p class="muted">${escapeHtml(selected.patient)} · ${escapeHtml(selected.specialty)} · ${escapeHtml(selected.difficulty)}</p>
        <div class="clinical-vitals-grid">
          <span><small>FC</small><strong>${selected.vitals.fc} lpm</strong></span>
          <span><small>FR</small><strong>${selected.vitals.fr} rpm</strong></span>
          <span><small>PA</small><strong>${escapeHtml(selected.vitals.pa)} mmHg</strong></span>
          <span><small>SpO₂</small><strong>${selected.vitals.spo2} %</strong></span>
          <span><small>T°</small><strong>${selected.vitals.temp} °C</strong></span>
        </div>
        <div class="clinical-meta-grid">
          <div class="clinical-meta-card">
            <h3 class="stu-subhead">Hemograma</h3>
            <p class="caso-cuerpo">${escapeHtml(selected.hemograma || 'No registrado')}</p>
          </div>
          <div class="clinical-meta-card clinical-meta-card--alert">
            <h3 class="stu-subhead">Alergias</h3>
            <p class="caso-cuerpo">${escapeHtml(selected.alergias || 'No registradas')}</p>
          </div>
        </div>
      </section>
      <section class="stu-panel">
        <h2 class="h2-inline">Pregunta ${step + 1} de ${selected.questions.length}</h2>
        <p><strong>${escapeHtml(selected.questions[step].q)}</strong></p>
        <textarea id="sim-answer" rows="4" placeholder="Tu respuesta..."></textarea>
        <div class="lib-form__actions">
          <button class="btn btn--primary" type="button" id="sim-submit">Enviar</button>
          <button class="btn btn--ghost" type="button" id="sim-skip">Ver respuesta</button>
        </div>
        <div id="sim-feedback"></div>
      </section>
    `;
    container.querySelector('#sim-submit').addEventListener('click', () => {
      const value = container.querySelector('#sim-answer').value.trim();
      answers.push(value);
      showFeedback(false);
    });
    container.querySelector('#sim-skip').addEventListener('click', () => {
      answers.push('');
      showFeedback(true);
    });
  }

  function showFeedback(skipped) {
    const q = selected.questions[step];
    const feedback = container.querySelector('#sim-feedback');
    feedback.innerHTML = `
      <div class="quiz-feedback ${skipped ? '' : 'is-correct'}">
        <strong>Retroalimentación</strong>
        <p>${escapeHtml(q.answer)}</p>
        <button class="btn btn--primary btn--sm" type="button" id="sim-next">${step + 1 === selected.questions.length ? 'Finalizar' : 'Siguiente'}</button>
      </div>
    `;
    container.querySelector('#sim-next').addEventListener('click', () => {
      step += 1;
      if (step >= selected.questions.length) {
        container.querySelector('#sim-body').innerHTML = `
          <section class="stu-panel">
            <h2 class="h2-inline">Simulación finalizada</h2>
            <p class="muted">Has completado el caso "${escapeHtml(selected.title)}".</p>
            <p>Revisa tus respuestas y compáralas con la retroalimentación para reforzar el razonamiento clínico.</p>
            <button class="btn btn--primary" type="button" id="sim-restart">Nuevo caso</button>
          </section>
        `;
        container.querySelector('#sim-restart').addEventListener('click', () => {
          step = 0; answers = []; renderCase();
        });
      } else {
        renderCase();
      }
    });
  }

  container.querySelector('#sim-start').addEventListener('click', () => {
    const id = caseSelect.value;
    selected = CASES.find((c) => c.id === id) || CASES[0];
    step = 0;
    answers = [];
    renderCase();
  });
}