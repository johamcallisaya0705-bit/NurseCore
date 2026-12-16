/* ============================================
   views/estudiante/dashboard.js
   Panel del estudiante (v2 - layout 3 filas)
   Fila 1: Estudios | Agenda (hoy/prioritaria)
   Fila 2: Reto del día | Cultura general | State of mind
   Fila 3: Noticias comunidad | Completa tu perfil
   ============================================ */

import {
  currentUser, getCasos, getPracticas, totalHoras, getEvaluaciones, promedioNotas,
  getFlashcards, getMood, getCredits, addCredits, redeemCredits,
  getDailyChallengeState, saveDailyChallengeState, getProfileCompletion,
  getEvents, upsertEvent, deleteEvent,
  getCommunityPosts, addCommunityPost, toggleCommunitySupport, addCommunityComment,
} from '../../store.js';
import { escapeHtml } from '../../router.js';
import { notify } from '../../toast.js';

function todayIso() { const d=new Date(); const p=(n)=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`; }
function hashDay(str){ let h=0; for(let i=0;i<str.length;i++) h=((h<<5)-h)+str.charCodeAt(i)|0; return Math.abs(h); }
function formatHora(hora){ if(!hora) return 'Todo el día'; const [h,m]=hora.split(':'); const hh=Number(h); const ampm=hh>=12?'PM':'AM'; const h12=hh%12===0?12:hh%12; return `${h12}:${m} ${ampm}`; }
function normPriority(p){ const v=String(p||'').toLowerCase(); if(v==='alta'||v==='high') return 'alta'; if(v==='baja'||v==='low') return 'baja'; return 'media'; }
function priorityLabel(p){ const v=normPriority(p); return v==='alta'?'Prioritaria':(v==='baja'?'Baja':'Secundaria'); }
function prettyDate(iso){ const [y,m,d]=String(iso||'').split('-').map(Number); if(!y||!m||!d) return iso||''; const ms=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']; return `${d} ${ms[m-1]}`; }

const CULTURA = [
  { titulo:'Lavado de manos', texto:'La higiene de manos puede prevenir una gran parte de las infecciones asociadas a la atención en salud.' },
  { titulo:'Signos vitales', texto:'La frecuencia respiratoria es uno de los signos más sensibles para detectar deterioro clínico temprano.' },
  { titulo:'Seguridad del paciente', texto:'Identificar correctamente al paciente (al menos dos identificadores) reduce errores de medicación y procedimientos.' },
  { titulo:'Hidratación', texto:'La valoración hídrica incluye ingesta, egresos, peso y signos clínicos, no solo la sed.' },
  { titulo:'Sueño y aprendizaje', texto:'Dormir bien consolida la memoria: estudiar y descansar mejora la retención más que estudiar sin pausa.' },
];
const CHALLENGES = [
  { id:'c1', pregunta:'¿Cuál es el rango normal de frecuencia cardíaca en un adulto en reposo?', opciones:['40-60 lpm','60-100 lpm','100-120 lpm'], correcta:1, explicacion:'En adultos, el rango habitual en reposo es 60-100 lpm.' },
  { id:'c2', pregunta:'¿Qué significa el "5to correcto" en administración de medicamentos?', opciones:['Hora correcta','Paciente correcto','Registro/documentación correcta'], correcta:2, explicacion:'Los 5 correctos: paciente, medicamento, dosis, vía y hora. La documentación se incluye como correcto adicional.' },
  { id:'c3', pregunta:'La escala de Glasgow evalúa:', opciones:['Dolor, pulso y respiración','Respuesta ocular, verbal y motora','Presión arterial y temperatura'], correcta:1, explicacion:'Glasgow valora apertura ocular, respuesta verbal y respuesta motora.' },
  { id:'c4', pregunta:'¿Cuál es una medida clave para prevenir úlceras por presión?', opciones:['Cambios posturales regulares','Restringir líquidos','Evitar movilización'], correcta:0, explicacion:'Los cambios posturales y la valoración de riesgo (Braden) son medidas preventivas clave.' },
  { id:'c5', pregunta:'¿Qué valor de IMC se considera rango habitual en adultos?', opciones:['18.5 a 24.9','25 a 29.9','30 a 34.9'], correcta:0, explicacion:'En adultos, 18.5–24.9 se considera rango habitual (interpretar con contexto clínico).' },
];
const PREMIUM_REWARDS = [
  { id:'r1', nombre:'Simulador avanzado (24 h)', costo:30, desc:'Acceso temporal a escenarios premium.' },
  { id:'r2', nombre:'Pack de guías (24 h)', costo:20, desc:'Acceso temporal a contenido destacado.' },
  { id:'r3', nombre:'Insignia de perfil', costo:10, desc:'Insignia visual local en tu perfil.' },
];
const MOTIVATIONAL = [
  'Cada pequeño avance cuenta. Hoy también estás construyendo tu futuro profesional.',
  'Estudiar enfermería es aprender a cuidar con ciencia y humanidad.',
  'No tienes que saberlo todo hoy; tienes que seguir aprendiendo.',
  'Tu esfuerzo de hoy será la seguridad de un paciente mañana.',
  'Respira, enfócate en un paso a la vez. Vas bien.',
];
function moodLabel(emoji){ return ({'🙂':'Genial','😊':'Bien','😐':'Neutro','😰':'Estresado','😢':'Triste','😵':'Agotado'})[emoji] || 'Sin registro'; }

export function render(container) {
  const user = currentUser();
  if (!user) return;
  const firstName = (user.nombre || 'Estudiante').trim().split(/\s+/)[0];
  const today = todayIso();
  const dayIndex = hashDay(today);
  const culture = CULTURA[dayIndex % CULTURA.length];
  const quote = MOTIVATIONAL[dayIndex % MOTIVATIONAL.length];
  const challenge = CHALLENGES[dayIndex % CHALLENGES.length];
  const challengeState = getDailyChallengeState();
  const solvedToday = challengeState.solvedDate === today;
  const credits = getCredits();
  const completion = getProfileCompletion();

  const casos = getCasos();
  const practicas = getPracticas();
  const evaluaciones = getEvaluaciones();
  const flashcards = getFlashcards();
  const horas = totalHoras();
  const prom = promedioNotas();
  const fcTotal = flashcards.length;
  const fcDone = flashcards.filter((c) => c.estudiada || (Number(c.repasos)||0) > 0).length;
  const estudios = [
    { label:'Casos clínicos', value:Math.min(100,Math.round((casos.length/10)*100)), detail:`${casos.length}/10` },
    { label:'Prácticas (horas)', value:Math.min(100,Math.round((horas/100)*100)), detail:`${horas}/100 h` },
    { label:'Flashcards repasadas', value:fcTotal?Math.round((fcDone/fcTotal)*100):0, detail:`${fcDone}/${fcTotal||0}` },
    { label:'Evaluaciones', value:Math.min(100,Math.round((evaluaciones.length/5)*100)), detail: prom==null?`${evaluaciones.length} reg.`:`Prom. ${prom.toFixed(1)}` },
  ];

  const todayMood = getMood().find((e) => e.fecha === today) || null;

  function getTodayEvents() {
    return getEvents()
      .filter((e) => e.fecha === today)
      .sort((a,b)=>{ const pa=normPriority(a.prioridad)==='alta'?0:1; const pb=normPriority(b.prioridad)==='alta'?0:1; return pa-pb || (a.hora||'').localeCompare(b.hora||''); });
  }

  function renderAgendaCompact() {
    const events = getTodayEvents();
    const prio = events.filter(e=>normPriority(e.prioridad)==='alta');
    const sec = events.filter(e=>normPriority(e.prioridad)!=='alta');
    const showSec = container.__showSecAgenda === true;
    const list = (arr) => arr.map(e => `
      <li class="agenda-compact__item ${normPriority(e.prioridad)==='alta'?'is-prio':''}" data-open-event="${escapeHtml(e.id)}">
        <div class="agenda-compact__time">
          <strong>${escapeHtml(formatHora(e.hora))}</strong>
          <span>${escapeHtml(prettyDate(e.fecha))}</span>
        </div>
        <div class="agenda-compact__body">
          <strong>${escapeHtml(e.titulo)}</strong>
          <span>${escapeHtml(e.tipo||'Evento')}${e.lugar?` · ${escapeHtml(e.lugar)}`:''}</span>
        </div>
        <span class="stu-event__prio stu-event__prio--${normPriority(e.prioridad)}">${priorityLabel(e.prioridad)}</span>
      </li>`).join('');

    return `
      <div class="agenda-compact">
        <div class="agenda-compact__top">
          <p class="agenda-compact__date">Hoy · ${escapeHtml(prettyDate(today))}</p>
        </div>
        ${prio.length ? `<p class="agenda-group__label agenda-group__label--prio">Prioritarias de hoy</p><ul class="agenda-compact__list">${list(prio)}</ul>` : ''}
        ${sec.length ? `
          <button type="button" class="stu-inline-link" id="agenda-toggle-sec">${showSec ? 'Ocultar' : 'Ver'} secundarias (${sec.length})</button>
          ${showSec ? `<ul class="agenda-compact__list">${list(sec)}</ul>` : ''}` : ''}
        ${!events.length ? `<p class="stu-hint">No tienes tareas para hoy. Usa <strong>+</strong> para agregar una.</p>` : ''}
      </div>`;
  }

  function renderNews() {
    const posts = getCommunityPosts().slice().sort((a,b)=>(Number(b.apoyos)||0)-(Number(a.apoyos)||0) || new Date(b.fecha)-new Date(a.fecha));
    const myId = user.id || 'anon';
    const total = posts.length;
    const idx = total ? Math.max(0, Math.min(Number(container.__communityIndex)||0, total - 1)) : 0;
    container.__communityIndex = idx;
    const p = posts[idx];
    const supported = p && Array.isArray(p.apoyadoPor) && p.apoyadoPor.includes(myId);
    const comments = p && Array.isArray(p.comentarios) ? p.comentarios : [];

    return `
      <div class="community" id="community-root">
        <div class="community__compose">
          <textarea id="community-text" rows="2" placeholder="Comparte un aporte, duda o consejo con la comunidad..."></textarea>
          <div class="community__compose-actions">
            <span class="stu-hint">Se publica localmente (demo).</span>
            <button type="button" class="btn btn--primary btn--sm" id="community-post">Publicar</button>
          </div>
        </div>

        ${!p ? '<p class="stu-hint">Aún no hay publicaciones. Sé el primero en compartir.</p>' : `
        <div class="community__nav">
          <span class="stu-hint">Más apoyado #${idx + 1} de ${total}</span>
          <span class="community__dots" aria-hidden="true">${posts.map((_,i)=>`<span class="community__dot ${i===idx?'is-active':''}"></span>`).join('')}</span>
        </div>

        <article class="community-post community-post--featured community-post--fade" data-post-id="${escapeHtml(p.id)}">
          <div class="community-post__head">
            <strong>${escapeHtml(p.autor || 'Comunidad')}</strong>
            <small>${escapeHtml((p.fecha||'').slice(0,10))}</small>
          </div>
          <p class="community-post__text">${escapeHtml(p.texto||'')}</p>
          <div class="community-post__actions">
            <button type="button" class="community-action ${supported?'is-active':''}" data-support="${escapeHtml(p.id)}">▲ Apoyar <span>${Number(p.apoyos)||0}</span></button>
            <button type="button" class="community-action" data-toggle-comments="${escapeHtml(p.id)}">💬 Comentar (${comments.length})</button>
          </div>
          <div class="community-comments" id="comments-${escapeHtml(p.id)}" hidden>
            ${comments.map(c=>`<div class="community-comment"><strong>${escapeHtml(c.autor||'Usuario')}:</strong> <span>${escapeHtml(c.texto||'')}</span></div>`).join('') || '<p class="stu-hint">Sin comentarios aún.</p>'}
            <div class="community-comment-form">
              <input type="text" id="comment-input-${escapeHtml(p.id)}" placeholder="Escribe un comentario..." />
              <button type="button" class="btn btn--ghost btn--sm" data-comment="${escapeHtml(p.id)}">Enviar</button>
            </div>
          </div>
        </article>`}
      </div>`;
  }

  container.innerHTML = `
    <div class="view-head view-head--row stu-dash-head">
      <div>
        <span class="eyebrow">Panel estudiantil</span>
        <h1>Hola, ${escapeHtml(firstName)}</h1>
        <p>Tu progreso, tu agenda y tu bienestar en un solo lugar.</p>
      </div>
      <div class="stu-dash-head__actions">
        <button type="button" class="btn btn--ghost" id="dash-focus-search" title="Ir a consulta rápida">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          Consulta rápida
        </button>
        <a href="#/casos" class="btn btn--warm">Nueva simulación</a>
      </div>
    </div>

    <div class="stu-dash-grid-v2">
      <section class="stu-panel stu-card-estudios">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Estudios</h2>
          <span class="stu-hint">Progreso por módulo</span>
        </div>
        <div class="study-progress">
          ${estudios.map(s=>`
            <div class="study-progress__row">
              <div class="study-progress__meta"><span>${escapeHtml(s.label)}</span><strong>${s.value}%</strong></div>
              <div class="study-progress__bar" role="progressbar" aria-valuenow="${s.value}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${s.value}%"></span></div>
              <small class="study-progress__detail">${escapeHtml(s.detail)}</small>
            </div>`).join('')}
        </div>
      </section>

      <section class="stu-panel stu-card-agenda">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Agenda</h2>
          <button type="button" class="btn btn--warm btn--sm" id="agenda-add-btn">+</button>
        </div>
        <div id="agenda-compact-wrap">${renderAgendaCompact()}</div>
      </section>

      <section class="stu-panel stu-card-problem">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Resuelve el problema de hoy</h2>
          <span class="credits-pill">★ ${Number(credits.saldo)||0} créditos</span>
        </div>
        <p class="stu-hint">Gana créditos y canjéalos por acceso temporal premium.</p>
        <div class="daily-challenge">
          <p class="daily-challenge__q">${escapeHtml(challenge.pregunta)}</p>
          <div class="daily-challenge__opts">
            ${challenge.opciones.map((op,i)=>`<button type="button" class="daily-challenge__opt" data-ch-opt="${i}" ${solvedToday?'disabled':''}>${escapeHtml(op)}</button>`).join('')}
          </div>
          <p class="daily-challenge__feedback" id="challenge-feedback" aria-live="polite">${solvedToday ? `✅ Ya resolviste el reto de hoy. ${escapeHtml(challenge.explicacion)}` : 'Responde para ganar +10 créditos.'}</p>
        </div>
        <details class="reward-box">
          <summary class="stu-inline-link">Canjear créditos (acceso premium)</summary>
          <div class="reward-list">
            ${PREMIUM_REWARDS.map(r=>`
              <div class="reward-item">
                <div><strong>${escapeHtml(r.nombre)}</strong><small>${escapeHtml(r.desc)}</small></div>
                <button type="button" class="btn btn--ghost btn--sm" data-redeem="${r.id}" data-cost="${r.costo}" data-name="${escapeHtml(r.nombre)}">Canjear ${r.costo}</button>
              </div>`).join('')}
          </div>
          <p class="stu-hint">* Demo local: canje/acceso premium registrados en este dispositivo (pendiente backend).</p>
        </details>
      </section>

      <section class="stu-panel stu-card-culture">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Cultura general</h2>
          <button type="button" class="stu-inline-link" id="culture-next">Otro dato</button>
        </div>
        <p class="stu-hint">¿Sabías qué...?</p>
        <div class="culture-card" id="culture-card">
          <strong>${escapeHtml(culture.titulo)}</strong>
          <p>${escapeHtml(culture.texto)}</p>
        </div>
      </section>

      <section class="stu-panel stu-card-mood">
        <div class="stu-panel__head">
          <h2 class="h2-inline">State of mind</h2>
          <a href="#/estado-animo" class="stu-inline-link">Ver más</a>
        </div>
        <div class="mood-mini">
          <div class="mood-mini__state">
            <span class="mood-mini__emoji">${todayMood ? (todayMood.emoji || '🙂') : '🌤️'}</span>
            <div>
              <strong>${todayMood ? escapeHtml(moodLabel(todayMood.emoji)) : '¿Cómo te sientes hoy?'}</strong>
              <small>${todayMood ? 'Registrado hoy' : 'Aún no registras tu estado de hoy.'}</small>
            </div>
          </div>
          <p class="mood-mini__quote">“${escapeHtml(quote)}”</p>
          <a href="#/estado-animo" class="btn btn--ghost btn--sm">Registrar estado de ánimo</a>
        </div>
      </section>

      <section class="stu-panel stu-card-news">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Noticias de la comunidad</h2>
          <span class="stu-hint">Más apoyadas por la comunidad</span>
        </div>
        <div id="community-wrap">${renderNews()}</div>
      </section>

      <section class="stu-panel stu-card-profile">
        <div class="stu-panel__head">
          <h2 class="h2-inline">Completa tu perfil</h2>
          <strong class="profile-pct">${completion.percent}%</strong>
        </div>
        <div class="study-progress__bar" role="progressbar" aria-valuenow="${completion.percent}" aria-valuemin="0" aria-valuemax="100"><span class="study-progress__fill" style="width:${completion.percent}%"></span></div>
        <p class="stu-hint">${completion.done}/${completion.total} datos completados.</p>
        ${completion.missing.length ? `<ul class="profile-missing">${completion.missing.slice(0,4).map(m=>`<li>${escapeHtml(m.label)}</li>`).join('')}</ul>` : '<p class="profile-done">¡Perfil completo! 🎉</p>'}
        <p class="promo-note"><strong>Beneficio:</strong> completa tu perfil para recibir promociones y recomendaciones personalizadas.</p>
        <a href="#/cuenta" class="btn btn--primary btn--sm">Completar mi perfil</a>
      </section>
    </div>

    <div class="modal-overlay" id="dash-agenda-modal" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2>Nuevo evento</h2>
          <button type="button" class="modal__close" id="dash-agenda-close" aria-label="Cerrar">×</button>
        </div>
        <form id="dash-agenda-form" class="modal__body" novalidate>
          <div class="field"><label for="dash-ev-title">Título del evento *</label><input id="dash-ev-title" name="titulo" type="text" required placeholder="Ej. Clase de farmacología" /></div>
          <div class="field-row">
            <div class="field"><label for="dash-ev-date">Fecha *</label><input id="dash-ev-date" name="fecha" type="date" required /></div>
            <div class="field"><label for="dash-ev-time">Hora</label><input id="dash-ev-time" name="hora" type="time" /></div>
          </div>
          <div class="field-row">
            <div class="field"><label for="dash-ev-type">Tipo</label><select id="dash-ev-type" name="tipo"><option>Clase</option><option>Práctica</option><option>Examen</option><option>Simulación</option><option>Turno</option><option>Reunión</option><option>Personal</option><option>Otro</option></select></div>
            <div class="field"><label for="dash-ev-prio">Prioridad</label><select id="dash-ev-prio" name="prioridad"><option value="alta">Alta (prioritaria)</option><option value="media" selected>Media</option><option value="baja">Baja</option></select></div>
          </div>
          <div class="field"><label for="dash-ev-place">Lugar <small>(opcional)</small></label><input id="dash-ev-place" name="lugar" type="text" placeholder="Hospital, aula, virtual..." /></div>
          <div class="field"><label for="dash-ev-note">Detalles <small>(opcional)</small></label><textarea id="dash-ev-note" name="nota" rows="3" placeholder="Indicaciones, temas, materiales..."></textarea></div>
          <p class="auth__error" id="dash-agenda-err" hidden></p>
        </form>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" id="dash-agenda-cancel">Cancelar</button>
          <button type="submit" class="btn btn--primary" form="dash-agenda-form">Guardar evento</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" id="dash-event-detail" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 id="dash-detail-title">Detalle del evento</h2>
          <button type="button" class="modal__close" id="dash-detail-close" aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" id="dash-detail-body"></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" id="dash-detail-ok">Cerrar</button>
          <button type="button" class="btn btn--danger-ghost" id="dash-detail-delete">Eliminar</button>
        </div>
      </div>
    </div>
  `;

  // Consulta rápida
  container.querySelector('#dash-focus-search')?.addEventListener('click', () => {
    const input = document.querySelector('#quick-search');
    if (input) { input.focus(); input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    else notify('Usa la barra de consulta rápida en la parte superior.', 'info');
  });

  // Agenda compacta
  const agendaWrap = container.querySelector('#agenda-compact-wrap');
  const rerenderAgenda = () => { if (agendaWrap) { agendaWrap.innerHTML = renderAgendaCompact(); bindAgendaList(); } };
  function bindAgendaList() {
    container.querySelector('#agenda-toggle-sec')?.addEventListener('click', () => { container.__showSecAgenda = !container.__showSecAgenda; rerenderAgenda(); });
    container.querySelectorAll('[data-open-event]').forEach((el) => el.addEventListener('click', () => openEventDetail(el.getAttribute('data-open-event'))));
  }
  bindAgendaList();

  // Modal crear evento
  const modal = container.querySelector('#dash-agenda-modal');
  const form = container.querySelector('#dash-agenda-form');
  const err = container.querySelector('#dash-agenda-err');
  const openModal = () => { form.reset(); container.querySelector('#dash-ev-date').value = today; if(err){err.hidden=true;err.textContent='';} modal.hidden = false; };
  const closeModal = () => { modal.hidden = true; };
  container.querySelector('#agenda-add-btn')?.addEventListener('click', openModal);
  container.querySelector('#dash-agenda-close')?.addEventListener('click', closeModal);
  container.querySelector('#dash-agenda-cancel')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const titulo = String(fd.get('titulo')||'').trim();
    const fecha = String(fd.get('fecha')||'');
    if (!titulo || !fecha) { if(err){ err.textContent='Completa el título y la fecha del evento.'; err.hidden=false; } return; }
    upsertEvent({ titulo, fecha, hora:String(fd.get('hora')||''), tipo:String(fd.get('tipo')||'Clase'), prioridad:String(fd.get('prioridad')||'media'), lugar:String(fd.get('lugar')||'').trim(), nota:String(fd.get('nota')||'').trim() });
    closeModal();
    notify('Evento agregado a tu agenda.', 'ok');
    rerenderAgenda();
  });

  // Detalle evento
  const detailModal = container.querySelector('#dash-event-detail');
  let currentDetailId = null;
  function openEventDetail(id) {
    const ev = getEvents().find(x=>x.id===id);
    if (!ev) return;
    currentDetailId = id;
    container.querySelector('#dash-detail-title').textContent = ev.titulo || 'Evento';
    container.querySelector('#dash-detail-body').innerHTML = `
      <dl class="stu-academic">
        <dt>Fecha</dt><dd>${escapeHtml(prettyDate(ev.fecha))}</dd>
        <dt>Hora</dt><dd>${escapeHtml(formatHora(ev.hora))}</dd>
        <dt>Tipo</dt><dd>${escapeHtml(ev.tipo || 'Evento')}</dd>
        <dt>Prioridad</dt><dd><span class="stu-event__prio stu-event__prio--${normPriority(ev.prioridad)}">${priorityLabel(ev.prioridad)}</span></dd>
        <dt>Lugar</dt><dd>${ev.lugar ? escapeHtml(ev.lugar) : '—'}</dd>
        <dt>Detalles</dt><dd>${ev.nota ? escapeHtml(ev.nota) : 'Sin detalles adicionales.'}</dd>
      </dl>`;
    detailModal.hidden = false;
  }
  const closeDetail = () => { detailModal.hidden = true; currentDetailId = null; };
  container.querySelector('#dash-detail-close')?.addEventListener('click', closeDetail);
  container.querySelector('#dash-detail-ok')?.addEventListener('click', closeDetail);
  detailModal?.addEventListener('click', (e)=>{ if(e.target===detailModal) closeDetail(); });
  container.querySelector('#dash-detail-delete')?.addEventListener('click', () => {
    if (!currentDetailId) return;
    deleteEvent(currentDetailId);
    closeDetail();
    notify('Evento eliminado.', 'info');
    rerenderAgenda();
  });

  // Reto diario
  container.querySelectorAll('[data-ch-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (getDailyChallengeState().solvedDate === today) return;
      const chosen = Number(btn.getAttribute('data-ch-opt'));
      const correct = chosen === challenge.correcta;
      const feedback = container.querySelector('#challenge-feedback');
      container.querySelectorAll('[data-ch-opt]').forEach((b)=>{ b.disabled=true; b.classList.toggle('is-correct', Number(b.getAttribute('data-ch-opt'))===challenge.correcta); b.classList.toggle('is-wrong', b===btn && !correct); });
      if (correct) {
        addCredits(10, 'Reto diario');
        saveDailyChallengeState({ lastDate: today, solvedDate: today, lastResult: 'ok' });
        if (feedback) feedback.textContent = `✅ ¡Correcto! +10 créditos. ${challenge.explicacion}`;
        const pill = container.querySelector('.credits-pill'); if (pill) pill.textContent = `★ ${getCredits().saldo} créditos`;
        notify('+10 créditos ganados.', 'ok');
      } else {
        saveDailyChallengeState({ lastDate: today, lastResult: 'fail' });
        if (feedback) feedback.textContent = `Casi. ${challenge.explicacion} (Vuelve mañana para un nuevo reto.)`;
        notify('Respuesta incorrecta. Intenta mañana.', 'info');
      }
    });
  });
  container.querySelectorAll('[data-redeem]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cost = Number(btn.getAttribute('data-cost'));
      const name = btn.getAttribute('data-name') || 'Recompensa';
      const res = redeemCredits(cost, name);
      if (!res.ok) { notify(res.error || 'No se pudo canjear.', 'error'); return; }
      const pill = container.querySelector('.credits-pill'); if (pill) pill.textContent = `★ ${getCredits().saldo} créditos`;
      notify(`Canje realizado: ${name}. Acceso temporal registrado (demo local).`, 'ok');
    });
  });

  // Cultura
  let cultureIndex = dayIndex % CULTURA.length;
  container.querySelector('#culture-next')?.addEventListener('click', () => {
    cultureIndex = (cultureIndex + 1) % CULTURA.length;
    const c = CULTURA[cultureIndex];
    const card = container.querySelector('#culture-card');
    if (card) card.innerHTML = `<strong>${escapeHtml(c.titulo)}</strong><p>${escapeHtml(c.texto)}</p>`;
  });

  // Comunidad
  const newsWrap = container.querySelector('#community-wrap');
  const stopCommunityAuto = () => {
    if (container.__communityTimer) { clearInterval(container.__communityTimer); container.__communityTimer = null; }
  };
  const startCommunityAuto = () => {
    stopCommunityAuto();
    const posts = getCommunityPosts();
    if (posts.length <= 1) return;
    if (container.__communityPaused) return;
    container.__communityTimer = setInterval(() => {
      if (!container.isConnected) { stopCommunityAuto(); return; }
      const list = getCommunityPosts();
      if (list.length <= 1) { stopCommunityAuto(); return; }
      const cur = Math.max(0, Math.min(Number(container.__communityIndex) || 0, list.length - 1));
      container.__communityIndex = (cur + 1) % list.length;
      rerenderNews();
    }, 5000);
  };
  const rerenderNews = (opts = {}) => {
    stopCommunityAuto();
    if (newsWrap) { newsWrap.innerHTML = renderNews(); bindCommunity(opts); }
  };
  function bindCommunity() {
    const root = container.querySelector('#community-root');
    const pause = () => { container.__communityPaused = true; stopCommunityAuto(); };
    const resume = () => {
      // no reanudar si el usuario está interactuando con el compose/comentarios
      const active = document.activeElement;
      if (root && active && root.contains(active) && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) return;
      const commentsOpen = root && root.querySelector('.community-comments:not([hidden])');
      if (commentsOpen) return;
      container.__communityPaused = false;
      startCommunityAuto();
    };

    container.querySelector('#community-post')?.addEventListener('click', () => {
      const ta = container.querySelector('#community-text');
      const texto = String(ta?.value || '').trim();
      if (!texto) { notify('Escribe un mensaje para publicar.', 'error'); return; }
      addCommunityPost({ autor: user.nombre || 'Estudiante', texto });
      container.__communityIndex = 0; // mostrar el recién publicado (queda arriba por fecha/apoyo)
      container.__communityPaused = false;
      notify('Publicado en la comunidad.', 'ok');
      rerenderNews();
    });

    container.querySelectorAll('[data-support]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-support');
      toggleCommunitySupport(id, user.id || 'anon');
      // mantener al usuario en el mismo post si existe
      const posts = getCommunityPosts().slice().sort((a,b)=>(Number(b.apoyos)||0)-(Number(a.apoyos)||0) || new Date(b.fecha)-new Date(a.fecha));
      const newIdx = posts.findIndex(x => x.id === id);
      container.__communityIndex = newIdx >= 0 ? newIdx : Math.min(Number(container.__communityIndex)||0, Math.max(0, posts.length-1));
      rerenderNews();
    }));

    container.querySelectorAll('[data-toggle-comments]').forEach((btn) => btn.addEventListener('click', () => {
      const el = container.querySelector(`#comments-${CSS.escape(btn.getAttribute('data-toggle-comments'))}`);
      if (!el) return;
      el.hidden = !el.hidden;
      if (!el.hidden) { pause(); const input = el.querySelector('input'); if (input) input.focus(); }
      else { resume(); }
    }));

    container.querySelectorAll('[data-comment]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-comment');
      const input = container.querySelector(`#comment-input-${CSS.escape(id)}`);
      const texto = String(input?.value || '').trim();
      if (!texto) return;
      addCommunityComment(id, { autor: user.nombre || 'Estudiante', texto });
      const posts = getCommunityPosts().slice().sort((a,b)=>(Number(b.apoyos)||0)-(Number(a.apoyos)||0) || new Date(b.fecha)-new Date(a.fecha));
      const newIdx = posts.findIndex(x => x.id === id);
      container.__communityIndex = newIdx >= 0 ? newIdx : 0;
      container.__communityPaused = true; // mantener pausado para seguir leyendo/conversando
      rerenderNews();
      const el = container.querySelector(`#comments-${CSS.escape(id)}`);
      if (el) { el.hidden = false; const inp = el.querySelector('input'); if (inp) inp.focus(); }
    }));

    // Pausa suave al interactuar, reanuda al salir
    if (root) {
      root.addEventListener('mouseenter', pause);
      root.addEventListener('mouseleave', resume);
      root.addEventListener('focusin', pause);
      root.addEventListener('focusout', (e) => {
        const next = e.relatedTarget;
        if (next && root.contains(next)) return;
        // dejar que el click procese antes de decidir
        setTimeout(resume, 0);
      });
    }

    // Si venimos de un rerender con comentarios abiertos, mantener pausa
    const commentsOpen = root && root.querySelector('.community-comments:not([hidden])');
    if (commentsOpen || container.__communityPaused) { pause(); } else { startCommunityAuto(); }
  }
  bindCommunity();
}
