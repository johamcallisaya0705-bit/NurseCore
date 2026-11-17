/* ============================================
   server/estaticos.mjs
   Sirve el front desde el propio Node: el index.html
   autocontenido y, en desarrollo, dev.html con su
   carpeta js/ y css/. Misma variable de origen que la
   API, así que las cookies de sesión viajan sin CORS.
   ============================================ */

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { config } from './config.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

/* Solo estas rutas son públicas: el resto del proyecto
   (.env, server/, scripts/) queda fuera del alcance. */
const PERMITIDO = new Set(['/', '/index.html', '/dev.html', '/favicon.ico', '/manifest.webmanifest', '/sw.js']);
const CARPETAS = new Set(['assets', 'css', 'js']);

function rutaSegura(pathname) {
  if (pathname === '/favicon.ico') return 'assets/nursecore-icon.png';
  if (pathname === '/sw.js') return 'public/sw.js';
  if (pathname === '/manifest.webmanifest') return 'public/manifest.webmanifest';
  const decodificada = decodeURIComponent(pathname);
  if (PERMITIDO.has(decodificada)) return decodificada === '/' ? 'index.html' : decodificada.slice(1);
  const partes = decodificada.slice(1).split('/');
  if (!CARPETAS.has(partes[0]) || partes.length < 2) return null;
  if (partes.some((p) => p === '' || p === '.' || p === '..')) return null;
  return partes.join('/');
}

export async function servirEstatico(req, res, pathname) {
  const relativo = rutaSegura(pathname);
  if (!relativo) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('No existe el archivo solicitado.');
    return true;
  }

  const absoluto = path.resolve(config.root, relativo);
  if (!absoluto.startsWith(path.resolve(config.root) + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Ruta no permitida.');
    return true;
  }

  let info;
  try {
    info = await stat(absoluto);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('No existe el archivo solicitado.');
    return true;
  }
  if (info.isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('No existe el archivo solicitado.');
    return true;
  }

  const tipo = MIME[path.extname(absoluto).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': tipo,
    'Content-Length': info.size,
    'Cache-Control': pathname === '/' || pathname === '/index.html' ? 'no-cache' : 'no-store',
  });
  createReadStream(absoluto).pipe(res);
  return true;
}
