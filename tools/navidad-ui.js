/* Anime Survivor — los dibujos de la interfaz del evento de Navidad (19-12-2026; ver js/eventos.js y
   css/eventos/navidad.css). Pixel art con el píxel de Pixel Glass (1 píxel del dibujo = 3 px de la pantalla), en SVG con
   crispEdges, como los marcos de tools/pixelglass.js:
     - nieve: la que se posa encima del dock, del botón Jugar, de las ventanas…: una tira (ni-c, se repite a lo ancho, con
       montoncitos arriba, gotas y carámbanos abajo) y sus dos puntas (ni-l, ni-r), con el contorno oscuro de Pixel Glass;
       y una más fina para las píldoras (nf-c, nf-l, nf-r);
     - luces: una guirnalda de bombillas de cuatro colores que se encienden por turnos (dos fotogramas, uno encima de otro);
     - gorro: el gorro de Papá Noel de la foto del perfil;
     - copos: dos losetas de copos de nieve para la pantalla de carga (se mueven a distinta velocidad).
   Escribe las variables --nv-* entre las marcas <navidad-ui> de css/eventos/navidad.css. Uso: node tools/navidad-ui.js
   (--ver hoja.png: además, una hoja con todos, ampliados; necesita Playwright) */
'use strict';
const fs = require('fs');
const path = require('path');
const CSS = path.join(__dirname, '..', 'css', 'eventos', 'navidad.css');

// los colores
const COL = {
  k: '#1a2132', // contorno (el de Pixel Glass, azulado)
  w: '#ffffff', // la nieve, al sol
  s: '#e9f1fb', // la nieve
  h: '#c3d3ea', // su sombra
  d: '#93a9cc', // su sombra más honda
  i: '#bfe6ff', // carámbano
  j: '#7fbde8', // carámbano, su punta
  r: '#d8303f', R: '#94192b', // rojo del gorro
  f: '#f6f2ea', F: '#c9c3bb', // el pelo blanco del gorro
};

// una rejilla de caracteres (filas) → SVG (una ruta por color, juntando los píxeles seguidos de cada fila)
function svg(rows, extra = '') {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length)), by = {};
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      if (c === '.' || c === ' ') { x++; continue; }
      let n = 1; while (x + n < row.length && row[x + n] === c) n++;
      (by[c] = by[c] || []).push(`M${x} ${y}h${n}v1h-${n}z`);
      x += n;
    }
  });
  let body = '';
  for (const c in by) {
    const col = COL[c] || c;
    const [fill, op] = col.includes('/') ? col.split('/') : [col, null];
    body += `<path fill='${fill}'${op ? ` fill-opacity='${op}'` : ''} d='${by[c].join('')}'/>`;
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}' shape-rendering='crispEdges'>${body}${extra}</svg>`;
}
const uri = (s) => `url("data:image/svg+xml,${s.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/"/g, "'")}")`;
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ---- La tira de nieve: W píxeles de ancho (se repite sin juntas), H filas. Un montón de nieve con la cima ondulada (su
// contorno, de la fila 0 a la 2; en los extremos de la tira, en la 1: así empalma con la siguiente y con las puntas), su
// luz arriba, su sombra abajo y el borde de abajo también ondulado (en la fila BASE o la de debajo), con alguna gota
// redonda y algún carámbano colgando. fina: más baja (para cosas pequeñas) ----
function tira(W, seed, fina) {
  const r = rng(seed), H = fina ? 8 : 11, BASE = fina ? 4 : 6, g = Array.from({ length: H }, () => Array(W).fill('.'));
  const a1 = r() * 6.28, a2 = r() * 6.28, a3 = r() * 6.28;
  const ola = (x, f1, f2, k1, k2, ph1, ph2) => k1 * Math.sin((2 * Math.PI * f1 * x) / W + ph1) + k2 * Math.sin((2 * Math.PI * f2 * x) / W + ph2);
  const lejos = (x) => Math.min(x, W - 1 - x); // (columnas hasta el extremo más cercano)
  const top = [], bot = [];
  for (let x = 0; x < W; x++) {
    const e = Math.min(1, lejos(x) / 3);
    top[x] = Math.max(0, Math.min(2, Math.round(1 - e * ola(x, 2, 5, 0.9, 0.55, a1, a2))));
    bot[x] = BASE + (e > 0.99 && ola(x, 3, 7, 0.6, 0.4, a3, a1) > 0.35 ? 1 : 0);
  }
  // lo que cuelga: gotas (3 de ancho y 2 de largo, o 2 y 1) y carámbanos (1 de ancho, 2 o 3 de largo), separados
  const cuelga = [];
  for (let x = 4; x < W - 5;) {
    const t = r();
    if (t < 0.3) { const ancho = fina ? 2 : 2 + (r() < 0.6 ? 1 : 0); cuelga.push({ tipo: 'gota', x, ancho, L: fina ? 1 : ancho - 1 }); x += ancho + 6 + Math.floor(r() * 6); }
    else if (t < 0.5) { cuelga.push({ tipo: 'hielo', x, L: fina ? 2 : 2 + (r() < 0.5 ? 1 : 0) }); x += 7 + Math.floor(r() * 6); }
    else x += 3 + Math.floor(r() * 4);
  }
  const relleno = Array.from({ length: H }, () => Array(W).fill(false));
  for (let x = 0; x < W; x++) for (let y = top[x] + 1; y < bot[x]; y++) relleno[y][x] = true;
  const hielo = Array.from({ length: H }, () => Array(W).fill(false));
  for (const c of cuelga) {
    if (c.tipo === 'gota') for (let k = 0; k < c.ancho; k++) { const L = c.L + (k > 0 && k < c.ancho - 1 ? 1 : 0); for (let d = 0; d < L; d++) relleno[bot[c.x + k] + d][c.x + k] = true; }
    else for (let d = 0; d < c.L; d++) hielo[bot[c.x] + d][c.x] = true;
  }
  // los colores: la luz en la fila de arriba de cada columna y la sombra en la de abajo
  for (let x = 0; x < W; x++) {
    const ys = []; for (let y = 0; y < H; y++) if (relleno[y][x]) ys.push(y);
    ys.forEach((y, i) => { g[y][x] = i === 0 ? 'w' : i === ys.length - 1 ? 'h' : 's'; });
    for (let y = 0; y < H; y++) if (hielo[y][x]) g[y][x] = relleno[y + 1] && (hielo[y + 1] || [])[x] ? 'i' : 'j';
  }
  // el contorno: lo vacío junto a algo (a los lados, arriba y abajo; la tira se repite, así que da la vuelta)
  const lleno = (x, y) => y >= 0 && y < H && g[y][(x + W) % W] !== '.' && g[y][(x + W) % W] !== 'k';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '.') continue;
    if (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1)) g[y][x] = 'k';
  }
  return g.map((row) => row.join(''));
}
// las puntas (izquierda; la derecha, en espejo): la nieve baja por el borde y se redondea, con una gota colgando por
// fuera. Sus dos columnas de la derecha, como los extremos de la tira (cima en la fila 1, borde de abajo en BASE)
const PUNTA = [
  '.........',
  '.....kkkk',
  '...kkwwww',
  '..kwwssss',
  '.kwssssss',
  '.ksshhhhh',
  '.khhkkkkk',
  '.khk.....',
  '..k......',
  '.........',
  '.........',
];
const PUNTA_FINA = [
  '.......',
  '....kkk',
  '..kkwww',
  '.kwhhhh',
  '.khkkkk',
  '..k....',
  '.......',
  '.......',
];
const espejo = (rows) => rows.map((r) => r.split('').reverse().join(''));

// ---- La guirnalda de luces: 40 px de ancho, un cable que cuelga en arco y cuatro bombillas (rojo, oro, verde y azul) de
// 3 x 4 con su casquillo; dos fotogramas (uno encima del otro): en cada uno, dos encendidas, con su brillo y su halo, y
// dos a media luz ----
const BOMB = [['#ff4d5e', '#b3202f'], ['#ffd34d', '#c98e12'], ['#55e07f', '#1e9a48'], ['#5cb8ff', '#2366c4']];
function luces() {
  const W = 40, H = 13, frames = [];
  const dim = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  for (let f = 0; f < 2; f++) {
    const g = Array.from({ length: H }, () => Array(W).fill('.'));
    const cy = (x) => 1 + Math.round(3 * Math.sin((Math.PI * (x + 0.5)) / W));
    for (let x = 0; x < W; x++) g[cy(x)][x] = '#2f5b3c';
    [4, 14, 24, 34].forEach((x, n) => {
      const y = cy(x + 1) + 1, lit = (n + f) % 2 === 0, [c0, o0] = BOMB[n];
      const c = lit ? c0 : dim(c0, 0.62), o = lit ? o0 : dim(o0, 0.62);
      if (lit) for (const [dx, dy] of [[-1, 2], [-1, 3], [-1, 4], [3, 2], [3, 3], [3, 4], [0, 5], [2, 5], [1, 6], [0, 6], [2, 6], [-1, 5], [3, 5]]) {
        if (g[y + dy] && g[y + dy][x + dx] === '.') g[y + dy][x + dx] = c0 + '/0.32';
      }
      g[y][x + 1] = '#2b3a30';
      g[y + 1][x] = g[y + 1][x + 1] = g[y + 1][x + 2] = '#46564b';
      g[y + 2][x] = lit ? '#ffffff' : c; g[y + 2][x + 1] = c; g[y + 2][x + 2] = c;
      g[y + 3][x] = c; g[y + 3][x + 1] = c; g[y + 3][x + 2] = o;
      g[y + 4][x] = c; g[y + 4][x + 1] = o; g[y + 4][x + 2] = o;
      g[y + 5][x + 1] = o;
    });
    frames.push(g);
  }
  // (a SVG: cada celda con su color)
  let body = '';
  frames.forEach((g, f) => g.forEach((row, y) => row.forEach((c, x) => {
    if (c === '.') return;
    const [fill, op] = c.split('/');
    body += `<rect x='${x}' y='${y + f * H}' width='1' height='1' fill='${fill}'${op ? ` fill-opacity='${op}'` : ''}/>`;
  })));
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${2 * H}' viewBox='0 0 ${W} ${2 * H}' shape-rendering='crispEdges'>${body}</svg>`;
}

// ---- El gorro de Papá Noel (15 x 12), con la borla a la derecha ----
const GORRO = [
  '..........kkkk.',
  '......kkkkkffk.',
  '....kkrrrrkfFFk',
  '...krrrrrrRkFk.',
  '..krrrrrrrrRk..',
  '..krrrrrrrrRk..',
  '.krrrrrrrrrRRk.',
  'kffffffffffffk.',
  'kfffffffffffffk',
  'kfFFfFFFfFFFFk.',
  '.kkkkkkkkkkkkk.',
];

// ---- Copos para la pantalla de carga: losetas de 48 x 48 con copos de 1 px y algunos de 2 ----
function copos(seed, n, grandes) {
  const r = rng(seed), W = 48, g = Array.from({ length: W }, () => Array(W).fill('.'));
  for (let k = 0; k < n; k++) { const x = Math.floor(r() * W), y = Math.floor(r() * W); g[y][x] = 'w'; }
  for (let k = 0; k < grandes; k++) { const x = Math.floor(r() * (W - 1)), y = Math.floor(r() * (W - 1)); g[y][x] = g[y][x + 1] = g[y + 1][x] = g[y + 1][x + 1] = 'w'; }
  return svg(g.map((r) => r.join('')).map((r) => r));
}

const piezas = {
  'ni-c': svg(tira(48, 11, false)),
  'ni-l': svg(PUNTA),
  'ni-r': svg(espejo(PUNTA)),
  'nf-c': svg(tira(32, 5, true)),
  'nf-l': svg(PUNTA_FINA),
  'nf-r': svg(espejo(PUNTA_FINA)),
  luces: luces(),
  gorro: svg(GORRO),
  'copos-1': copos(3, 9, 0),
  'copos-2': copos(9, 4, 3),
};

let src = fs.readFileSync(CSS, 'utf8');
const a = src.indexOf('/* <navidad-ui> */'), b = src.indexOf('/* </navidad-ui> */');
if (a < 0 || b < 0) throw new Error('faltan las marcas <navidad-ui> en ' + CSS);
const vars = Object.entries(piezas).map(([k, v]) => `  --nv-${k}: ${uri(v)};`).join('\n');
src = src.slice(0, a) + '/* <navidad-ui> */\n:root {\n' + vars + '\n}\n' + src.slice(b);
fs.writeFileSync(CSS, src);
console.log('ok', Object.keys(piezas).join(', '));

if (process.argv.includes('--ver')) {
  const out = process.argv[process.argv.indexOf('--ver') + 1];
  const html = `<body style="margin:0;background:#3a3550;padding:20px">${Object.entries(piezas).map(([k, v]) => `<div style="color:#fff;font:12px sans-serif">${k}</div><img style="image-rendering:pixelated;zoom:8;background:#5a5070" src="data:image/svg+xml,${encodeURIComponent(v)}">`).join('')}</body>`;
  const { chromium } = require('playwright');
  (async () => {
    const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 900, height: 600 } });
    await p.setContent(html); await p.screenshot({ path: out, fullPage: true }); await br.close();
  })();
}
