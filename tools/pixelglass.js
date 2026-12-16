#!/usr/bin/env node
/* Anime Survivor — GENERADOR DE LOS MARCOS «PIXEL GLASS» (13-12-2026)
   Dibuja, píxel a píxel, los marcos de cristal pixelado de css/pixelglass.css y los escribe en ese archivo, entre las
   marcas «PG:GEN». Uso: node tools/pixelglass.js
   Cada marco es una imagen de 9 trozos (border-image: las esquinas fijas y los lados repetidos), de píxeles de 3 px
   (--pg-u). Lleva, de fuera adentro: el contorno oscuro (fuera de la caja), el canto de luz (más fuerte arriba a la
   izquierda, con un reflejo abajo a la derecha, como el liquid glass), un canto interior suave (el grosor del cristal),
   un tramado de brillo arriba y, en los grandes, dos reflejos diagonales en la esquina de arriba a la izquierda; debajo,
   una fila de sombra dura. Las esquinas son escaleras de píxeles: lo que queda fuera de la escalera se recorta con
   clip-path (shape(), con agujeros solo en esos píxeles, así no se recortan ni las sombras ni lo que sobresale).
   Tamaños: xs (esquina de 1 píxel), s (botones, píldoras, campos), m (tarjetas, recuadros de dentro), l (paneles,
   ventanas). Y «hundido» (sunk-s, sunk-m): el relieve al revés, para huecos (casillas de récords, barras, campos). */
'use strict';
const fs = require('fs');
const path = require('path');

const U = 3; // px de un píxel de la interfaz
const T = 8; // ancho del trozo que se repite en los lados (el del tramado de Bayer)
const LX = -0.62, LY = -0.785; // de dónde viene la luz: arriba a la izquierda
const B8 = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
const bay = (x, y) => (B8[((y % 8) + 8) % 8][((x % 8) + 8) % 8] + 0.5) / 64;
const q = (a, s = 0.04) => Math.round(a / s) * s;

// k: celdas de cada esquina (lo que mide su trozo); cut: cuántas celdas se comen las filas de arriba de cada esquina
const SIZES = {
  xs: { k: 2, cut: [1] },
  s: { k: 3, cut: [2, 1] },
  m: { k: 5, cut: [3, 1, 1] },
  l: { k: 8, cut: [5, 3, 2, 1, 1] },
};

function build(name, { k, cut }, sunk, rim, lit, M = 400) {
  const W = 2 * k + T, H = 2 * k + T; // una caja de muestra: las esquinas y un trozo de lado
  const inside = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const cx = Math.min(x, W - 1 - x), cy = Math.min(y, H - 1 - y);
    return !(cy < cut.length && cx < cut[cy]);
  };
  const outline = (x, y) => !inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1));
  // distancia al borde (1: el canto, 2: el canto de dentro, 3+: dentro)
  const dd = (x, y) => { // por capas: la 1 son las celdas de dentro con un vecino fuera
    if (!inside(x, y)) return 0;
    for (let d = 1; d <= 6; d++) {
      for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (Math.abs(a) + Math.abs(b) === d && !inside(x + a, y + b)) return d;
    }
    return 7;
  };
  const normal = (x, y) => { let nx = 0, ny = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!inside(x + a, y + b)) { nx += a; ny += b; } const l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l]; };
  const cells = []; // [x, y, color]
  const white = (a) => `rgba(255,255,255,${(+a.toFixed(2))})`;
  // (rim: el color del canto, para los de color: rarezas; sin él, blanco)
  const tint = (a) => rim ? `rgba(${rim},${(+Math.min(1, a).toFixed(2))})` : white(a);
  const dark = (a) => `rgba(6,4,20,${(+a.toFixed(2))})`;
  const O = sunk ? 0 : 1; // celdas de fuera (contorno); abajo, una más (la sombra)
  for (let y = -O; y < H + (sunk ? 0 : 2); y++) for (let x = -O; x < W + O; x++) {
    if (!inside(x, y)) {
      if (sunk) continue;
      if (outline(x, y)) cells.push([x, y, dark(0.46)]);
      else if (outline(x, y - 1) && y >= H - cut.length) cells.push([x, y, dark(0.3)]); // sombra dura, una fila bajo el contorno
      continue;
    }
    const d = dd(x, y);
    const [nx, ny] = normal(x, y); const dl = nx * LX + ny * LY;
    if (sunk) {
      if (d === 1) cells.push([x, y, dl > 0.05 ? dark(q(0.2 + 0.34 * dl)) : white(q(0.08 + 0.26 * Math.pow(-dl, 1.3)))]);
      else if (d === 2 && dl > 0.3) cells.push([x, y, dark(0.14)]);
      continue;
    }
    // (lit: «iluminado», lo seleccionado: el canto entero encendido, el de dentro más claro y más brillo arriba)
    if (d === 1) {
      let a = (rim ? (lit ? 0.72 : 0.42) : (lit ? 0.5 : 0.16)) + 0.7 * Math.pow(Math.max(0, dl), 2.2) + 0.36 * Math.pow(Math.max(0, -dl), 2.2);
      if (dl > 0.95) { cells.push([x, y, white(0.92)]); continue; }
      cells.push([x, y, tint(q(a, 0.06))]);
    } else if (d === 2) {
      const a = (rim ? (lit ? 0.3 : 0.12) : (lit ? 0.2 : 0.05)) + 0.24 * Math.pow(Math.max(0, -dl), 1.6) + 0.07 * Math.max(0, dl);
      cells.push([x, y, tint(q(a))]);
    } else {
      // reflejos diagonales (solo en la esquina de arriba a la izquierda de los medianos y grandes)
      const s = x + y, s1 = k >= 8 ? 6 : 4;
      if (k >= 5 && x < k && y < k && (s === s1 || s === s1 + 1)) { cells.push([x, y, white(0.22)]); continue; }
      if (k >= 8 && x < k && y < k && s === s1 + 4) { cells.push([x, y, white(0.13)]); continue; }
      if (k >= 8 && x >= W - k && y >= H - k && (W - 1 - x) + (H - 1 - y) === 3) { cells.push([x, y, white(0.11)]); continue; }
      // tramado de brillo arriba (Bayer), que se apaga hacia abajo
      const G = k - 2;
      if (G > 0 && y >= 2 && y < 2 + G && bay(x, y) < (lit ? 0.6 : 0.42) * Math.pow(1 - (y - 2) / G, 1.6)) cells.push([x, y, white(lit ? 0.12 : 0.075)]);
      else if (lit && d === 3) cells.push([x, y, tint(0.07)]); // (y un tercer canto, muy suave)
    }
  }
  // svg: celdas agrupadas por color, en filas
  const IW = W + 2 * O, IH = H + O + (sunk ? 0 : 2);
  const by = new Map();
  for (const [x, y, c] of cells) { if (!by.has(c)) by.set(c, []); by.get(c).push([x + O, y + O]); }
  let svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${IW}' height='${IH}' viewBox='0 0 ${IW} ${IH}' shape-rendering='crispEdges'>`;
  for (const [c, arr] of by) {
    arr.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let d = '', i = 0;
    while (i < arr.length) { const [x, y] = arr[i]; let n = 1; while (i + n < arr.length && arr[i + n][1] === y && arr[i + n][0] === x + n) n++; d += `M${x} ${y}h${n}v1h-${n}z`; i += n; }
    svg += `<path fill='${c}' d='${d}'/>`;
  }
  svg += '</svg>';
  const url = `url("data:image/svg+xml,${svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
  const sT = k + O, sR = k + O, sB = k + (sunk ? 0 : O + 1), sL = k + O;
  const bi = `${url} ${sT} ${sR} ${sB} ${sL} / ${sT * U}px ${sR * U}px ${sB * U}px ${sL * U}px / ${O * U}px ${O * U}px ${sunk ? 0 : 2 * U}px ${O * U}px repeat`;
  // agujeros del recorte: las celdas de fuera de la escalera que no son contorno, en las cuatro esquinas
  const holes = [];
  for (let y = 0; y < cut.length; y++) for (let x = 0; x < cut[y]; x++) {
    if (!sunk && outline(x, y)) continue;
    holes.push([x, y]);
  }
  // M: lo que se deja ver alrededor (sombras y lo que sobresale): 400 px; en el móvil, 64 (ver MÓVIL, abajo)
  const px = (n) => `${n * U}px`;
  const fromR = (n) => n ? `calc(100% - ${n * U}px)` : '100%';
  let sh = `shape(evenodd from -${M}px -${M}px, line to calc(100% + ${M}px) -${M}px, line to calc(100% + ${M}px) calc(100% + ${M}px), line to -${M}px calc(100% + ${M}px), close`;
  // por filas, juntando las celdas seguidas
  const rows = new Map(); for (const [x, y] of holes) { if (!rows.has(y)) rows.set(y, []); rows.get(y).push(x); }
  for (const [y, xs] of rows) {
    xs.sort((a, b) => a - b);
    const x0 = xs[0], x1 = xs[xs.length - 1] + 1;
    // arriba a la izquierda, arriba a la derecha, abajo a la izquierda, abajo a la derecha
    sh += `, move to ${px(x0)} ${px(y)}, hline to ${px(x1)}, vline to ${px(y + 1)}, hline to ${px(x0)}, close`;
    sh += `, move to ${fromR(x1)} ${px(y)}, hline to ${fromR(x0)}, vline to ${px(y + 1)}, hline to ${fromR(x1)}, close`;
    sh += `, move to ${px(x0)} ${fromR(y + 1)}, hline to ${px(x1)}, vline to ${fromR(y)}, hline to ${px(x0)}, close`;
    sh += `, move to ${fromR(x1)} ${fromR(y + 1)}, hline to ${fromR(x0)}, vline to ${fromR(y)}, hline to ${fromR(x1)}, close`;
  }
  sh += ')';
  return { bi, sh };
}

let out = ':root {\n';
for (const [n, s] of Object.entries(SIZES)) {
  const g = build(n, s, false);
  out += `  --pg-cut-${n}: ${g.sh};\n  --pg-bi-${n}: ${g.bi};\n`;
}
for (const n of ['s', 'm']) {
  const g = build(n, SIZES[n], true);
  out += `  --pg-cut-sunk-${n}: ${g.sh};\n  --pg-bi-sunk-${n}: ${g.bi};\n`;
}
// los de color de cada rareza (el canto del color de la rareza: Común, Raro, Épico, Legendario y Único, con el rojo de
// sus letras, más claro), para las tarjetas, las cajas, las llaves, los filtros y el marco del protagonista
const RAR = ['62,207,90', '96,164,255', '178,112,255', '255,197,49', '232,64,70'];
for (const n of ['s', 'm', 'l']) RAR.forEach((c, i) => { out += `  --pg-bi-${n}-r${i}: ${build(n, SIZES[n], false, c).bi};\n`; });
// los «iluminados» (lo seleccionado o con el foco: en vez de un anillo alrededor, que dejaba esquinas cuadradas, el
// cristal se enciende): blancos y, para las tarjetas, del color de su rareza
for (const n of ['xs', 's', 'm']) out += `  --pg-bi-${n}-lit: ${build(n, SIZES[n], false, null, true).bi};\n`;
RAR.forEach((c, i) => { out += `  --pg-bi-m-r${i}-lit: ${build('m', SIZES.m, false, c, true).bi};\n`; });
out += '}\n';
// MÓVIL (16-12-2026, Sergio: en su móvil Android, en horizontal, se dejaban de ver iconos, píldoras, la placa del nombre y
// el dock, a ratos). Lo que la tarjeta gráfica pinta aparte (lo que desenfoca lo de detrás, lo que se anima…) lleva su
// recorte en una máscara del tamaño del recorte entero: con 400 px de margen por cada lado, cada píldora de 36 px
// era una máscara de 836 × 836 px (a la densidad del móvil, ~2.350 × 2.350 píxeles de verdad, 22 MB), y entre todas
// pasaban de 500 MB: el móvil se quedaba sin memoria de gráficos y dejaba de pintar trozos. En móviles y tabletas (y
// en ventanas de móvil), 64 px de margen: las sombras caben igual y las máscaras ocupan 50 veces menos
out += '@media (hover: none) and (pointer: coarse), (max-width: 720px), (max-height: 500px) {\n  :root {\n';
for (const [n, s] of Object.entries(SIZES)) out += `    --pg-cut-${n}: ${build(n, s, false, null, false, 64).sh};\n`;
for (const n of ['s', 'm']) out += `    --pg-cut-sunk-${n}: ${build(n, SIZES[n], true, null, false, 64).sh};\n`;
out += '  }\n}\n';

const file = path.join(__dirname, '..', 'css', 'pixelglass.css');
const css = fs.readFileSync(file, 'utf8');
const A = '/* PG:GEN — generado por tools/pixelglass.js: no editar a mano */\n', B = '/* PG:GEN:FIN */';
const i = css.indexOf(A), j = css.indexOf(B);
if (i < 0 || j < 0) { console.error('faltan las marcas PG:GEN en css/pixelglass.css'); process.exit(1); }
fs.writeFileSync(file, css.slice(0, i + A.length) + out + css.slice(j));
console.log('css/pixelglass.css: marcos al día (' + out.length + ' caracteres)');
