/* ============================================
   views/dashboard.js
   Panel del Perfil Profesional de Enfermería.
   Estructura limpia con métricas del turno,
   pacientes a cargo, agenda interactiva, Nurse IA,
   State of Mind, accesos rápidos, comunidad y MINSA.
   ============================================ */

import {
  currentUser, getPatients, getVitalsForPatient,
  getMood, getEvents, upsertEvent, getClinicalRecords, logMood,
  getClinicalPrefs, saveClinicalPrefs,
  getCommunityPosts, addCommunityPost, toggleCommunitySupport, addCommunityComment,
} from '../store.js';
import { notify } from '../toast.js';
import {
  eventDialogMarkup, createEventDialog,
  eventDetailMarkup, createEventDetail,
  eventsForDate, isHighPriority,
  todayIso, formatHora,
  prioridadLabel, escapeHtml,
} from '../components/agenda.js';

const SHIFTS = [
  'Mañana (07:00 - 15:00)',
  'Tarde (15:00 - 23:00)',
  'Noche (23:00 - 07:00)',
];

const SERVICES = [
  'Medicina Interna',
  'Emergencia',
  'UCI',
  'Pediatría',
  'Cirugía',
  'Obstetricia',
  'Consultorio',
];

const MOOD_FACES = [
  { key: 'muy-mal', emoji: '😞', label: 'Muy mal', bg: '#fde8e8', fg: '#dc2626', match: ['😞', '😢'] },
  { key: 'mal', emoji: '🙁', label: 'Mal', bg: '#ffedd5', fg: '#ea580c', match: ['🙁', '😟', '😴'] },
  { key: 'neutral', emoji: '😐', label: 'Neutral', bg: '#fef3c7', fg: '#ca8a04', match: ['😐'] },
  { key: 'bien', emoji: '😊', label: 'Bien', bg: '#dcfce7', fg: '#16a34a', match: ['😊', '🙂'] },
  { key: 'excelente', emoji: '😁', label: 'Excelente', bg: '#d1fae5', fg: '#059669', match: ['😁', '😄'] },
];

const MINSA_BASE_NEWS = [
  {
    id: 'minsa-vac-2026',
    title: 'MINSA: Actualización de lineamientos de vacunación 2026',
    summary: 'Se establecen nuevas disposiciones para el esquema de inmunización en población adulta y gestantes (NTS N° 246-MINSA).',
    url: 'https://www.gob.pe/minsa',
    tag: 'Normativa',
  },
  {
    id: 'minsa-lavado',
    title: 'Protocolo reforzado de higiene de manos en hospitalización',
    summary: 'Recordatorio de los 5 momentos de la OMS y auditoría de adherencia en áreas críticas y Medicina Interna.',
    url: 'https://www.who.int/es',
    tag: 'Bioseguridad',
  },
  {
    id: 'minsa-dengue',
    title: 'Vigilancia clínica y signos de alarma en enfermedades febriles',
    summary: 'Guía rápida para triaje de enfermería, control estricto de balance hídrico y monitoreo hemodinámico.',
    url: 'https://www.gob.pe/minsa',
    tag: 'Alerta clínica',
  },
  {
    id: 'minsa-kardex',
    title: 'Seguridad del paciente: verificación de los 10 correctos',
    summary: 'Estandarización del registro en Kardex digital y doble verificación en medicación de alto riesgo.',
    url: 'https://bvsalud.org/',
    tag: 'Seguridad',
  },
];

const SAVED_POSTS_KEY = 'nc_saved_community_posts';

function getSavedPosts() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_POSTS_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function toggleSavedPost(id) {
  const list = getSavedPosts();
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.unshift(id);
  try { localStorage.setItem(SAVED_POSTS_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  return list.includes(id);
}

function patientFullName(p) {
  return [p.nombres, p.apellidoPaterno, p.apellidoMaterno].filter(Boolean).join(' ').trim() || 'Paciente';
}

function patientInitials(p) {
  const parts = patientFullName(p).split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || 'P').slice(0, 2).toUpperCase();
}

function patientPriority(p, highIds) {
  const known = ['baja', 'media', 'alta', 'critica'];
  if (known.includes(p.prioridad)) return p.prioridad;
  if (highIds.has(p.id)) return 'alta';
  const text = `${p.diagnosticoMedico || ''} ${p.diagnosticoEnfermeria || ''} ${p.observaciones || ''}`.toLowerCase();
  if (/cr[ií]tic|urg|emerg|inestable|alerta/i.test(text)) return 'critica';
  if (/riesgo|dolor|fiebre|disfunci|observaci/i.test(text)) return 'alta';
  return 'media';
}

function statusBadgeInfo(pr) {
  if (pr === 'critica') return { label: 'Crítico', cls: 'is-critical' };
  if (pr === 'alta') return { label: 'Observación', cls: 'is-obs' };
  return { label: 'Estable', cls: 'is-stable' };
}

function formatCurrentDateChip() {
  const now = new Date();
  const weekday = now.toLocaleDateString('es-PE', { weekday: 'short' }).replace(/\.$/, '');
  const day = now.getDate();
  const month = now.toLocaleDateString('es-PE', { month: 'short' }).replace(/\.$/, '');
  const year = now.getFullYear();
  const cap = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${cap}, ${day} de ${month}. de ${year}`;
}

function formatRelativeTime(iso) {
  if (!iso) return 'Reciente';
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return String(iso).slice(0, 10);
  const diffH = Math.floor((Date.now() - ts) / 3600000);
  if (diffH < 1) return 'Hace un momento';
  if (diffH < 24) return `Hace ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return 'Ayer';
  if (diffD < 7) return `Hace ${diffD} días`;
  return String(iso).slice(0, 10);
}

function findMoodFace(emoji) {
  if (!emoji) return null;
  return MOOD_FACES.find((m) => m.emoji === emoji || m.match.includes(emoji)) || null;
}

export function render(container) {
  const user = currentUser();
  if (!user) return () => {};

  const today = todayIso();
  const firstName = (user.nombre || 'Profesional').trim().split(/\s+/)[0];
  const prefs = getClinicalPrefs();
  const currentShift = SHIFTS.includes(prefs.shift) ? prefs.shift : SHIFTS[0];
  const currentService = SERVICES.includes(prefs.area) ? prefs.area : SERVICES[0];

  const patients = getPatients();
  const active = patients.filter((p) => !String(p.fechaEgreso || '').trim());
  const visiblePatients = (active.length ? active : patients).slice(0, 4);

  const highIds = new Set();
  getEvents().filter(isHighPriority).forEach((e) => { if (e.pacienteId) highIds.add(e.pacienteId); });

  const todayEventsAll = eventsForDate(today);
  const reminders = getClinicalRecords().filter((r) => r.tipo === 'recordatorio');
  const kardexMeds = getClinicalRecords().filter((r) => r.tipo === 'kardex' && r.datos?.medicamento);

  const computeKpis = () => {
    const evs = eventsForDate(today);
    const pendingEvs = evs.filter((e) => !e.completado).length;
    const doneEvs = evs.filter((e) => !!e.completado).length;
    const totalTasks = evs.length;
    const compliance = totalTasks ? Math.round((doneEvs / totalTasks) * 100) : 100;
    const medsUpcoming = kardexMeds.length + evs.filter((e) => !e.completado && /medic|kardex|dosis/i.test(`${e.titulo} ${e.tipo}`)).length;
    return {
      patientsCount: active.length || patients.length,
      pendingCount: pendingEvs + reminders.length,
      medsCount: medsUpcoming,
      compliance,
    };
  };

  const kpis = computeKpis();
  const todayMood = getMood().find((e) => e.fecha === today) || null;
  const activeFace = findMoodFace(todayMood?.emoji);

  const userUpdates = getClinicalRecords()
    .filter((r) => r.tipo === 'resumen-cientifico')
    .slice(0, 3)
    .map((r) => ({
      id: r.id,
      title: r.titulo || 'Actualización clínica',
      summary: r.datos?.resumen || 'Resumen guardado en tu biblioteca científica.',
      url: r.datos?.url || '#/actualizacion',
      tag: r.datos?.tipo || 'Resumen',
      internal: !r.datos?.url,
    }));
  const newsSlides = [...userUpdates, ...MINSA_BASE_NEWS].slice(0, 5);

  container.innerHTML = `
    <div class="pro-dash">
      <!-- Encabezado y selectores de turno -->
      <header class="pro-dash-head">
        <div class="pro-dash-head__greet">
          <h1>¡Hola, ${escapeHtml(firstName)}! <span aria-hidden="true">👋</span></h1>
          <p>Resumen de tu jornada de hoy.</p>
        </div>

        <div class="pro-dash-head__meta">
          <label class="pro-meta-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
            <span class="pro-meta-pill__label">Turno:</span>
            <select id="pro-shift-select" aria-label="Seleccionar turno">
              ${SHIFTS.map((s) => `<option value="${escapeHtml(s)}"${s === currentShift ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </label>

          <label class="pro-meta-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>
            <span class="pro-meta-pill__label">Servicio:</span>
            <select id="pro-service-select" aria-label="Seleccionar servicio">
              ${SERVICES.map((s) => `<option value="${escapeHtml(s)}"${s === currentService ? ' selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </label>

          <div class="pro-meta-pill pro-meta-pill--date">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
            <span>${escapeHtml(formatCurrentDateChip())}</span>
          </div>
        </div>
      </header>

      <!-- 4 Tarjetas KPI -->
      <section class="pro-kpi-row" aria-label="Métricas del turno">
        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val" data-kpi="patients">${kpis.patientsCount}</strong>
            <span class="pro-kpi-card__label">Pacientes a cargo</span>
          </div>
        </article>

        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9z"/><path d="m9 13 2 2 4-4"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val" data-kpi="pending">${kpis.pendingCount}</strong>
            <span class="pro-kpi-card__label">Cuidados pendientes</span>
          </div>
        </article>

        <article class="pro-kpi-card">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val" data-kpi="meds">${kpis.medsCount}</strong>
            <span class="pro-kpi-card__label">Medicaciones próximas</span>
          </div>
        </article>

        <article class="pro-kpi-card pro-kpi-card--accent">
          <div class="pro-kpi-card__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>
          </div>
          <div>
            <strong class="pro-kpi-card__val" data-kpi="compliance">${kpis.compliance}%</strong>
            <span class="pro-kpi-card__label">Cumplimiento del turno</span>
          </div>
        </article>
      </section>

      <!-- Fila central: 3 columnas -->
      <section class="pro-row-3">
        <!-- 1. Pacientes a mi cargo -->
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </span>
              <h2>Pacientes a mi cargo</h2>
            </div>
            <a href="#/signos-vitales" class="pro-card__link">Ver todos →</a>
          </div>

          <div class="pro-patients">
            ${visiblePatients.length ? visiblePatients.map((p) => {
              const pr = patientPriority(p, highIds);
              const badge = statusBadgeInfo(pr);
              const age = p.edad ? ` (${escapeHtml(p.edad)} a)` : '';
              const sub = [p.cama || (p.hc ? `HC ${p.hc}` : ''), p.diagnosticoMedico || p.servicio || 'Seguimiento'].filter(Boolean).join(' · ');
              return `
                <div class="pro-patient-row" data-patient="${escapeHtml(p.id)}">
                  <span class="pro-patient-row__avatar">${escapeHtml(patientInitials(p))}</span>
                  <div class="pro-patient-row__info">
                    <strong>${escapeHtml(patientFullName(p))}${age}</strong>
                    <small>${escapeHtml(sub)}</small>
                  </div>
                  <span class="pro-status-badge ${badge.cls}">${escapeHtml(badge.label)}</span>
                  <button type="button" class="pro-icon-dots" data-patient="${escapeHtml(p.id)}" aria-label="Ver ficha de ${escapeHtml(patientFullName(p))}">···</button>
                </div>`;
            }).join('') : `
              <div class="pro-empty">
                <p>No hay pacientes registrados aún.</p>
                <a href="#/signos-vitales" class="btn btn--ghost btn--sm">Registrar paciente</a>
              </div>
            `}
          </div>
        </article>

        <!-- 2. Mi agenda de hoy -->
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
              </span>
              <h2>Mi agenda de hoy</h2>
            </div>
            <div class="pro-card__head-actions">
              <button type="button" class="pro-mini-add" data-prof-add title="Agregar evento">+</button>
              <a href="#/mi-agenda" class="pro-card__link">Ver agenda →</a>
            </div>
          </div>

          <div class="pro-timeline" data-prof-agenda></div>
        </article>

        <!-- 3. Nurse IA -->
        <article class="pro-card pro-card--ai">
          <div class="pro-ai-head">
            <div class="pro-ai-head__left">
              <span class="pro-ai-badge-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="7" width="16" height="12" rx="4"/><path d="M12 3v4"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/><path d="M9 16.5h6"/></svg>
              </span>
              <div>
                <div class="pro-ai-title-row">
                  <h2>Nurse IA</h2>
                  <span class="pro-beta-pill">Beta</span>
                </div>
                <p>Tu asistente de enfermería.</p>
              </div>
            </div>
            <div class="pro-ai-mascot" aria-hidden="true">
              <svg viewBox="0 0 64 56" fill="none">
                <path d="M22 14h20l3 8H19l3-8z" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
                <path d="M30 16h4v4h-4z" fill="#10b981"/>
                <path d="M29 18h6" stroke="#10b981" stroke-width="2"/>
                <rect x="14" y="21" width="36" height="24" rx="12" fill="#0f2f2f" stroke="#1e293b" stroke-width="2"/>
                <circle cx="26" cy="32" r="2.6" fill="#6ee7b7"/>
                <circle cx="38" cy="32" r="2.6" fill="#6ee7b7"/>
                <path d="M27 38c2.2 2 7.8 2 10 0" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/>
                <path d="M10 15l3 2M54 15l-3 2M8 23h3M53 23h3" stroke="#34d399" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
          </div>

          <form class="pro-ai-form" data-ai-quick-form>
            <svg class="pro-ai-form__search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" id="pro-ai-input" placeholder="Ej. Cuidados en neumonía, NANDA, dosis..." autocomplete="off" />
            <button type="submit" class="pro-ai-send" aria-label="Consultar a Nurse IA">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/></svg>
            </button>
          </form>

          <div class="pro-ai-chips">
            <button type="button" class="pro-ai-chip" data-ai-chip="nanda-noc-nic" data-ai-prompt="Diagnósticos NANDA prioritarios para paciente hospitalizado">
              <span aria-hidden="true">🗂️</span> Diagnósticos (NANDA)
            </button>
            <button type="button" class="pro-ai-chip" data-ai-chip="pae" data-ai-prompt="Plan de cuidados NIC y NOC">
              <span aria-hidden="true">💚</span> Cuidados (NIC/NOC)
            </button>
            <button type="button" class="pro-ai-chip" data-ai-chip="medicamentos" data-ai-prompt="Dosis, dilución y cuidados de administración">
              <span aria-hidden="true">💊</span> Dosis y diluciones
            </button>
            <a href="#/calculadoras-clinicas" class="pro-ai-chip">
              <span aria-hidden="true">📊</span> Escalas (Glasgow, Braden)
            </a>
          </div>
        </article>
      </section>

      <!-- Fila media: 2 columnas -->
      <section class="pro-row-2">
        <!-- 1. State of Mind -->
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20c-4-2-7-5.5-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5c0 4-3 7.5-7 9.5Z"/></svg>
              </span>
              <h2>State of Mind</h2>
            </div>
            <a href="#/estado-animo" class="pro-card__link">Ver historial →</a>
          </div>

          <div class="pro-mood-layout">
            <div class="pro-mood-picker-col">
              <p class="pro-mood-question">¿Cómo te sientes hoy?</p>
              <div class="pro-mood-faces" role="radiogroup" aria-label="Estado de ánimo de hoy">
                ${MOOD_FACES.map((m) => {
                  const isSel = activeFace?.key === m.key;
                  return `
                    <button type="button" class="pro-mood-face${isSel ? ' is-active' : ''}" data-mood-key="${m.key}" data-mood-emoji="${m.emoji}" aria-pressed="${isSel}">
                      <span class="pro-mood-face__circle" style="--mood-bg:${m.bg};--mood-fg:${m.fg}">${m.emoji}</span>
                      <small>${m.label}</small>
                    </button>`;
                }).join('')}
              </div>
            </div>

            <div class="pro-mood-note-col">
              <div class="pro-mood-note-box" data-mood-note-view>
                <p data-mood-note-text>${todayMood?.nota ? escapeHtml(todayMood.nota) : 'Agrega una nota breve sobre cómo te sientes en este turno.'}</p>
                <button type="button" class="pro-mood-edit-btn" data-mood-note-edit aria-label="Editar nota del día" title="Editar nota">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                </button>
              </div>
              <div class="pro-mood-note-editor" data-mood-note-editor hidden>
                <textarea id="pro-mood-note-input" rows="2" placeholder="Escribe cómo va tu turno...">${escapeHtml(todayMood?.nota || '')}</textarea>
                <div class="pro-mood-note-actions">
                  <button type="button" class="btn btn--ghost btn--sm" data-mood-note-cancel>Cancelar</button>
                  <button type="button" class="btn btn--primary btn--sm" data-mood-note-save>Guardar</button>
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- 2. Accesos rápidos -->
        <article class="pro-card">
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>
              </span>
              <h2>Accesos rápidos</h2>
            </div>
          </div>

          <div class="pro-quick-grid">
            <a href="#/signos-vitales" class="pro-quick-btn">
              <span class="pro-quick-btn__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-4.5-9-9a5.5 5.5 0 0 1 9-5 5.5 5.5 0 0 1 9 5c-2 4.5-9 9-9 9Z"/><path d="M7 12h2l1.5-2.5 2 5 1.5-2.5H17"/></svg>
              </span>
              <span>Signos vitales</span>
            </a>
            <a href="#/kardex" class="pro-quick-btn">
              <span class="pro-quick-btn__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 11h6M9 15h4"/></svg>
              </span>
              <span>Kardex</span>
            </a>
            <a href="#/vacunacion" class="pro-quick-btn">
              <span class="pro-quick-btn__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m18 2 4 4-2 2-4-4 2-2Z"/><path d="m15 5 4 4-8 8H7v-4l8-8Z"/><path d="m3 21 4-4"/></svg>
              </span>
              <span>Vacunas</span>
            </a>
            <a href="#/calculadoras-clinicas" class="pro-quick-btn">
              <span class="pro-quick-btn__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v4"/></svg>
              </span>
              <span>Calculadoras</span>
            </a>
            <a href="#/farmacologia" class="pro-quick-btn">
              <span class="pro-quick-btn__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
              </span>
              <span>Medicamentos</span>
            </a>
          </div>
        </article>
      </section>

      <!-- Fila inferior: 2 columnas -->
      <section class="pro-row-2">
        <!-- 1. Comunidad -->
        <article class="pro-card" data-community-section>
          <div class="pro-card__head pro-card__head--wrap">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </span>
              <h2>Comunidad</h2>
            </div>
            <div class="pro-comm-filters" role="tablist" aria-label="Filtrar publicaciones">
              <button type="button" class="pro-comm-tab is-active" data-comm-filter="recent">Recientes</button>
              <button type="button" class="pro-comm-tab" data-comm-filter="top">Más apoyadas</button>
              <button type="button" class="pro-comm-tab" data-comm-filter="mine">Mis publicaciones</button>
            </div>
            <button type="button" class="pro-card__link pro-card__link-btn" data-open-community-modal>Ver comunidad →</button>
          </div>

          <div data-pro-community-card></div>
        </article>

        <!-- 2. Noticias y avisos (MINSA) -->
        <article class="pro-card" data-minsa-card>
          <div class="pro-card__head">
            <div class="pro-card__title">
              <span class="pro-card__title-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>
              </span>
              <h2>Noticias y avisos (MINSA)</h2>
            </div>
            <a href="#/actualizacion" class="pro-card__link">Ver todas →</a>
          </div>

          <div data-minsa-carousel></div>
        </article>
      </section>
    </div>

    ${eventDialogMarkup({ idPrefix: 'prof-ev', role: 'profesional', title: 'Nuevo evento' })}
    ${eventDetailMarkup({ idPrefix: 'prof-detail' })}

    <div class="modal-overlay" id="prof-patient-modal" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2 id="prof-patient-title">Ficha del paciente</h2>
          <button type="button" class="modal__close" data-patient-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body" id="prof-patient-body"></div>
        <div class="modal__foot">
          <button type="button" class="btn btn--ghost" data-patient-close>Cerrar</button>
          <a href="#/signos-vitales" class="btn btn--primary" data-patient-open>Abrir en Pacientes y controles</a>
        </div>
      </div>
    </div>

    <div class="modal-overlay" id="pro-community-modal" hidden>
      <div class="modal">
        <div class="modal__head">
          <h2>Comunidad NurseCorum</h2>
          <button type="button" class="modal__close" data-comm-modal-close aria-label="Cerrar">×</button>
        </div>
        <div class="modal__body">
          <div class="community__compose" style="margin-bottom:14px;">
            <textarea id="pro-comm-compose-text" rows="2" placeholder="Comparte una consulta, caso o consejo con la comunidad..."></textarea>
            <div class="community__compose-actions">
              <button type="button" class="btn btn--primary btn--sm" id="pro-comm-compose-send">Publicar</button>
            </div>
          </div>
          <div id="pro-comm-modal-list" class="pro-comm-modal-list"></div>
        </div>
      </div>
    </div>
  `;

  const $ = (sel) => container.querySelector(sel);

  function refreshKpis() {
    const next = computeKpis();
    const map = {
      patients: next.patientsCount,
      pending: next.pendingCount,
      meds: next.medsCount,
      compliance: `${next.compliance}%`,
    };
    Object.entries(map).forEach(([k, val]) => {
      const el = container.querySelector(`[data-kpi="${k}"]`);
      if (el) el.textContent = String(val);
    });
  }

  /* Selectores de Turno y Servicio */
  $('#pro-shift-select')?.addEventListener('change', (e) => {
    saveClinicalPrefs({ shift: e.target.value });
    notify(`Turno actualizado: ${e.target.value}`, 'ok');
  });
  $('#pro-service-select')?.addEventListener('change', (e) => {
    saveClinicalPrefs({ area: e.target.value });
    notify(`Servicio actualizado: ${e.target.value}`, 'ok');
  });

  /* Mi agenda de hoy (timeline interactivo) */
  const agendaWrap = $('[data-prof-agenda]');
  function renderTimelineAgenda() {
    if (!agendaWrap) return;
    const list = eventsForDate(today)
      .slice()
      .sort((a, b) => String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')))
      .slice(0, 5);

    if (!list.length) {
      agendaWrap.innerHTML = `
        <div class="pro-empty">
          <p>No tienes actividades registradas para hoy.</p>
          <button type="button" class="btn btn--ghost btn--sm" data-prof-add-inline>+ Agregar actividad</button>
        </div>`;
      agendaWrap.querySelector('[data-prof-add-inline]')?.addEventListener('click', () => dialog.open({ fecha: today }));
      return;
    }

    agendaWrap.innerHTML = `
      <ul class="pro-tl-list">
        ${list.map((ev) => {
          const done = !!ev.completado;
          return `
            <li class="pro-tl-item${done ? ' is-done' : ''}">
              <span class="pro-tl-dot" aria-hidden="true"></span>
              <span class="pro-tl-time">${escapeHtml(formatHora(ev.hora) || '—')}</span>
              <button type="button" class="pro-tl-title" data-open-event="${escapeHtml(ev.id)}">${escapeHtml(ev.titulo || 'Actividad')}</button>
              <button type="button" class="pro-tl-check${done ? ' is-checked' : ''}" data-toggle-event="${escapeHtml(ev.id)}" aria-pressed="${done}" aria-label="${done ? 'Marcar como pendiente' : 'Marcar como completado'}">
                ${done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>' : ''}
              </button>
            </li>`;
        }).join('')}
      </ul>`;

    agendaWrap.querySelectorAll('[data-open-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = getEvents().find((x) => x.id === btn.getAttribute('data-open-event'));
        if (ev) detail.open(ev);
      });
    });

    agendaWrap.querySelectorAll('[data-toggle-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-event');
        const ev = getEvents().find((x) => x.id === id);
        if (!ev) return;
        upsertEvent({ ...ev, completado: !ev.completado });
        renderTimelineAgenda();
        refreshKpis();
      });
    });
  }

  const dialog = createEventDialog({
    root: container,
    idPrefix: 'prof-ev',
    role: 'profesional',
    onSaved: () => { renderTimelineAgenda(); refreshKpis(); },
    onDeleted: () => { renderTimelineAgenda(); refreshKpis(); },
  });
  const detail = createEventDetail({
    root: container,
    idPrefix: 'prof-detail',
    onEdit: (ev) => dialog.open({ event: ev }),
    onDelete: () => { renderTimelineAgenda(); refreshKpis(); },
  });

  renderTimelineAgenda();
  $('[data-prof-add]')?.addEventListener('click', () => dialog.open({ fecha: today }));

  /* Ficha rápida del paciente */
  const patientModal = $('#prof-patient-modal');
  let patientId = null;
  container.querySelectorAll('[data-patient]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('button') && el.tagName !== 'BUTTON') return;
      const p = getPatients().find((x) => x.id === el.getAttribute('data-patient'));
      if (!p) return;
      patientId = p.id;
      const vital = getVitalsForPatient(p.id)[0];
      $('#prof-patient-title').textContent = patientFullName(p);
      $('#prof-patient-body').innerHTML = `
        <dl class="stu-academic">
          <dt>Historia clínica</dt><dd>${escapeHtml(p.hc || '—')}</dd>
          <dt>Cama / habitación</dt><dd>${escapeHtml(p.cama || '—')}</dd>
          <dt>Servicio</dt><dd>${escapeHtml(p.servicio || '—')}</dd>
          <dt>Prioridad</dt><dd><span class="agenda-prio agenda-prio--${patientPriority(p, highIds)}">${escapeHtml(prioridadLabel(patientPriority(p, highIds)))}</span></dd>
          <dt>Diagnóstico médico</dt><dd>${escapeHtml(p.diagnosticoMedico || '—')}</dd>
          <dt>Diagnóstico de enfermería</dt><dd>${escapeHtml(p.diagnosticoEnfermeria || '—')}</dd>
          <dt>Alergias</dt><dd>${escapeHtml(p.alergias || '—')}</dd>
          <dt>Últimos signos</dt><dd>${vital ? escapeHtml(`${vital.fecha || ''} ${vital.hora || ''} · FC ${vital.fc ?? '—'} · PA ${vital.pa || '—'}`.trim()) : 'Sin controles registrados.'}</dd>
        </dl>`;
      patientModal.hidden = false;
    });
  });
  patientModal?.querySelectorAll('[data-patient-close]').forEach((b) => b.addEventListener('click', () => { patientModal.hidden = true; patientId = null; }));
  patientModal?.addEventListener('click', (e) => { if (e.target === patientModal) { patientModal.hidden = true; patientId = null; } });
  patientModal?.querySelector('[data-patient-open]')?.addEventListener('click', () => {
    if (patientId) window.sessionStorage.setItem('nc_patient_focus', patientId);
    patientModal.hidden = true;
  });

  /* Nurse IA quick launch */
  $('[data-ai-quick-form]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = String($('#pro-ai-input')?.value || '').trim();
    if (q) window.sessionStorage.setItem('nc_ai_prefill', q);
    window.location.hash = '#/NurseCorum-ai';
  });
  container.querySelectorAll('[data-ai-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-ai-chip');
      const prompt = btn.getAttribute('data-ai-prompt') || '';
      if (mode) window.sessionStorage.setItem('nc_ai_mode', mode);
      if (prompt) window.sessionStorage.setItem('nc_ai_prefill', prompt);
      window.location.hash = '#/NurseCorum-ai';
    });
  });

  /* State of Mind: 5 caritas + nota editable */
  let currentMoodEmoji = activeFace?.emoji || todayMood?.emoji || '😊';
  let currentMoodNote = todayMood?.nota || '';

  container.querySelectorAll('.pro-mood-face').forEach((btn) => {
    btn.addEventListener('click', () => {
      const emoji = btn.getAttribute('data-mood-emoji');
      if (!emoji) return;
      currentMoodEmoji = emoji;
      logMood({ fecha: today, emoji, nota: currentMoodNote });
      container.querySelectorAll('.pro-mood-face').forEach((b) => {
        const activeBtn = b === btn;
        b.classList.toggle('is-active', activeBtn);
        b.setAttribute('aria-pressed', activeBtn ? 'true' : 'false');
      });
      notify('Estado de ánimo guardado.', 'ok');
    });
  });

  const noteView = $('[data-mood-note-view]');
  const noteEditor = $('[data-mood-note-editor]');
  const noteInput = $('#pro-mood-note-input');
  const noteText = $('[data-mood-note-text]');

  $('[data-mood-note-edit]')?.addEventListener('click', () => {
    if (noteView) noteView.hidden = true;
    if (noteEditor) noteEditor.hidden = false;
    noteInput?.focus();
  });
  $('[data-mood-note-cancel]')?.addEventListener('click', () => {
    if (noteEditor) noteEditor.hidden = true;
    if (noteView) noteView.hidden = false;
  });
  $('[data-mood-note-save]')?.addEventListener('click', () => {
    const val = String(noteInput?.value || '').trim();
    currentMoodNote = val;
    logMood({ fecha: today, emoji: currentMoodEmoji, nota: val });
    if (noteText) noteText.textContent = val || 'Agrega una nota breve sobre cómo te sientes en este turno.';
    if (noteEditor) noteEditor.hidden = true;
    if (noteView) noteView.hidden = false;
    notify('Nota del día guardada.', 'ok');
  });

  /* Comunidad con filtros, like, comentar y guardar */
  const commHost = $('[data-pro-community-card]');
  const myId = user.id || 'anon';
  let commFilter = 'recent';

  function filteredPosts() {
    const all = getCommunityPosts().slice();
    if (commFilter === 'top') {
      return all.sort((a, b) => (Number(b.apoyos) || 0) - (Number(a.apoyos) || 0));
    }
    if (commFilter === 'mine') {
      const mine = all.filter((p) => (p.autor || '').toLowerCase() === (user.nombre || '').toLowerCase());
      return mine;
    }
    return all.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }

  function renderCommunityCard() {
    if (!commHost) return;
    const list = filteredPosts();
    const post = list[0];
    if (!post) {
      commHost.innerHTML = `
        <div class="pro-empty">
          <p>${commFilter === 'mine' ? 'Aún no has publicado en la comunidad.' : 'No hay publicaciones disponibles.'}</p>
          <button type="button" class="btn btn--ghost btn--sm" data-open-comm-compose>Crear publicación</button>
        </div>`;
      commHost.querySelector('[data-open-comm-compose]')?.addEventListener('click', openCommModal);
      return;
    }

    const supported = Array.isArray(post.apoyadoPor) && post.apoyadoPor.includes(myId);
    const comments = Array.isArray(post.comentarios) ? post.comentarios : [];
    const saved = getSavedPosts().includes(post.id);
    const initials = (post.autor || 'C').trim().slice(0, 2).toUpperCase();

    commHost.innerHTML = `
      <article class="pro-comm-post">
        <div class="pro-comm-post__head">
          <span class="pro-comm-post__avatar">${escapeHtml(initials)}</span>
          <div class="pro-comm-post__meta">
            <div class="pro-comm-post__author-row">
              <strong>${escapeHtml(post.autor || 'Comunidad')}</strong>
              <small>${escapeHtml(formatRelativeTime(post.fecha))}</small>
            </div>
            <span class="pro-comm-post__tag">${escapeHtml(post.categoria || 'Consulta')}</span>
          </div>
          <button type="button" class="pro-icon-dots" data-open-comm-compose aria-label="Opciones de comunidad">···</button>
        </div>

        <p class="pro-comm-post__text">${escapeHtml(post.texto || '')}</p>

        <div class="pro-comm-post__actions">
          <button type="button" class="pro-comm-act${supported ? ' is-active' : ''}" data-comm-like="${escapeHtml(post.id)}" aria-pressed="${supported}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>
            <span>${Number(post.apoyos) || 0}</span>
          </button>
          <button type="button" class="pro-comm-act" data-comm-comment-toggle="${escapeHtml(post.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>${comments.length}</span>
          </button>
          <button type="button" class="pro-comm-act${saved ? ' is-active' : ''}" data-comm-save="${escapeHtml(post.id)}" aria-pressed="${saved}" aria-label="Guardar publicación">
            <svg viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
          </button>
        </div>

        <div class="community-comments" data-pro-comments hidden>
          ${comments.map((c) => `<div class="community-comment"><strong>${escapeHtml(c.autor || 'Usuario')}:</strong> <span>${escapeHtml(c.texto || '')}</span></div>`).join('') || '<p class="stu-hint">Sin comentarios aún.</p>'}
          <div class="community-comment-form">
            <input type="text" data-pro-comment-input placeholder="Escribe un comentario..." />
            <button type="button" class="btn btn--ghost btn--sm" data-pro-comment-send="${escapeHtml(post.id)}">Enviar</button>
          </div>
        </div>
      </article>
    `;

    commHost.querySelector('[data-open-comm-compose]')?.addEventListener('click', openCommModal);
    commHost.querySelector('[data-comm-like]')?.addEventListener('click', (e) => {
      toggleCommunitySupport(e.currentTarget.getAttribute('data-comm-like'), myId);
      renderCommunityCard();
    });
    commHost.querySelector('[data-comm-save]')?.addEventListener('click', (e) => {
      const isNowSaved = toggleSavedPost(e.currentTarget.getAttribute('data-comm-save'));
      notify(isNowSaved ? 'Publicación guardada.' : 'Publicación quitada de guardados.', 'info');
      renderCommunityCard();
    });
    commHost.querySelector('[data-comm-comment-toggle]')?.addEventListener('click', () => {
      const box = commHost.querySelector('[data-pro-comments]');
      if (!box) return;
      box.hidden = !box.hidden;
      if (!box.hidden) box.querySelector('input')?.focus();
    });
    commHost.querySelector('[data-pro-comment-send]')?.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-pro-comment-send');
      const input = commHost.querySelector('[data-pro-comment-input]');
      const texto = String(input?.value || '').trim();
      if (!texto) return;
      addCommunityComment(id, { autor: user.nombre || 'Profesional', texto });
      renderCommunityCard();
    });
  }

  container.querySelectorAll('[data-comm-filter]').forEach((tab) => {
    tab.addEventListener('click', () => {
      commFilter = tab.getAttribute('data-comm-filter') || 'recent';
      container.querySelectorAll('[data-comm-filter]').forEach((t) => t.classList.toggle('is-active', t === tab));
      renderCommunityCard();
    });
  });

  const commModal = $('#pro-community-modal');
  function renderCommModalList() {
    const box = $('#pro-comm-modal-list');
    if (!box) return;
    const posts = getCommunityPosts().slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    box.innerHTML = posts.map((p) => {
      const supported = Array.isArray(p.apoyadoPor) && p.apoyadoPor.includes(myId);
      return `
        <article class="pro-comm-modal-item">
          <div class="pro-comm-modal-item__head">
            <strong>${escapeHtml(p.autor || 'Comunidad')}</strong>
            <small>${escapeHtml(formatRelativeTime(p.fecha))}</small>
          </div>
          <p>${escapeHtml(p.texto || '')}</p>
          <div class="pro-comm-post__actions">
            <button type="button" class="pro-comm-act${supported ? ' is-active' : ''}" data-modal-like="${escapeHtml(p.id)}">👍 ${Number(p.apoyos) || 0}</button>
            <span class="stu-hint">💬 ${(p.comentarios || []).length} comentarios</span>
          </div>
        </article>`;
    }).join('');
    box.querySelectorAll('[data-modal-like]').forEach((b) => b.addEventListener('click', () => {
      toggleCommunitySupport(b.getAttribute('data-modal-like'), myId);
      renderCommModalList();
      renderCommunityCard();
    }));
  }

  function openCommModal() {
    if (!commModal) return;
    renderCommModalList();
    commModal.hidden = false;
  }

  $('[data-open-community-modal]')?.addEventListener('click', openCommModal);
  commModal?.querySelectorAll('[data-comm-modal-close]').forEach((b) => b.addEventListener('click', () => { commModal.hidden = true; }));
  commModal?.addEventListener('click', (e) => { if (e.target === commModal) commModal.hidden = true; });
  $('#pro-comm-compose-send')?.addEventListener('click', () => {
    const ta = $('#pro-comm-compose-text');
    const texto = String(ta?.value || '').trim();
    if (!texto) { notify('Escribe un mensaje para publicar.', 'error'); return; }
    addCommunityPost({ autor: user.nombre || 'Profesional', texto });
    if (ta) ta.value = '';
    notify('Publicado en la comunidad.', 'ok');
    renderCommModalList();
    renderCommunityCard();
  });

  renderCommunityCard();

  /* Noticias y avisos (MINSA) carrusel */
  const minsaWrap = $('[data-minsa-carousel]');
  const minsaCard = $('[data-minsa-card]');
  let slideIdx = 0;
  let slideTimer = null;
  let slidePaused = false;

  function renderMinsaCarousel() {
    if (!minsaWrap || !newsSlides.length) return;
    const item = newsSlides[slideIdx % newsSlides.length];
    const linkAttrs = item.internal ? '' : ' target="_blank" rel="noopener"';
    minsaWrap.innerHTML = `
      <div class="pro-minsa-slide">
        <div class="pro-minsa-slide__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>
        </div>
        <div class="pro-minsa-slide__body">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
        </div>
        <a href="${escapeHtml(item.url)}"${linkAttrs} class="pro-minsa-slide__open" aria-label="Abrir aviso: ${escapeHtml(item.title)}" title="Abrir enlace">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>
        </a>
      </div>
      <div class="pro-minsa-dots" role="tablist" aria-label="Avisos MINSA">
        ${newsSlides.map((_, i) => `<button type="button" class="pro-minsa-dot${i === slideIdx ? ' is-active' : ''}" data-minsa-dot="${i}" aria-label="Aviso ${i + 1}" aria-selected="${i === slideIdx}"></button>`).join('')}
      </div>
    `;
    minsaWrap.querySelectorAll('[data-minsa-dot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        slideIdx = Number(dot.getAttribute('data-minsa-dot')) || 0;
        renderMinsaCarousel();
      });
    });
  }

  function startCarousel() {
    if (slideTimer) clearInterval(slideTimer);
    if (newsSlides.length <= 1) return;
    slideTimer = setInterval(() => {
      if (slidePaused || !minsaWrap?.isConnected) return;
      slideIdx = (slideIdx + 1) % newsSlides.length;
      renderMinsaCarousel();
    }, 6000);
  }

  minsaCard?.addEventListener('mouseenter', () => { slidePaused = true; });
  minsaCard?.addEventListener('mouseleave', () => { slidePaused = false; });
  renderMinsaCarousel();
  startCarousel();

  return () => {
    if (slideTimer) clearInterval(slideTimer);
  };
}
