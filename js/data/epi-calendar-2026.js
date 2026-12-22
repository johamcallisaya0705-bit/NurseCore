/**
 * data/epi-calendar-2026.js
 * Calendario Epidemiológico 2026 (Perú) — módulo de datos estructurado.
 *
 * FUENTE OFICIAL (referencia solicitada):
 *   MINSA - Calendario Epidemiológico Año 2026 (PDF)
 *   https://cdn.www.gob.pe/uploads/document/file/9322083/7645345-calendario-epidemiologico-ano-2026.pdf?v=1769009042
 *
 * AVISO IMPORTANTE (verificación):
 * - Las 52 semanas epidemiológicas (SE) se calcularon con la regla operativa
 *   indicada: cada semana inicia domingo 00:00 y finaliza sábado 24:00.
 * - Anclaje usado: SE 44 inicia el domingo 2026-11-01 (coincide con el mockup
 *   de referencia: noviembre muestra SE 44-48). Desde ese ancla, SE 1 inicia el
 *   domingo 2026-01-04 y SE 52 inicia el domingo 2026-12-27 (termina 2027-01-02).
 * - Borde/excepción de año (documentado): 2026-01-01 a 2026-01-03 (jue-sáb)
 *   quedan ANTES de la SE 1 de 2026; corresponden a la última semana
 *   epidemiológica del año 2025 según el calendario oficial. Se marcan como
 *   fuera de SE 1-52 de 2026 y deben contrastarse con el PDF oficial.
 * - Los códigos/enfermedades de notificación son una REFERENCIA ESTRUCTURADA
 *   para vigilancia y NO sustituyen la normativa vigente. Cada ítem incluye
 *   `pendienteVerificacion: true` cuando no pudo contrastarse contra el PDF
 *   oficial MINSA 2026 dentro de este entorno. Contrastar/actualizar con el PDF
 *   oficial antes de uso asistencial definitivo.
 */

export const EPI_SOURCE = {
  name: 'Calendario Epidemiológico 2026 - MINSA Perú',
  pdfUrl: 'https://cdn.www.gob.pe/uploads/document/file/9322083/7645345-calendario-epidemiologico-ano-2026.pdf?v=1769009042',
  rule: 'Cada semana epidemiológica inicia domingo 00:00 y finaliza sábado 24:00 (hora local).',
  year: 2026,
  totalWeeks: 52,
  anchorNote: 'SE 44 anclada a 2026-11-01 (domingo) según mockup de referencia; SE 1 = 2026-01-04.',
  borderNote: '2026-01-01..2026-01-03 caen antes de la SE 1 de 2026 (semana epidemiológica previa, año 2025). Verificar con PDF oficial.',
};

export const EPI_YEAR = 2026;

function pad(n) { return String(n).padStart(2, '0'); }
function isoLocal(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d; }
function parseIso(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function prettyShort(iso) {
  const d = parseIso(iso);
  if (!d) return iso || '';
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${pad(d.getDate())} ${months[d.getMonth()]}`;
}

const SE1_START = new Date(2026, 0, 4); // Domingo 04-ene-2026 (SE 1)

export const EPI_WEEKS = Array.from({ length: 52 }, (_, i) => {
  const se = i + 1;
  const inicio = addDays(SE1_START, i * 7);
  const fin = addDays(inicio, 6); // sábado
  const inicioIso = isoLocal(inicio);
  const finIso = isoLocal(fin);
  return {
    se,
    inicio: inicioIso,
    fin: finIso,
    inicioLabel: prettyShort(inicioIso),
    finLabel: prettyShort(finIso),
    rango: `${prettyShort(inicioIso)} - ${prettyShort(finIso)} ${fin.getFullYear()}`,
  };
});

export function getEpiWeekByNumber(se) {
  return EPI_WEEKS.find((w) => w.se === Number(se)) || null;
}

export function getEpiWeekForDate(isoDate) {
  const d = parseIso(isoDate);
  if (!d) return { week: null, note: 'Fecha inválida.' };
  const time = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  for (const w of EPI_WEEKS) {
    const a = parseIso(w.inicio).getTime();
    const b = parseIso(w.fin).getTime();
    if (time >= a && time <= b) return { week: w, note: '' };
  }
  if (isoDate >= '2026-01-01' && isoDate <= '2026-01-03') {
    return { week: null, note: 'Fecha en borde 2026 (01-03 ene): corresponde a la última SE del 2025. Verificar con PDF oficial MINSA.' };
  }
  if (isoDate > '2026-12-31') {
    // 2027-01-01..02 caen dentro de SE 52 de 2026
    const se52 = getEpiWeekByNumber(52);
    if (se52) {
      const a = parseIso(se52.inicio).getTime();
      const b = parseIso(se52.fin).getTime();
      if (time >= a && time <= b) return { week: se52, note: 'Fecha en 2027 pero dentro de la SE 52 de 2026 (cierre oficial a verificar).' };
    }
  }
  return { week: null, note: 'Fecha fuera del rango de las 52 SE calculadas para 2026. Contrastar con PDF oficial.' };
}

export function getCurrentEpiWeek(todayIso = isoLocal(new Date())) {
  return getEpiWeekForDate(todayIso);
}

export function getEpiWeeksForMonth(year, monthIndex /* 0-based */) {
  // Devuelve las SE cuyo rango se intersecta con el mes visible.
  const monthStart = new Date(year, monthIndex, 1);
  const monthEnd = new Date(year, monthIndex + 1, 0);
  const ms = monthStart.getTime();
  const me = monthEnd.getTime();
  return EPI_WEEKS.filter((w) => {
    const a = parseIso(w.inicio).getTime();
    const b = parseIso(w.fin).getTime();
    return a <= me && b >= ms;
  });
}

export function formatEpiRange(week) {
  if (!week) return '';
  return `${week.inicio} al ${week.fin}`;
}

// ---------------------------------------------------------------------------
// Notificación epidemiológica (estructura de referencia)
// ---------------------------------------------------------------------------
// AVISO: Lista de referencia/estructura. Los códigos y la inclusión exacta por
// enfermedad deben contrastarse con la normativa vigente del MINSA y el PDF
// oficial del Calendario Epidemiológico 2026. No usar como única fuente para
// decisiones de notificación sin verificación.

const PENDIENTE = 'Por verificar contra normativa/PDF MINSA 2026';

export const NOTIFICATION_CATEGORIES = [
  {
    id: 'inmediata',
    title: 'Notificación inmediata dentro de las 24 horas',
    shortTitle: 'Notificación inmediata (24 h)',
    schedule: 'Dentro de las 24 horas',
    color: 'danger',
    description: 'Eventos sujetos a vigilancia que requieren notificación inmediata (telefónica/electrónica) dentro de las 24 horas. Incluye brotes, eventos inusuales y enfermedades de alto potencial epidémico.',
    items: [
      { codigo: 'A00', enfermedad: 'Cólera', grupo: 'Enfermedades transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A80', enfermedad: 'Poliomielitis aguda / Parálisis flácida aguda (PFA)', grupo: 'Enfermedades prevenibles por vacunación', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'B05', enfermedad: 'Sarampión', grupo: 'Enfermedades prevenibles por vacunación', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'B06', enfermedad: 'Rubéola / Síndrome de rubéola congénita', grupo: 'Enfermedades prevenibles por vacunación', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A95', enfermedad: 'Fiebre amarilla', grupo: 'Enfermedades zoonóticas/vectoriales', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A82', enfermedad: 'Rabia humana', grupo: 'Zoonosis', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A20', enfermedad: 'Peste', grupo: 'Zoonosis', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A22', enfermedad: 'Carbón (ántrax)', grupo: 'Zoonosis', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A96.x', enfermedad: 'Fiebres hemorrágicas virales (según evento)', grupo: 'Eventos de alto riesgo', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'U04', enfermedad: 'Síndrome respiratorio agudo grave (SRAG) / evento respiratorio inusual', grupo: 'Respiratorias', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'EV-INUSUAL', enfermedad: 'Brote o evento inusual de salud pública', grupo: 'Eventos inusuales', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'ESI-IRAG', enfermedad: 'Infección respiratoria aguda grave inusitada (IRAG inusitado)', grupo: 'Respiratorias', pendienteVerificacion: true, nota: PENDIENTE },
    ],
  },
  {
    id: 'semanal',
    title: 'Notificación Semanal',
    shortTitle: 'Notificación semanal',
    schedule: 'Cada lunes (semana epidemiológica vencida)',
    color: 'warn',
    description: 'Enfermedades/eventos de notificación semanal. Se consolidan y reportan cada lunes correspondiente a la SE vencida, según ficha de notificación vigente.',
    items: [
      { codigo: 'A90-A91', enfermedad: 'Dengue (sin/con signos de alarma / grave)', grupo: 'Metaxénicas', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A92.0', enfermedad: 'Chikungunya', grupo: 'Metaxénicas', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A92.5', enfermedad: 'Zika', grupo: 'Metaxénicas', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'B50-B54', enfermedad: 'Malaria', grupo: 'Metaxénicas', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A15-A19', enfermedad: 'Tuberculosis (formas sensibles/resistentes según ficha)', grupo: 'Transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'B20-B24', enfermedad: 'VIH/SIDA', grupo: 'ITS', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A50-A53', enfermedad: 'Sífilis', grupo: 'ITS', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'J09-J18', enfermedad: 'Neumonía / IRAG (vigilancia centinela según norma)', grupo: 'Respiratorias', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'J10-J11', enfermedad: 'Influenza', grupo: 'Respiratorias', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A37', enfermedad: 'Tos ferina (coqueluche)', grupo: 'Inmunoprevenibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A33-A35', enfermedad: 'Tétanos (neonatal/otros)', grupo: 'Inmunoprevenibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'Z20.3', enfermedad: 'Contacto/exposición a rabia (mordedura de animal transmisor)', grupo: 'Zoonosis', pendienteVerificacion: true, nota: PENDIENTE },
    ],
  },
  {
    id: 'mensual',
    title: 'Notificación Mensual',
    shortTitle: 'Notificación mensual',
    schedule: 'Al cierre del mes',
    color: 'info',
    description: 'Eventos de notificación mensual. Se consolidan al cierre de cada mes según el listado y fichas de vigilancia establecidos por la norma vigente.',
    items: [
      { codigo: 'B15-B19', enfermedad: 'Hepatitis virales (según tipo/ficha)', grupo: 'Transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A01', enfermedad: 'Fiebre tifoidea y paratifoidea', grupo: 'Transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A02', enfermedad: 'Infecciones por Salmonella (no tifoidea)', grupo: 'ETA', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'A06', enfermedad: 'Amebiasis', grupo: 'Parasitarias', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'B82', enfermedad: 'Parasitosis intestinal (consolidado según norma)', grupo: 'Parasitarias', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'E46-E64', enfermedad: 'Desnutrición y deficiencias nutricionales (vigilancia nutricional)', grupo: 'Nutricional', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'F10-F19', enfermedad: 'Trastornos por uso de sustancias (según ficha)', grupo: 'Salud mental', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'X60-X84', enfermedad: 'Intento de suicidio / conducta suicida (vigilancia)', grupo: 'Salud mental', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'T36-T50', enfermedad: 'Intoxicaciones y envenenamientos (según causa)', grupo: 'Salud ambiental', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'W54', enfermedad: 'Mordedura de perro (vigilancia)', grupo: 'Zoonosis/lesiones', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'C00-C97', enfermedad: 'Cáncer (registro/ vigilancia según localización priorizada)', grupo: 'No transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
      { codigo: 'E10-E14', enfermedad: 'Diabetes mellitus (vigilancia de factores de riesgo/complicaciones según norma)', grupo: 'No transmisibles', pendienteVerificacion: true, nota: PENDIENTE },
    ],
  },
];
