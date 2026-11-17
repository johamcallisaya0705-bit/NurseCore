import { panelHead, disclaimer, getByType, saveRecord, clinicalRecords, listRecords, bindDeleteRecords, selectOptions, escapeHtml, notify, hoy } from './common.js';

export function render(container) {
  const nanda = getByType('nanda');
  const noc = getByType('noc');
  const nic = getByType('nic');
  const renderList = () => {
    const records = clinicalRecords('pae');
    const box = container.querySelector('[data-pae-list]');
    if (box) { box.innerHTML = listRecords(records, 'Aún no has guardado planes de cuidados.'); bindDeleteRecords(container, renderList); }
  };
  container.innerHTML = `${panelHead('Proceso de Atención de Enfermería','PAE · NANDA, NOC y NIC','Construye y conserva un plan de cuidados relacionando valoración, diagnóstico, resultados e intervenciones.')}
    <form class="stu-panel clinical-form" data-pae-form>
      <div class="field-row">${`<div class="field"><label for="pae-paciente">Identificador o iniciales del paciente</label><input id="pae-paciente" name="paciente" maxlength="80" placeholder="Evita datos identificativos innecesarios"></div>`}<div class="field"><label for="pae-fecha">Fecha</label><input id="pae-fecha" name="fecha" type="date" value="${hoy()}" required></div></div>
      <div class="field"><label for="pae-valoracion">Valoración / datos relevantes</label><textarea id="pae-valoracion" name="valoracion" rows="3" required placeholder="Datos subjetivos y objetivos relevantes…"></textarea></div>
      <div class="field"><label for="pae-nanda">Diagnóstico NANDA</label><select id="pae-nanda" name="nanda">${selectOptions(nanda)}</select></div>
      <div class="field"><label for="pae-noc">Resultado esperado NOC</label><select id="pae-noc" name="noc">${selectOptions(noc)}</select></div>
      <div class="field"><label for="pae-indicador">Indicadores / meta / plazo</label><textarea id="pae-indicador" name="indicador" rows="2" placeholder="Indicadores seleccionados y meta acordada…"></textarea></div>
      <div class="field"><label for="pae-nic">Intervención NIC</label><select id="pae-nic" name="nic">${selectOptions(nic)}</select></div>
      <div class="field"><label for="pae-actividades">Actividades y frecuencia</label><textarea id="pae-actividades" name="actividades" rows="3" placeholder="Actividades concretas, responsable y frecuencia…"></textarea></div>
      <div class="field"><label for="pae-evaluacion">Evaluación</label><textarea id="pae-evaluacion" name="evaluacion" rows="2" placeholder="Respuesta del paciente y revisión del resultado…"></textarea></div>
      <button class="btn btn--primary" type="submit">Guardar plan de cuidados</button>
      <p class="stu-hint">Catálogos locales disponibles: ${nanda.length} NANDA · ${noc.length} NOC · ${nic.length} NIC.</p>
    </form>
    <section class="stu-panel"><h2 class="h2-inline">Planes guardados</h2><div data-pae-list></div></section>
    ${disclaimer('Este formulario ayuda a documentar el razonamiento enfermero; no valida automáticamente la pertinencia ni reemplaza la edición oficial vigente de NANDA-I, NOC o NIC. Los códigos y descripciones deben comprobarse en fuentes autorizadas.')}`;
  container.querySelector('[data-pae-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const getTitle = (id) => getByType(id)[0]?.title;
    const val = (name) => String(data.get(name) || '').trim();
    const find = (type, id) => getByType(type).find((entry) => entry.id === id);
    const n = find('nanda', val('nanda'));
    const o = find('noc', val('noc'));
    const i = find('nic', val('nic'));
    saveRecord({ tipo: 'pae', titulo: `PAE · ${val('paciente') || 'Paciente sin identificador'}`, fecha: val('fecha'), datos: { paciente: val('paciente'), valoracion: val('valoracion'), nanda: n ? { id: n.id, codigo: n.code, titulo: n.title } : null, noc: o ? { id: o.id, codigo: o.code, titulo: o.title } : null, indicador: val('indicador'), nic: i ? { id: i.id, codigo: i.code, titulo: i.title } : null, actividades: val('actividades'), evaluacion: val('evaluacion') } });
    event.currentTarget.reset();
    container.querySelector('#pae-fecha').value = hoy();
    notify('Plan de cuidados guardado.', 'ok'); renderList();
  });
  renderList();
}
