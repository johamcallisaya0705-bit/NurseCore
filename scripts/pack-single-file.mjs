/* ============================================
   scripts/pack-single-file.mjs
   Construye la app con Vite desde dev.html y escribe
   el resultado en index.html como un único archivo
   autocontenido (CSS, JS e imágenes embebidos) para
   poder abrirlo con doble clic, sin servidor.

   Uso: npm run pack
   ============================================ */

import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const viteBin = resolve(root, 'node_modules', 'vite', 'bin', 'vite.js');

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function inlineJs(html, files) {
  return html.replace(
    /<script([^>]*?)\ssrc="(\/assets\/[^"]+)"([^>]*?)>\s*<\/script>/g,
    (match, pre, src, post) => {
      if (!/type="module"/.test(match)) return match;
      const name = basename(src);
      if (!files.includes(name)) throw new Error(`Falta el bundle ${name}`);
      const code = readFileSync(resolve(dist, 'assets', name), 'utf8');
      return `<script type="module">${code.replace(/<\/script/gi, '<\\/script')}</script>`;
    }
  );
}

function inlineCss(html, files) {
  return html.replace(/<link([^>]*?)href="(\/assets\/[^"]+)"([^>]*?)>/g, (match, pre, src, post) => {
    if (!/rel="stylesheet"/.test(match)) return match;
    const name = basename(src);
    if (!files.includes(name)) throw new Error(`Falta la hoja de estilos ${name}`);
    const css = readFileSync(resolve(dist, 'assets', name), 'utf8');
    return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;
  });
}

function dataUri(path) {
  const mime = MIME[path.slice(path.lastIndexOf('.'))];
  if (!mime) return null;
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`;
}

/* Emite /assets/… con hash en HTML y JS -> data URI. */
function inlineBuiltAssets(html) {
  const assets = readdirSync(resolve(dist, 'assets'));
  return html.replace(/\/assets\/([\w.-]+)/g, (match, name) => {
    if (!assets.includes(name)) return match;
    return dataUri(resolve(dist, 'assets', name)) || match;
  });
}

/* Los src/href que Vite no llega a reescribir (markup dentro de las
   plantillas JS) apuntan a assets/ relative al HTML, así que el archivo
   deja de funcionar si viaja solo. */
function inlineLocalAssets(html) {
  return html.replace(/\b(src|href)="assets\/([\w.-]+)"/g, (match, attr, name) => {
    const uri = dataUri(resolve(root, 'assets', name));
    return uri ? `${attr}="${uri}"` : match;
  });
}

execFileSync(process.execPath, [viteBin, 'build'], { cwd: root, stdio: 'inherit' });

const entry = readFileSync(resolve(dist, 'dev.html'), 'utf8');
const files = readdirSync(resolve(dist, 'assets'));

let html = inlineJs(entry, files);
html = inlineCss(html, files);
html = inlineLocalAssets(html);
html = inlineBuiltAssets(html);

if (/\/assets\//.test(html)) {
  console.warn('Aviso: quedaron referencias externas a /assets/ en el archivo final.');
}

writeFileSync(resolve(root, 'index.html'), html);
console.log(`index.html generado (${(html.length / 1024).toFixed(0)} KB, un solo archivo).`);
