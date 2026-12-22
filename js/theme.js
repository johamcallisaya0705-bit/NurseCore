/* ============================================
   theme.js
   Aplica el tema (claro / oscuro / automático),
   el idioma y la paleta de acentos guardados en
   las preferencias del usuario (nc_prefs).
   ============================================ */

import { getPrefs, savePrefs } from './store.js';

const THEMES = ['auto', 'light', 'dark'];

export const PALETTES = {
  petrol: { nombre: 'Petrol', accent: '#12615F', accent2: '#E3A93B' },
  azul: { nombre: 'Azul clínico', accent: '#3D5A99', accent2: '#E3A93B' },
  vino: { nombre: 'Vino', accent: '#A64A5A', accent2: '#E3A93B' },
  verde: { nombre: 'Verde hospital', accent: '#3E7D5A', accent2: '#E3A93B' },
  ambar: { nombre: 'Ámbar', accent: '#B07818', accent2: '#7C4D3A' },
  grafito: { nombre: 'Grafito', accent: '#4C5B65', accent2: '#C98A2B' },
  morado: { nombre: 'Morado', accent: '#6D45A5', accent2: '#D8B4FE' },
};

function systemDark() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(mode) {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  return systemDark() ? 'dark' : 'light';
}

/* ---------- Utilidades de color ---------- */

function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return { r: 18, g: 97, b: 95 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function fmt(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

function shade(hex, t) {
  const { r, g, b } = hexToRgb(hex);
  return fmt(r * (1 - t), g * (1 - t), b * (1 - t));
}

function tint(hex, t) {
  const { r, g, b } = hexToRgb(hex);
  return fmt(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t);
}

/* ---------- Paleta de acentos ---------- */

export function getAccentState() {
  const p = getPrefs();
  const preset = PALETTES[p.accentPreset] ? p.accentPreset : null;
  const accent = (preset ? PALETTES[preset].accent : null) || p.accent || PALETTES.petrol.accent;
  const accent2 = (preset ? PALETTES[preset].accent2 : null) || p.accent2 || PALETTES.petrol.accent2;
  return { preset: preset || (p.accent ? 'custom' : null), accent, accent2 };
}

export function applyAccentVars(accent, accent2) {
  const root = document.documentElement;
  if (!accent) {
    ['--petrol', '--petrol-deep', '--teal-text', '--amber'].forEach((k) => root.style.removeProperty(k));
    return;
  }
  root.style.setProperty('--petrol', accent);
  root.style.setProperty('--petrol-deep', shade(accent, 0.62));
  root.style.setProperty('--teal-text', tint(accent, 0.22));
  if (accent2) root.style.setProperty('--amber', accent2);
  else root.style.removeProperty('--amber');
}

export function setAccent({ preset, accent, accent2 }) {
  savePrefs({ ...getPrefs(), accentPreset: preset, accent, accent2 });
  applyPrefs();
}

export function resetAccent() {
  const { accentPreset, accent, accent2, ...rest } = getPrefs();
  savePrefs(rest);
  applyPrefs();
}

/* ---------- Tema e idioma ---------- */

const FONT_FAMILIES = {
  sans: '"IBM Plex Sans", "Segoe UI", sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"IBM Plex Mono", "SFMono-Regular", monospace',
};

export function applyPrefs() {
  const prefs = getPrefs();
  const resolved = resolveTheme(prefs.theme);
  const lang = prefs.langApp || prefs.lang || 'es';
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePreference = prefs.theme;
  document.documentElement.lang = lang === 'en' ? 'en' : 'es';
  const fontScale = Math.max(90, Math.min(125, Number(prefs.fontScale) || 100));
  document.documentElement.style.fontSize = `${fontScale}%`;
  const customFont = FONT_FAMILIES[prefs.fontFamily];
  if (customFont) document.documentElement.style.setProperty('--font-body', customFont);
  else document.documentElement.style.removeProperty('--font-body');
  document.title =
    lang === 'en'
      ? 'NurseCorum — Nursing management system'
      : 'NurseCorum — Sistema de gestión para enfermería';
  const accent = getAccentState();
  applyAccentVars(accent.accent, accent.accent2);
  return prefs;
}

export function setTheme(mode) {
  if (!THEMES.includes(mode)) mode = 'auto';
  savePrefs({ ...getPrefs(), theme: mode });
  applyPrefs();
}

export function setLang(lang) {
  if (!['es', 'en'].includes(lang)) lang = 'es';
  savePrefs({ ...getPrefs(), lang, langApp: lang });
  applyPrefs();
}

export function toggleTheme() {
  const current = resolveTheme(getPrefs().theme);
  setTheme(current === 'dark' ? 'light' : 'dark');
  return getPrefs().theme;
}

export function t(es, en) {
  const prefs = getPrefs();
  const lang = prefs.langApp || prefs.lang || 'es';
  return lang === 'en' ? en : es;
}
