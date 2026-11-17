import { panelHead, disclaimer, getByType, escapeHtml } from './common.js';

const GROUPS = [
 ['Analgésicos', ['paracetamol','acetaminofen','tramadol','morfina','analgesico']],
 ['Antiinflamatorios (AINE)', ['ibuprofeno','naproxeno','diclofenaco','ketorolaco','aine','antiinflamatorio']],
 ['Antibióticos', ['amoxicilina','azitromicina','ceftriaxona','antibiotico','penicilina']],
 ['Antivirales', ['aciclovir','oseltamivir','antiviral']],
 ['Antiparasitarios', ['albendazol','metronidazol','ivermectina','antiparasitario']],
 ['Antifúngicos', ['fluconazol','nistatina','antifungico']],
 ['Antidepresivos', ['sertralina','fluoxetina','antidepresivo']],
 ['Ansiolíticos', ['diazepam','clonazepam','ansiolitico']],
 ['Antihipertensivos', ['losartan','enalapril','amlodipino','antihipertensivo']],
 ['Anticoagulantes', ['warfarina','heparina','apixaban','anticoagulante']],
 ['Anticonvulsivos', ['valproato','carbamazepina','levetiracetam','anticonvulsivo']],
 ['Antipsicóticos', ['risperidona','quetiapina','haloperidol','antipsicotico']],
 ['Hipolipemiantes', ['atorvastatina','simvastatina','hipolipemiante']],
 ['Diuréticos', ['furosemida','hidroclorotiazida','espironolactona','diuretico']],
];
function normalize(text) { return String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

export function render(container) {
  const meds = getByType('vademecum');
  const groups = GROUPS.map(([name, terms]) => {
    const matches = meds.filter((entry) => {
      const hay = normalize(`${entry.title} ${(entry.tags || []).join(' ')} ${(entry.sections || []).map((s) => `${s.h} ${s.p}`).join(' ')}`);
      return terms.some((term) => hay.includes(normalize(term)));
    });
    return { name, matches };
  });
  container.innerHTML = `${panelHead('Referencia farmacológica','Farmacología','Consulta los grupos terapéuticos y abre las fichas que están disponibles en el vademécum local.')}
    ${disclaimer('No prescribas ni calcules dosis usando esta clasificación. La indicación depende del diagnóstico, edad, peso, embarazo, función renal/hepática, alergias, interacciones y normativa local. No se han añadido dosis inventadas.')}
    <div class="clinical-grid">${groups.map((group) => `<section class="clinical-card"><h2>${escapeHtml(group.name)}</h2><span class="pill">${group.matches.length} ficha(s) local(es)</span>${group.matches.length ? `<ul class="clinical-link-list">${group.matches.map((entry) => `<li><a href="#/biblioteca/ver/${encodeURIComponent(entry.id)}">${escapeHtml(entry.title)} →</a></li>`).join('')}</ul>` : '<p class="muted">Grupo identificado; todavía no hay fichas locales verificadas.</p>'}</section>`).join('')}</div>
    <section class="stu-panel"><h2 class="h2-inline">Vademécum completo</h2><p class="muted">${meds.length} fichas disponibles.</p><div class="clinical-link-list">${meds.map((entry) => `<a href="#/biblioteca/ver/${encodeURIComponent(entry.id)}">${escapeHtml(entry.title)} →</a>`).join('')}</div><a href="#/biblioteca" class="btn btn--ghost btn--sm">Abrir biblioteca completa</a></section>`;
}
