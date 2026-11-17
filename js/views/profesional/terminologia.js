import { panelHead, disclaimer, escapeHtml } from './common.js';

const TERMS = [
 ['Afasia','Alteración de la capacidad para producir o comprender lenguaje.'],['Anamnesis','Entrevista para recoger antecedentes y datos de salud.'],['Anuria','Ausencia o producción prácticamente nula de orina; requiere valoración clínica.'],['Cianosis','Coloración azulada de piel o mucosas asociada a alteración de oxigenación o perfusión.'],['Disnea','Sensación subjetiva de dificultad respiratoria.'],['Edema','Acumulación de líquido en el espacio intersticial.'],['Hematemesis','Vómito con sangre.'],['Hematuria','Presencia de sangre en la orina.'],['Hipoxemia','Disminución del oxígeno en sangre arterial.'],['Ictericia','Coloración amarillenta de piel y mucosas por aumento de bilirrubina.'],['Isquemia','Disminución del flujo sanguíneo a un tejido.'],['Oliguria','Disminución del volumen urinario.'],['Perfusión','Paso de sangre a través de los tejidos y capilares.'],['Taquipnea','Aumento de la frecuencia respiratoria respecto del rango esperado.'],['Triage / triaje','Proceso de priorización según gravedad y urgencia.'],
];
const ABBR = [
 ['FC','Frecuencia cardiaca'],['FR','Frecuencia respiratoria'],['PA','Presión arterial'],['SpO₂','Saturación periférica de oxígeno'],['T°','Temperatura'],['VO','Vía oral'],['IV','Intravenosa'],['IM','Intramuscular'],['SC','Subcutánea'],['NPO','Nada por vía oral (uso frecuente en ciertos entornos; confirmar orden vigente)'],['PRN','Según necesidad; debe acompañarse de indicación clara'],['EVA','Escala visual analógica del dolor'],['EPP','Equipo de protección personal'],['RCP','Reanimación cardiopulmonar'],['BH','Balance hídrico: registro de ingresos y egresos de líquidos'],
];

export function render(container) {
  container.innerHTML = `${panelHead('Consulta rápida','Terminología y abreviaturas médicas','Glosario básico orientativo. Busca por término o abreviatura.')}
    <section class="stu-panel"><div class="field"><label for="term-search">Buscar</label><input id="term-search" type="search" placeholder="Ej. disnea, FC, intravenosa…"></div><div class="clinical-tabs"><button class="clinical-tab is-active" type="button" data-term-tab="terms">Terminología</button><button class="clinical-tab" type="button" data-term-tab="abbr">Abreviaturas</button></div><div data-term-list></div></section>
    ${disclaimer('Las abreviaturas pueden variar entre instituciones y algunas son ambiguas o desaconsejadas. Evita abreviaturas no aprobadas y confirma siempre el contexto de una orden clínica.')}`;
  let tab = 'terms';
  const renderList = () => {
    const query = (container.querySelector('#term-search').value || '').trim().toLowerCase();
    const rows = (tab === 'terms' ? TERMS : ABBR).filter(([term, desc]) => `${term} ${desc}`.toLowerCase().includes(query));
    container.querySelector('[data-term-list]').innerHTML = rows.length ? `<div class="clinical-glossary">${rows.map(([term, desc]) => `<article><strong>${escapeHtml(term)}</strong><p>${escapeHtml(desc)}</p></article>`).join('')}</div>` : '<p class="muted">No se encontraron coincidencias.</p>';
    container.querySelectorAll('[data-term-tab]').forEach((button) => button.classList.toggle('is-active', button.dataset.termTab === tab));
  };
  container.querySelector('#term-search').addEventListener('input', renderList);
  container.querySelectorAll('[data-term-tab]').forEach((button) => button.addEventListener('click', () => { tab = button.dataset.termTab; renderList(); }));
  renderList();
}
