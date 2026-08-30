/* ============================================
   toast.js
   Notificaciones breves para toda la app.
   ============================================ */

let holder = null;

function ensureHolder() {
  if (holder) return holder;
  holder = document.createElement('div');
  holder.className = 'toast-holder';
  document.body.appendChild(holder);
  return holder;
}

/**
 * notify('Texto', 'ok' | 'error' | 'info')
 */
export function notify(message, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.textContent = message;
  ensureHolder().appendChild(el);

  requestAnimationFrame(() => el.classList.add('toast--in'));

  setTimeout(() => {
    el.classList.remove('toast--in');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 400);
  }, 2800);
}