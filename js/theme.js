/* ============================================
   theme.js
   Aplica el tema (claro / oscuro / automático)
   y el idioma guardados en las preferencias del
   usuario (nc_prefs).
   ============================================ */

import { getPrefs, savePrefs } from './store.js';

const THEMES = ['auto', 'light', 'dark'];

function systemDark() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(mode) {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  return systemDark() ? 'dark' : 'light';
}

export function applyPrefs() {
  const prefs = getPrefs();
  const resolved = resolveTheme(prefs.theme);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePreference = prefs.theme;
  document.documentElement.lang = prefs.lang === 'en' ? 'en' : 'es';
  document.title =
    prefs.lang === 'en'
      ? 'NurseCore — Nursing management system'
      : 'NurseCore — Sistema de gestión para enfermería';
  return prefs;
}

export function setTheme(mode) {
  if (!THEMES.includes(mode)) mode = 'auto';
  savePrefs({ ...getPrefs(), theme: mode });
  applyPrefs();
}

export function setLang(lang) {
  if (!['es', 'en'].includes(lang)) lang = 'es';
  savePrefs({ ...getPrefs(), lang });
  applyPrefs();
}

export function toggleTheme() {
  const current = resolveTheme(getPrefs().theme);
  setTheme(current === 'dark' ? 'light' : 'dark');
  return getPrefs().theme;
}

export function t(es, en) {
  return getPrefs().lang === 'en' ? en : es;
}