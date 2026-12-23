import { panelHead, escapeHtml } from './common.js';

const STAGES = [
  {
    id: 'neonato',
    title: 'Neonato',
    values: [
      ['FC', '120–160', 'lpm'],
      ['FR', '30–60', 'rpm'],
      ['PA sistólica', '60–80', 'mmHg'],
      ['PA diastólica', '40–50', 'mmHg'],
      ['SpO₂', '95–100', '%'],
      ['Temperatura', '36.5–37.5', '°C'],
    ],
  },
  {
    id: 'adulto',
    title: 'Adulto',
    note: 'Valorar tendencias, situación basal, síntomas, tratamiento y contexto clínico.',
    values: [
      ['FC', '60–100', 'lpm'],
      ['FR', '10–20', 'rpm'],
      ['PA sistólica', '90–130', 'mmHg'],
      ['PA diastólica', '60–80', 'mmHg'],
      ['SpO₂', '95–100', '%'],
      ['Temperatura', '35–37.5', '°C'],
    ],
  },
];

export function render(container) {
  container.innerHTML = `${panelHead('Valoración clínica', 'Signos vitales por etapa de vida', 'Valores normales de referencia según etapa de vida.')}
    <div class="clinical-tabs">${STAGES.map((s, i) => `<button class="clinical-tab${i === 0 ? ' is-active' : ''}" type="button" data-stage="${s.id}">${escapeHtml(s.title)}</button>`).join('')}</div>
    <section class="stu-panel" data-stage-panel></section>
    <section class="stu-panel"><h2 class="h2-inline">Registro de signos vitales</h2><p class="muted">Para registrar un control del paciente utiliza la vista de signos vitales ya integrada.</p><a class="btn btn--primary" href="#/signos-vitales">Abrir registro de pacientes y controles →</a></section>`;

  let active = STAGES[0].id;
  const renderStage = () => {
    const item = STAGES.find((s) => s.id === active);
    container.querySelector('[data-stage-panel]').innerHTML = `
      <h2>${escapeHtml(item.title)}</h2>
      ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ''}
      <div class="clinical-vitals-grid">
        ${item.values.map(([label, range, unit]) => `
          <div>
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(range)} <small>${escapeHtml(unit)}</small></strong>
            <small>Valor normal</small>
          </div>`).join('')}
      </div>`;
    container.querySelectorAll('[data-stage]').forEach((button) => button.classList.toggle('is-active', button.dataset.stage === active));
  };
  container.querySelectorAll('[data-stage]').forEach((button) => button.addEventListener('click', () => { active = button.dataset.stage; renderStage(); }));
  renderStage();
}
