import { panelHead, disclaimer, saveRecord, clinicalRecords, escapeHtml, notify, hoy } from './common.js';
import { deleteClinicalRecord } from '../../store.js';

function calcAge(birth, at) {
  const b = new Date(`${birth}T12:00:00`); const d = new Date(`${at}T12:00:00`);
  if (Number.isNaN(b.getTime()) || Number.isNaN(d.getTime()) || d < b) return null;
  let years=d.getFullYear()-b.getFullYear(), months=d.getMonth()-b.getMonth(), days=d.getDate()-b.getDate();
  if(days<0){months--;const prev=new Date(d.getFullYear(),d.getMonth(),0);days+=prev.getDate();}
  if(months<0){years--;months+=12;}
  return {years,months,days,totalMonths:years*12+months};
}
function nextControl() { return 'Consultar el cronograma vigente de la NTS CRED del MINSA'; }

export function render(container) {
  const renderList = () => {
    const rows = clinicalRecords('cred-control');
    const box=container.querySelector('[data-cred-list]');
    box.innerHTML=rows.length?`<div class="clinical-record-list">${rows.map((r)=>`<article class="clinical-record"><div><strong>${escapeHtml(r.titulo)}</strong><small>${escapeHtml(r.fecha||'')}</small></div><p>Edad: ${escapeHtml(r.datos?.edad||'—')} · Peso: ${escapeHtml(r.datos?.peso||'—')} kg · Talla: ${escapeHtml(r.datos?.talla||'—')} cm · Seguimiento: ${escapeHtml(r.datos?.frecuencia||nextControl())}</p><p>${escapeHtml(r.datos?.observaciones||'')}</p><button class="btn btn--ghost btn--sm btn--danger-text" type="button" data-remove-cred="${escapeHtml(r.id)}">Eliminar</button></article>`).join('')}</div>`:'<p class="muted">No hay controles CRED registrados.</p>';
    box.querySelectorAll('[data-remove-cred]').forEach((b)=>b.addEventListener('click',()=>{deleteClinicalRecord(b.dataset.removeCred);renderList();notify('Control eliminado.','info');}));
  };
  container.innerHTML=`${panelHead('Atención integral infantil','Control de Crecimiento y Desarrollo (CRED)','Registro de controles, antropometría y seguimiento para niñas y niños.')}
    <section class="stu-panel"><form data-cred-form><div class="field-row"><div class="field"><label for="cred-id">Código / iniciales del niño o niña</label><input id="cred-id" name="identificador" required maxlength="80" placeholder="No uses nombre completo si no es necesario"></div><div class="field"><label for="cred-sexo">Sexo para curvas de crecimiento</label><select id="cred-sexo" name="sexo" required><option value="">Seleccionar</option><option value="f">Femenino</option><option value="m">Masculino</option></select></div></div><div class="field-row"><div class="field"><label for="cred-nac">Fecha de nacimiento</label><input id="cred-nac" name="nacimiento" type="date" required></div><div class="field"><label for="cred-fecha">Fecha del control</label><input id="cred-fecha" name="fecha" type="date" value="${hoy()}" required></div></div><div class="field-row"><div class="field"><label for="cred-peso">Peso (kg)</label><input id="cred-peso" name="peso" type="number" min="0.1" step="0.001" required></div><div class="field"><label for="cred-talla">Longitud / talla (cm)</label><input id="cred-talla" name="talla" type="number" min="1" step="0.1" required></div><div class="field"><label for="cred-pc">Perímetro cefálico (cm)</label><input id="cred-pc" name="pc" type="number" min="1" step="0.1"></div></div><div class="field"><label for="cred-desarrollo">Hitos y desarrollo / evaluación</label><textarea id="cred-desarrollo" name="desarrollo" rows="3" placeholder="Registrar hallazgos y evaluación con instrumento oficial…"></textarea></div><div class="field"><label for="cred-orientacion">Consejería y acuerdos con cuidador</label><textarea id="cred-orientacion" name="orientacion" rows="2"></textarea></div><div class="field"><label for="cred-obs">Observaciones / signos de alarma / referencia</label><textarea id="cred-obs" name="observaciones" rows="3"></textarea></div><div class="clinical-result" data-cred-age>Ingresa nacimiento y fecha de control para calcular la edad exacta.</div><button class="btn btn--primary" type="submit">Guardar control CRED</button></form></section>
    <section class="stu-panel"><h2 class="h2-inline">Historial de controles</h2><div data-cred-list></div></section>
    <section class="stu-panel"><h2 class="h2-inline">Referencias oficiales</h2><p>La Norma Técnica de Salud para el Control del Crecimiento y Desarrollo de la Niña y el Niño Menores de 12 Años se aprobó mediante NTS N.° 238-MINSA/DGIESP-2025. Revisa el documento íntegro y sus anexos para protocolos, periodicidad, evaluación y derivación.</p><a href="https://www.gob.pe/institucion/minsa/noticias/1373070-minsa-aprueba-nueva-norma-tecnica-para-el-control-del-crecimiento-y-desarrollo-de-ninas-y-ninos-menores-de-12-anos" target="_blank" rel="noopener">Consultar información del MINSA →</a></section>
    ${disclaimer('Este módulo guarda medidas ingresadas y muestra una orientación general de periodicidad; no calcula percentiles, puntuaciones Z, diagnósticos nutricionales ni hitos estandarizados. La valoración debe realizarse con las curvas e instrumentos oficiales según edad y sexo, así como con la NTS vigente.')}`;
  const ageDisplay=()=>{
    const age=calcAge(container.querySelector('#cred-nac').value,container.querySelector('#cred-fecha').value);
    const box=container.querySelector('[data-cred-age]');
    if(!age){box.textContent='Verifica fecha de nacimiento y control.';return;}
    const ageText=`${age.years} años, ${age.months} meses y ${age.days} días`;
    box.textContent=`Edad al control: ${ageText}. Cronograma: ${nextControl()}.`;
    box.dataset.age=ageText; box.dataset.frequency=nextControl(age);
  };
  ['#cred-nac','#cred-fecha'].forEach((sel)=>container.querySelector(sel).addEventListener('change',ageDisplay));
  container.querySelector('[data-cred-form]').addEventListener('submit',(e)=>{
    e.preventDefault();ageDisplay();const data=new FormData(e.currentTarget);const age=calcAge(data.get('nacimiento'),data.get('fecha'));
    if(!age || age.years>=12){notify('El módulo registra controles hasta antes de cumplir 12 años; revisa el rango CRED.','warn');return;}
    const ageText=`${age.years} años, ${age.months} meses y ${age.days} días`;
    saveRecord({tipo:'cred-control',titulo:`CRED · ${String(data.get('identificador'))}`,fecha:String(data.get('fecha')),datos:{identificador:String(data.get('identificador')),sexo:String(data.get('sexo')),nacimiento:String(data.get('nacimiento')),edad:ageText,peso:Number(data.get('peso')),talla:Number(data.get('talla')),pc:data.get('pc')?Number(data.get('pc')):null,desarrollo:String(data.get('desarrollo')||''),orientacion:String(data.get('orientacion')||''),observaciones:String(data.get('observaciones')||''),frecuencia:nextControl(age)}});
    e.currentTarget.reset();container.querySelector('#cred-fecha').value=hoy();ageDisplay();notify('Control CRED guardado.','ok');renderList();
  });
  ageDisplay();renderList();
}
