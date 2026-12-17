/* ============================================
   components/daily-challenge.js
   Reto diario compartido por ambos paneles:
   créditos canjeables por acceso premium.
   ============================================ */

import {
  getCredits, addCredits, redeemCredits,
  getDailyChallengeState, saveDailyChallengeState,
} from '../store.js';
import { notify } from '../toast.js';
import { escapeHtml } from './agenda.js';

export const CHALLENGES = [
  { id: 'c1', pregunta: '¿Cuál es el rango normal de frecuencia cardíaca en un adulto en reposo?', opciones: ['40-60 lpm', '60-100 lpm', '100-120 lpm'], correcta: 1, explicacion: 'En adultos, el rango habitual en reposo es 60-100 lpm.' },
  { id: 'c2', pregunta: '¿Qué significa el "5to correcto" en administración de medicamentos?', opciones: ['Hora correcta', 'Paciente correcto', 'Registro/documentación correcta'], correcta: 2, explicacion: 'Los 5 correctos: paciente, medicamento, dosis, vía y hora. La documentación se incluye como correcto adicional.' },
  { id: 'c3', pregunta: 'La escala de Glasgow evalúa:', opciones: ['Dolor, pulso y respiración', 'Respuesta ocular, verbal y motora', 'Presión arterial y temperatura'], correcta: 1, explicacion: 'Glasgow valora apertura ocular, respuesta verbal y respuesta motora.' },
  { id: 'c4', pregunta: '¿Cuál es una medida clave para prevenir úlceras por presión?', opciones: ['Cambios posturales regulares', 'Restringir líquidos', 'Evitar movilización'], correcta: 0, explicacion: 'Los cambios posturales y la valoración de riesgo (Braden) son medidas preventivas clave.' },
  { id: 'c5', pregunta: '¿Qué valor de IMC se considera rango habitual en adultos?', opciones: ['18.5 a 24.9', '25 a 29.9', '30 a 34.9'], correcta: 0, explicacion: 'En adultos, 18.5–24.9 se considera rango habitual (interpretar con contexto clínico).' },
];

export const PREMIUM_REWARDS = [
  { id: 'r1', nombre: 'Simulador avanzado (24 h)', costo: 30, desc: 'Acceso temporal a escenarios premium.' },
  { id: 'r2', nombre: 'Pack de guías (24 h)', costo: 20, desc: 'Acceso temporal a contenido destacado.' },
  { id: 'r3', nombre: 'Insignia de perfil', costo: 10, desc: 'Insignia visual local en tu perfil.' },
];

export function hashDay(str) {
  let h = 0;
  for (let i = 0; i < String(str).length; i++) h = ((h << 5) - h) + String(str).charCodeAt(i) | 0;
  return Math.abs(h);
}

export function challengeFor(today) {
  return CHALLENGES[hashDay(today) % CHALLENGES.length];
}

export function dailyChallengeMarkup({ today, idPrefix = 'daily-ch' } = {}) {
  const challenge = challengeFor(today);
  const solved = getDailyChallengeState().solvedDate === today;
  const credits = getCredits();
  return `
    <div class="daily-challenge" data-daily-root>
      <span class="credits-pill" data-credits-pill>★ ${Number(credits.saldo) || 0} créditos</span>
      <p class="stu-hint">Gana créditos y canjéalos por acceso temporal premium.</p>
      <p class="daily-challenge__q">${escapeHtml(challenge.pregunta)}</p>
      <div class="daily-challenge__opts">
        ${challenge.opciones.map((op, i) => `<button type="button" class="daily-challenge__opt" data-ch-opt="${i}" ${solved ? 'disabled' : ''}>${escapeHtml(op)}</button>`).join('')}
      </div>
      <p class="daily-challenge__feedback" data-ch-feedback aria-live="polite">${solved ? `✅ Ya resolviste el reto de hoy. ${escapeHtml(challenge.explicacion)}` : 'Responde para ganar +10 créditos.'}</p>
      <details class="reward-box">
        <summary class="stu-inline-link">Canjear créditos (acceso premium)</summary>
        <div class="reward-list">
          ${PREMIUM_REWARDS.map((r) => `
            <div class="reward-item">
              <div><strong>${escapeHtml(r.nombre)}</strong><small>${escapeHtml(r.desc)}</small></div>
              <button type="button" class="btn btn--ghost btn--sm" data-redeem="${r.id}" data-cost="${r.costo}" data-name="${escapeHtml(r.nombre)}">Canjear ${r.costo}</button>
            </div>`).join('')}
        </div>
        <p class="stu-hint">* Demo local: canje/acceso premium registrados en este dispositivo (pendiente backend).</p>
      </details>
    </div>`;
}

export function mountDailyChallenge({ root, today } = {}) {
  const scope = root.querySelector('[data-daily-root]');
  if (!scope) return;
  const challenge = challengeFor(today);
  const feedback = scope.querySelector('[data-ch-feedback]');
  const pill = scope.querySelector('[data-credits-pill]');
  const refreshPill = () => { if (pill) pill.textContent = `★ ${getCredits().saldo} créditos`; };

  scope.querySelectorAll('[data-ch-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (getDailyChallengeState().solvedDate === today) return;
      const chosen = Number(btn.getAttribute('data-ch-opt'));
      const correct = chosen === challenge.correcta;
      scope.querySelectorAll('[data-ch-opt]').forEach((b) => {
        b.disabled = true;
        b.classList.toggle('is-correct', Number(b.getAttribute('data-ch-opt')) === challenge.correcta);
        b.classList.toggle('is-wrong', b === btn && !correct);
      });
      if (correct) {
        addCredits(10, 'Reto diario');
        saveDailyChallengeState({ lastDate: today, solvedDate: today, lastResult: 'ok' });
        if (feedback) feedback.textContent = `✅ ¡Correcto! +10 créditos. ${challenge.explicacion}`;
        refreshPill();
        notify('+10 créditos ganados.', 'ok');
      } else {
        saveDailyChallengeState({ lastDate: today, lastResult: 'fail' });
        if (feedback) feedback.textContent = `Casi. ${challenge.explicacion} (Vuelve mañana para un nuevo reto.)`;
        notify('Respuesta incorrecta. Intenta mañana.', 'info');
      }
    });
  });

  scope.querySelectorAll('[data-redeem]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cost = Number(btn.getAttribute('data-cost'));
      const name = btn.getAttribute('data-name') || 'Recompensa';
      const res = redeemCredits(cost, name);
      if (!res.ok) { notify(res.error || 'No se pudo canjear.', 'error'); return; }
      refreshPill();
      notify(`Canje realizado: ${name}. Acceso temporal registrado (demo local).`, 'ok');
    });
  });
}
