// WEB DE GITHUB PAGES CON VISTAS PREVIAS DE LOS PR (13-12-2026). La usa .github/workflows/pages.yml.
//
// Monta en <salida> la web entera que se publica:
//   · la raíz es la versión de main (la copia de trabajo, que el flujo deja en main), sin lo oculto (.github, .claude…)
//     ni los originales de las carpetas src/ de assets/ (salvo assets/fotos/src, que sí se usa): así cabe de sobra en
//     el GB de Pages (es lo mismo que se sube a Cloudflare, más tools/, dev/ y README.md);
//   · pr/<número>/ es la vista previa de cada PR abierto. Solo lleva los archivos que el PR cambia respecto a main, más su
//     index.html con un arranque (.github/pages/arranque.html) que registra __vista-previa-sw.js: ese service worker
//     sirve los archivos del PR desde la carpeta y todo lo demás desde la raíz (main), así que una vista previa ocupa
//     kilobytes y no 260 MB. Donde no hay service worker, el arranque pasa a __sin-sw.html, la misma página preparada
//     para ir sin él (con <base> en la raíz);
//   · pr/index.html, la lista de las vistas previas.
//
// Uso: node .github/pages/construir.mjs <salida> <prs.json>
//   prs.json: [{ "number": 79, "sha": "<commit de la cabeza del PR, ya traído con git fetch>", "title": "…" }, …]
// Deja en <salida>/../publicados.json los PR que se han publicado (para el comentario con el enlace).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [salida, prsJson] = process.argv.slice(2);
if (!salida || !prsJson) {
  console.error('Uso: node .github/pages/construir.mjs <salida> <prs.json>');
  process.exit(2);
}
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SW = '__vista-previa-sw.js';
const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 30 });

// lo que se publica (igual en main y en las vistas previas): nada oculto ni nada de una carpeta src/ dentro de assets/
// (los originales; el juego nunca los pide), salvo assets/fotos/src/, que sí
// (15-12-2026) ni package.json / package-lock.json: solo declaran pixelfx, que se instala en node_modules/ para
// desarrollar (node_modules/ no está en el repositorio, así que tampoco se publica)
const publica = (p) => {
  const trozos = p.split('/');
  if (trozos.some((s) => s.startsWith('.'))) return false;
  if (p === 'package.json' || p === 'package-lock.json') return false;
  return !(trozos[0] === 'assets' && trozos.slice(0, -1).includes('src') && !p.startsWith('assets/fotos/src/'));
};

const escribe = (ruta, datos) => {
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, datos);
};
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

fs.rmSync(salida, { recursive: true, force: true });
fs.mkdirSync(salida, { recursive: true });

// ---------- main, en la raíz ----------
const MAIN = git('rev-parse', 'HEAD').toString().trim();
const deMain = git('ls-tree', '-r', '-z', '--name-only', MAIN).toString().split('\0').filter((p) => p && publica(p));
let total = 0;
for (const p of deMain) {
  const destino = path.join(salida, p);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(p, destino);
  total += fs.statSync(destino).size;
}
console.log(`main ${MAIN.slice(0, 7)}: ${deMain.length} archivos, ${mb(total)}`);

// ---------- una vista previa por PR ----------
const arranque = fs.readFileSync(path.join(AQUI, 'arranque.html'), 'utf8');
const swBase = fs.readFileSync(path.join(AQUI, 'sw.js'), 'utf8');
const sinSwJs = fs.readFileSync(path.join(AQUI, 'sin-sw.js'), 'utf8');
const SIN_SW = '__sin-sw.html';

// pone `trozo` lo primero del <head> (tras el <meta charset>, si lo hay)
function alPrincipio(html, trozo) {
  const tras = html.match(/<meta\s+charset[^>]*>/i) || html.match(/<head(\s[^>]*)?>/i);
  if (!tras) return trozo + html;
  const i = tras.index + tras[0].length;
  return html.slice(0, i) + '\n' + trozo + html.slice(i);
}
const conArranque = (html) => alPrincipio(html, arranque);

// ruta desde la raíz de `u` (relativa a `desde`, otra ruta desde la raíz), o null si va fuera de la web
function enRaiz(u, desde) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//') || u.startsWith('#')) return null;
  const a = new URL(u, 'http://raiz.invalid/' + desde);
  if (a.origin !== 'http://raiz.invalid') return null;
  let rel = a.pathname.slice(1);
  try { rel = decodeURIComponent(rel); } catch (e) { /* tal cual */ }
  return { rel, resto: a.search + a.hash };
}

// __sin-sw.html: el index.html del PR para los navegadores sin service worker. Con <base> en la raíz (main), lo que el
// HTML pide del PR apuntando a su carpeta, sus CSS en línea (con las url() ya resueltas) y sin-sw.js para lo que el
// juego pide por su cuenta
function paginaSinSw(html, n, propios, sha) {
  const pref = `pr/${n}/`;
  const del = (rel) => propios.has(rel) && rel !== 'index.html';
  const css = (rel) => {
    const t = git('cat-file', 'blob', `${sha}:${rel}`).toString('utf8');
    return t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => {
      const x = enRaiz(u, rel);
      return x ? `url(${q}${del(x.rel) ? pref : ''}${encodeURI(x.rel)}${x.resto}${q})` : m;
    }).replace(/<\/style/gi, '<\\/style');
  };
  let out = html.replace(/<link\b[^>]*>/gi, (tag) => {
    const h = /\bhref=(["'])([^"']+)\1/i.exec(tag);
    const x = h && enRaiz(h[2], '');
    return x && del(x.rel) && /\.css$/i.test(x.rel) && /\bstylesheet\b/i.test(tag) ? `<style>${css(x.rel)}</style>` : tag;
  }).replace(/(\s(?:src|href)=)(["'])([^"']+)\2/gi, (m, a, q, v) => {
    const x = enRaiz(v, '');
    return x && del(x.rel) ? a + q + pref + encodeURI(x.rel) + x.resto + q : m;
  });
  const datos = (JSON.stringify(pref) + ', ' + JSON.stringify([...propios].sort())).replace(/</g, '\\u003c');
  return alPrincipio(out, `<meta name="robots" content="noindex">\n<base href="../../">\n<script>${sinSwJs.replace(/^\/\/.*\n/gm, "").trim()}(${datos});</script>`);
}
const prs = JSON.parse(fs.readFileSync(prsJson, 'utf8')).sort((a, b) => b.number - a.number);
const publicados = [];

for (const pr of prs) {
  const n = Number(pr.number);
  const sha = String(pr.sha || '');
  if (!Number.isInteger(n) || n <= 0 || !/^[0-9a-f]{40}$/.test(sha)) continue;
  try {
    git('cat-file', '-e', `${sha}^{commit}`);
    git('cat-file', '-e', `${sha}:index.html`);
  } catch (e) {
    console.warn(`PR #${n}: no está el commit ${sha.slice(0, 7)} o no tiene index.html; se salta`);
    continue;
  }
  const dir = path.join(salida, 'pr', String(n));

  // qué cambia respecto a main: «estado\0ruta\0» por archivo
  const partes = git('diff-tree', '-r', '-z', '--no-renames', '--name-status', MAIN, sha).toString().split('\0');
  const propios = new Set(['index.html']);
  const quitados = [];
  for (let i = 0; i + 1 < partes.length; i += 2) {
    const estado = partes[i], p = partes[i + 1];
    if (!p || !publica(p)) continue;
    if (estado === 'D') quitados.push(p);
    else propios.add(p);
  }

  let peso = 0;
  for (const p of propios) {
    let datos = git('cat-file', 'blob', `${sha}:${p}`);
    if (p === 'index.html') {
      const html = datos.toString('utf8');
      datos = conArranque(html);
      const sinSw = paginaSinSw(html, n, propios, sha);
      escribe(path.join(dir, SIN_SW), sinSw);
      peso += Buffer.byteLength(sinSw);
    }
    escribe(path.join(dir, p), datos);
    peso += Buffer.byteLength(datos);
  }
  const datosSw = { pr: n, commit: sha, raiz: '../../', propios: [...propios].sort(), quitados: quitados.sort() };
  escribe(path.join(dir, SW), swBase.replace('/*VISTA_PREVIA*/null', () => JSON.stringify(datosSw)));
  total += peso;
  publicados.push({ number: n, sha, title: String(pr.title || ''), archivos: propios.size, quitados: quitados.length });
  console.log(`PR #${n} ${sha.slice(0, 7)}: ${propios.size} archivos propios (${mb(peso)}), ${quitados.length} quitados`);
}

// ---------- pr/index.html: la lista ----------
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const filas = publicados.length
  ? publicados.map((p) => `<li><a href="${p.number}/">#${p.number} · ${esc(p.title)}</a> <small>${p.sha.slice(0, 7)}</small></li>`).join('\n')
  : '<li>No hay ningún PR abierto.</li>';
escribe(path.join(salida, 'pr', 'index.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Vistas previas · Anime Survivor</title>
<style>body{margin:0;padding:32px 20px;background:#10131c;color:#e8ecf5;font:16px/1.6 system-ui,sans-serif}
main{max-width:760px;margin:auto}a{color:#8fc7ff}small{color:#8a93a8;font-family:ui-monospace,monospace}li{margin:6px 0}</style>
</head><body><main>
<h1>Vistas previas de los PR</h1>
<p>Cada PR abierto tiene aquí su versión del juego. <a href="../">Versión de main</a> (${MAIN.slice(0, 7)}).</p>
<ul>
${filas}
</ul>
</main></body></html>
`);

escribe(path.join(path.dirname(path.resolve(salida)), 'publicados.json'), JSON.stringify(publicados, null, 2));
console.log(`total: ${mb(total)} (Pages admite hasta 1 GB)`);
if (total > 1000 * 1048576) console.log('::warning::La web pasa de 1000 MB; GitHub Pages admite hasta 1 GB');
