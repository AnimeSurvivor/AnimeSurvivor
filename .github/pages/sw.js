// SERVICE WORKER DE LA VISTA PREVIA DE UN PR EN GITHUB PAGES (13-12-2026). .github/pages/construir.mjs lo copia en
// pr/<número>/__vista-previa-sw.js con los datos del PR. La carpeta del PR solo tiene los archivos que el PR cambia
// («propios»); todo lo demás se pide a la versión de main, en la raíz de la web, y se devuelve como si fuera de aquí.
'use strict';
const VP = /*VISTA_PREVIA*/null;
const PROPIOS = new Set(VP.propios);
const QUITADOS = new Set(VP.quitados);
const AQUI = new URL('./', self.location.href).pathname;     // /AnimeSurvivor/pr/79/
const RAIZ = new URL(VP.raiz, self.location.href).pathname;  // /AnimeSurvivor/

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' && req.method !== 'HEAD') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(AQUI)) return;
  const rel = url.pathname.slice(AQUI.length);
  let ruta = rel;
  try { ruta = decodeURIComponent(rel); } catch (_) { /* se queda tal cual */ }
  if (ruta === '' || ruta.endsWith('/')) ruta += 'index.html';

  if (PROPIOS.has(ruta) || ruta.startsWith('__')) {
    // del PR (o de la vista previa, como __sin-sw.html): se revalida siempre, para ver enseguida cada cambio del PR
    e.respondWith(fetch(req, { cache: 'no-cache' }));
    return;
  }
  if (QUITADOS.has(ruta)) {
    e.respondWith(new Response('Este PR quita ' + ruta, { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
    return;
  }
  e.respondWith(deMain(req, RAIZ + rel + url.search));
});

async function deMain(req, url) {
  const r = await fetch(url, { method: req.method, credentials: 'same-origin' });
  if (r.status === 204 || r.status === 304 || r.type !== 'basic') return r;
  // copia sin dirección propia: así el navegador la toma por la de la carpeta del PR (las rutas relativas de un CSS,
  // por ejemplo, se siguen buscando aquí y no en main)
  return new Response(req.method === 'HEAD' ? null : r.body, { status: r.status, statusText: r.statusText, headers: r.headers });
}
