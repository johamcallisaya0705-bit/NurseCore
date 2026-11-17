import { panelHead, disclaimer, escapeHtml } from './common.js';

const STAGES = [
  { id: 'rn', title: 'Recién nacido', note: 'Valorar edad gestacional, horas/días de vida, transición neonatal y condiciones perinatales.' },
  { id: 'nino', title: 'Niño y adolescente', note: 'Interpretar frecuencia cardiaca, respiratoria y presión según edad, talla y contexto.' },
  { id: 'adulto', title: 'Adulto', note: 'Valorar tendencias, situación basal, síntomas, tratamiento y contexto clínico.' },
  { id: 'mayor', title: 'Adulto mayor', note: 'Considerar fragilidad, comorbilidades, fármacos, ortostatismo y objetivos individualizados.' },
];
const FIELDS = [ ['FC','lpm'], ['FR','rpm'], ['PA sistólica','mmHg'], ['PA diastólica','mmHg'], ['SpO₂','%'], ['Temperatura','°C'] ];

export function render(container) {
  container.innerHTML = `${panelHead('Valoración clínica','Signos vitales por etapa de vida','Guía de registro estructurado. La referencia numérica debe ser seleccionada según edad y protocolo clínico.')}
    <div class="clinical-tabs">${STAGES.map((s,i) => `<button class="clinical-tab${i===0?' is-active':''}" type="button" data-stage="${s.id}">${escapeHtml(s.title)}</button>`).join('')}</div>
    <section class="stu-panel" data-stage-panel></section>
    <section class="stu-panel"><h2 class="h2-inline">Registro de signos vitales</h2><p class="muted">Para registrar un control del paciente utiliza la vista de signos vitales ya integrada.</p><a class="btn btn--primary" href="#/signos-vitales">Abrir registro de pacientes y controles →</a></section>
    ${disclaimer('No mostramos rangos numéricos universales en esta pantalla para evitar aplicar un valor de adulto a un recién nacido o niño. Consulta tablas institucionales validadas y considera edad gestacional, edad exacta, altitud, dispositivo, estado clínico y método de medición.')}`;
  let active = STAGES[0].id;
  const renderStage = () => {
    const item = STAGES.find((s) => s.id === active);
    container.querySelector('[data-stage-panel]').innerHTML = `<h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.note)}</p><div class="clinical-vitals-grid">${FIELDS.map(([label, unit]) => `<div><span>${escapeHtml(label)}</span><strong>Registrar según protocolo</strong><small>${escapeHtml(unit)}</small></div>`).join('')}</div><p class="stu-hint">La frecuencia y el método de control deben ajustarse a la condición del paciente y al procedimiento local.</p>`;
    container.querySelectorAll('[data-stage]').forEach((button) => button.classList.toggle('is-active', button.dataset.stage === active));
  };
  container.querySelectorAll('[data-stage]').forEach((button) => button.addEventListener('click', () => { active = button.dataset.stage; renderStage(); }));
  renderStage();
}
