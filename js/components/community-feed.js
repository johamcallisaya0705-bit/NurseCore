/* ============================================
   components/community-feed.js
   Feed de «Noticias de la comunidad» compartido
   por el Panel Estudiante y el Panel Profesional.
   Publicaciones locales, apoyos y comentarios.
   ============================================ */

import {
  getCommunityPosts, addCommunityPost,
  toggleCommunitySupport, addCommunityComment,
} from '../store.js';
import { escapeHtml } from './agenda.js';
import { notify } from '../toast.js';

export function communityFeedMarkup() {
  return `
    <div class="community" data-community-root>
      <div class="community__compose">
        <textarea data-community-text rows="2" placeholder="Comparte un aporte, duda o consejo con la comunidad..."></textarea>
        <div class="community__compose-actions">
          <span class="stu-hint">Se publica localmente (demo).</span>
          <button type="button" class="btn btn--primary btn--sm" data-community-post>Publicar</button>
        </div>
      </div>
      <div data-community-list></div>
    </div>`;
}

export function createCommunityFeed({ root, user }) {
  const wrap = root.querySelector('[data-community-list]');
  if (!wrap) return { destroy() {}, refresh() {} };
  const myId = user?.id || 'anon';
  const state = { index: 0, paused: false, timer: null };

  const sorted = () => getCommunityPosts().slice().sort((a, b) =>
    (Number(b.apoyos) || 0) - (Number(a.apoyos) || 0) || new Date(b.fecha) - new Date(a.fecha));

  function stopAuto() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
  }

  function startAuto() {
    stopAuto();
    if (state.paused || sorted().length <= 1) return;
    state.timer = setInterval(() => {
      if (!wrap.isConnected) { stopAuto(); return; }
      const list = sorted();
      if (list.length <= 1) { stopAuto(); return; }
      state.index = (Math.max(0, state.index) + 1) % list.length;
      render();
    }, 5000);
  }

  function render() {
    const posts = sorted();
    const total = posts.length;
    state.index = total ? Math.max(0, Math.min(state.index, total - 1)) : 0;
    const post = posts[state.index];
    const supported = post && Array.isArray(post.apoyadoPor) && post.apoyadoPor.includes(myId);
    const comments = post && Array.isArray(post.comentarios) ? post.comentarios : [];

    wrap.innerHTML = `
      ${!post ? '<p class="stu-hint">Aún no hay publicaciones. Sé el primero en compartir.</p>' : `
      <div class="community__nav">
        <span class="stu-hint">Más apoyado #${state.index + 1} de ${total}</span>
        <span class="community__dots" aria-hidden="true">${posts.map((_, i) => `<span class="community__dot ${i === state.index ? 'is-active' : ''}"></span>`).join('')}</span>
      </div>

      <article class="community-post community-post--featured community-post--fade" data-post-id="${escapeHtml(post.id)}">
        <div class="community-post__head">
          <strong>${escapeHtml(post.autor || 'Comunidad')}</strong>
          <small>${escapeHtml((post.fecha || '').slice(0, 10))}</small>
        </div>
        <p class="community-post__text">${escapeHtml(post.texto || '')}</p>
        <div class="community-post__actions">
          <button type="button" class="community-action ${supported ? 'is-active' : ''}" data-support="${escapeHtml(post.id)}">▲ Apoyar <span>${Number(post.apoyos) || 0}</span></button>
          <button type="button" class="community-action" data-toggle-comments="${escapeHtml(post.id)}">💬 Comentar (${comments.length})</button>
        </div>
        <div class="community-comments" data-comments-id="${escapeHtml(post.id)}" hidden>
          ${comments.map((c) => `<div class="community-comment"><strong>${escapeHtml(c.autor || 'Usuario')}:</strong> <span>${escapeHtml(c.texto || '')}</span></div>`).join('') || '<p class="stu-hint">Sin comentarios aún.</p>'}
          <div class="community-comment-form">
            <input type="text" data-comment-input="${escapeHtml(post.id)}" placeholder="Escribe un comentario..." />
            <button type="button" class="btn btn--ghost btn--sm" data-comment="${escapeHtml(post.id)}">Enviar</button>
          </div>
        </div>
      </article>`}`;
    bind();
    if (state.paused || wrap.querySelector('.community-comments:not([hidden])')) stopAuto();
    else startAuto();
  }

  function pause() { state.paused = true; stopAuto(); }

  function resume() {
    const active = document.activeElement;
    const rootEl = root.querySelector('[data-community-root]');
    if (rootEl && active && rootEl.contains(active) && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) return;
    if (wrap.querySelector('.community-comments:not([hidden])')) return;
    state.paused = false;
    startAuto();
  }

  function findByDataset(selector, key, value) {
    return Array.from(wrap.querySelectorAll(selector)).find((el) => el.dataset[key] === value);
  }

  function bind() {
    wrap.querySelectorAll('[data-support]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-support');
      toggleCommunitySupport(id, myId);
      const newIdx = sorted().findIndex((x) => x.id === id);
      state.index = newIdx >= 0 ? newIdx : Math.min(state.index, Math.max(0, sorted().length - 1));
      render();
    }));

    wrap.querySelectorAll('[data-toggle-comments]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-comments');
      const el = findByDataset('.community-comments', 'commentsId', id);
      if (!el) return;
      el.hidden = !el.hidden;
      if (!el.hidden) { pause(); el.querySelector('input')?.focus(); }
      else resume();
    }));

    wrap.querySelectorAll('[data-comment]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-comment');
      const input = findByDataset('[data-comment-input]', 'commentInput', id);
      const texto = String(input?.value || '').trim();
      if (!texto) return;
      addCommunityComment(id, { autor: user?.nombre || 'Estudiante', texto });
      const newIdx = sorted().findIndex((x) => x.id === id);
      state.index = newIdx >= 0 ? newIdx : 0;
      state.paused = true;
      render();
      const el = findByDataset('.community-comments', 'commentsId', id);
      if (el) { el.hidden = false; el.querySelector('input')?.focus(); }
    }));
  }

  const rootEl = root.querySelector('[data-community-root]');
  if (rootEl) {
    rootEl.addEventListener('mouseenter', pause);
    rootEl.addEventListener('mouseleave', resume);
    rootEl.addEventListener('focusin', pause);
    rootEl.addEventListener('focusout', (e) => {
      if (rootEl.contains(e.relatedTarget)) return;
      setTimeout(resume, 0);
    });
  }

  root.querySelector('[data-community-post]')?.addEventListener('click', () => {
    const ta = root.querySelector('[data-community-text]');
    const texto = String(ta?.value || '').trim();
    if (!texto) { notify('Escribe un mensaje para publicar.', 'error'); return; }
    addCommunityPost({ autor: user?.nombre || 'Estudiante', texto });
    if (ta) ta.value = '';
    state.index = 0;
    state.paused = false;
    notify('Publicado en la comunidad.', 'ok');
    render();
  });

  render();

  return {
    refresh: render,
    destroy: stopAuto,
  };
}
