/* Anime Survivor — PIXEL GLASS (13-12-2026): el cristal pixelado de lo que cambia de forma mientras se mueve
   Lo fijo (paneles, botones, píldoras…) lleva un marco de border-image (css/pixelglass.css, de tools/pixelglass.js). Lo
   que cambia de forma en cada fotograma (la barra del dock con su muesca que se desliza, y su círculo) se dibuja aquí,
   celda a celda, con los mismos píxeles de 3 px (U) y las mismas capas que esos marcos: contorno oscuro por fuera, canto
   de luz según de dónde le llega (fuerte arriba a la izquierda, con un reflejo abajo a la derecha), canto suave por
   dentro, tramado de brillo arriba, reflejos diagonales en la esquina de arriba a la izquierda y una fila de sombra
   dura debajo.
   frame(m, W, H, o): m, la forma (una celda por píxel: 1 dentro, 0 fuera; W x H celdas). Devuelve el relleno (un
   trazado de SVG en px, filas de celdas: sirve también de clip-path) y las capas de color (color → trazado), para
   pintarlas en un SVG con shape-rendering: crispEdges. */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  const U = 3;
  const LX = -0.62, LY = -0.785; // la luz, de arriba a la izquierda
  const B8 = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
  const bay = (x, y) => (B8[((y % 8) + 8) % 8][((x % 8) + 8) % 8] + 0.5) / 64;
  const q = (a, s) => Math.round(a / s) * s;
  const W1 = (a) => `rgba(255,255,255,${(+a.toFixed(2))})`;
  const D1 = (a) => `rgba(6,4,20,${(+a.toFixed(2))})`;

  // filas de celdas seguidas → trazado en px
  function runs(list) {
    list.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let d = '', i = 0;
    while (i < list.length) {
      const x = list[i][0], y = list[i][1]; let n = 1;
      while (i + n < list.length && list[i + n][1] === y && list[i + n][0] === x + n) n++;
      d += `M${x * U} ${y * U}h${n * U}v${U}h-${n * U}z`; i += n;
    }
    return d;
  }

  // o: { gloss: filas del tramado de brillo (0, sin), streaks: reflejos diagonales, shadow: fila de sombra (true) }
  function frame(m, W, H, o = {}) {
    const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] === 1;
    const layers = new Map();
    const add = (c, x, y) => { let l = layers.get(c); if (!l) layers.set(c, (l = [])); l.push([x, y]); };
    // distancia al borde de cada celda de dentro (1: el canto; 2: el canto de dentro; 3: más adentro)
    const dist = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) dist[y * W + x] = (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1)) ? 1 : 3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (dist[i] === 3 && ((x > 0 && dist[i - 1] === 1) || (x < W - 1 && dist[i + 1] === 1) || (y > 0 && dist[i - W] === 1) || (y < H - 1 && dist[i + W] === 1))) dist[i] = 2;
    }
    const normal = (x, y) => { let nx = 0, ny = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!at(x + a, y + b)) { nx += a; ny += b; } const l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l]; };
    let fill = '';
    const G = o.gloss || 0, s1 = 6;
    for (let y = 0; y < H; y++) {
      // el relleno, por filas
      let x = 0;
      while (x < W) {
        if (!at(x, y)) { x++; continue; }
        let x2 = x; while (x2 < W && at(x2, y)) x2++;
        fill += `M${x * U} ${y * U}h${(x2 - x) * U}v${U}h-${(x2 - x) * U}z`; x = x2;
      }
      for (x = 0; x < W; x++) {
        const d = dist[y * W + x]; if (!d) continue;
        if (d < 3) {
          const [nx, ny] = normal(x, y), dl = nx * LX + ny * LY;
          if (d === 1) add(W1(dl > 0.95 ? 0.92 : q(0.16 + 0.7 * Math.pow(Math.max(0, dl), 2.2) + 0.36 * Math.pow(Math.max(0, -dl), 2.2), 0.06)), x, y);
          else add(W1(q(0.05 + 0.24 * Math.pow(Math.max(0, -dl), 1.6) + 0.07 * Math.max(0, dl), 0.04)), x, y);
          continue;
        }
        if (o.streaks && x < 12 && y < 12) {
          const s = x + y;
          if (s === s1 || s === s1 + 1) { add(W1(0.22), x, y); continue; }
          if (s === s1 + 4) { add(W1(0.13), x, y); continue; }
        }
        if (G && y >= 2 && y < 2 + G && bay(x, y) < 0.42 * Math.pow(1 - (y - 2) / G, 1.6)) add(W1(0.075), x, y);
      }
    }
    // contorno (fuera, junto a la forma) y sombra dura (bajo el contorno de abajo)
    const out = (x, y) => !at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1));
    for (let y = -1; y <= H + 1; y++) for (let x = -1; x <= W; x++) {
      if (at(x, y)) continue;
      if (out(x, y)) add(D1(0.46), x, y);
      else if (o.shadow !== false && y >= H - 1 && out(x, y - 1)) add(D1(0.3), x, y);
    }
    const paths = new Map(); for (const [c, l] of layers) paths.set(c, runs(l));
    return { fill, paths };
  }

  // pinta las capas en un <g> de un SVG, con un <path> por color (los reutiliza de un fotograma a otro)
  function paint(g, paths) {
    const have = g._pg || (g._pg = new Map());
    for (const [c, el] of have) if (!paths.has(c)) el.setAttribute('d', '');
    for (const [c, d] of paths) {
      let el = have.get(c);
      if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('fill', c); g.appendChild(el); have.set(c, el); }
      if (el._d !== d) { el.setAttribute('d', d); el._d = d; }
    }
  }

  // un círculo de píxeles de n celdas de lado
  function circle(n) {
    const m = new Uint8Array(n * n), r = n / 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - r, dy = y + 0.5 - r; m[y * n + x] = dx * dx + dy * dy <= r * r ? 1 : 0; }
    return m;
  }

  // ---------- Iconos de píxel (los de línea de antes, GI_PATHS en js/ui.js, y los de index.html) ----------
  // 9 x 9 celdas, '#' lleno; se pintan del color del texto (currentColor) a 2 px la celda (18 px, lo que medían)
  const GLY = {
    play: ['..#......', '..##.....', '..###....', '..####...', '..#####..', '..####...', '..###....', '..##.....', '..#......'],
    collection: ['...######', '...#....#', '######..#', '#....#..#', '#....#..#', '#....#..#', '#....####', '#....#...', '######...'],
    train: ['.........', '.#.....#.', '##.....##', '##.....##', '#########', '##.....##', '##.....##', '.#.....#.', '.........'],
    shop: ['...###...', '..#...#..', '..#...#..', '#########', '#.......#', '#.......#', '#.......#', '.#.....#.', '..#####..'],
    missions: ['..#####..', '#########', '#.......#', '#.....#.#', '#....#..#', '#.#.#...#', '#..#....#', '#.......#', '#########'],
    trophy: ['.#######.', '#.#####.#', '#.#####.#', '.#.###.#.', '...###...', '....#....', '....#....', '...###...', '..#####..'],
    gear: ['....#....', '.#.###.#.', '..#####..', '.##...##.', '###...###', '.##...##.', '..#####..', '.#.###.#.', '....#....'],
    heart: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    sound: ['....#....', '...##..#.', '####.#..#', '#...#.#.#', '#...#.#.#', '#...#.#.#', '####.#..#', '...##..#.', '....#....'],
    mute: ['....#....', '...##....', '####.#...', '#...#.#.#', '#...#..#.', '#...#.#.#', '####.#...', '...##....', '....#....'],
    pause: ['.........', '.##...##.', '.##...##.', '.##...##.', '.##...##.', '.##...##.', '.##...##.', '.##...##.', '.........'],
    clock: ['..#####..', '.#.....#.', '#...#...#', '#...#...#', '#...###.#', '#.......#', '#.......#', '.#.....#.', '..#####..'],
    skull: ['..#####..', '.#######.', '#########', '#..###..#', '#..###..#', '#########', '.###.###.', '..#####..', '..#.#.#..'],
    star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'],
    right: ['.........', '..#......', '..##.....', '...##....', '....##...', '...##....', '..##.....', '..#......', '.........'],
    left: ['.........', '......#..', '.....##..', '....##...', '...##....', '....##...', '.....##..', '......#..', '.........'],
    down: ['.........', '.........', '.#.....#.', '.##...##.', '..##.##..', '...###...', '....#....', '.........', '.........'],
    save: ['########.', '#.#####.#', '#.#####.#', '#.......#', '#.......#', '#.#####.#', '#.#####.#', '#.#####.#', '#########'],
    bell: ['....#....', '..#####..', '.#######.', '.#######.', '.#######.', '.#######.', '#########', '.........', '...###...'],
    full: ['###...###', '#.......#', '#.......#', '.........', '.........', '.........', '#.......#', '#.......#', '###...###'],
    exit: ['....#####', '....#...#', '..#.....#', '.##.....#', '#######.#', '.##.....#', '..#.....#', '....#...#', '....#####'],
    user: ['...###...', '..#####..', '..#####..', '..#####..', '...###...', '.........', '.#######.', '#########', '#########'],
    // (el + de los pedestales vacíos de la tarjeta del perfil, 19-12-2026)
    plus: ['...###...', '...###...', '...###...', '#########', '#########', '#########', '...###...', '...###...', '...###...'],
  };
  // (los nombres de GI_PATHS que se dibujan con otro)
  const GALIAS = { resume: 'play', records: 'trophy', settings: 'gear', chevron: 'right', caret: 'down', back: 'left' };
  const gcache = {};
  function glyphPath(k) {
    k = GALIAS[k] || k;
    if (gcache[k] != null) return gcache[k];
    const g = GLY[k]; if (!g) return (gcache[k] = '');
    let d = '';
    g.forEach((row, y) => { let x = 0; while (x < row.length) { if (row[x] !== '#') { x++; continue; } let n = 0; while (row[x + n] === '#') n++; d += `M${x} ${y}h${n}v1h-${n}z`; x += n; } });
    return (gcache[k] = d);
  }
  const glyph = (k, cls = '') => `<svg class="gi gi-px ${cls}" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path d="${glyphPath(k)}"/></svg>`;
  const hasGlyph = (k) => !!GLY[GALIAS[k] || k];

  // ---------- La tarjeta del protagonista: su fondo animado, en píxeles ----------
  // (13-12-2026, Sergio: «En la tarjeta de personaje (hero) edita también las partículas, el pulso y el charco. Es
  // decir, la animación. Y hazla también pixel glass»). Lo mismo que antes (css/style.css, «Fondo animado del
  // protagonista»), del color de su rareza (--fx, con su fuerza --fa), pero de píxeles de 3 px, como los de la animación
  // de una hoja de sprites: cada cosa, sus fotogramas uno debajo de otro en un lienzo pequeño (un píxel por celda,
  // estirado sin suavizado) que el CSS desliza a saltos (steps), sin volver a pintar nada:
  //  - el aura (.pgx-aura): un resplandor redondo tramado (Bayer, 5 tonos) que respira en 6 fotogramas;
  //  - el charco (.pgx-floor): un óvalo de cristal a sus pies: la luz tramada, un canto de luz (fuerte arriba a la
  //    izquierda, como los marcos), un canto suave por dentro y un reflejo;
  //  - el pulso (.pgx-ring): las dos ondas que salen del charco, de un píxel de grueso, en 18 fotogramas;
  //  - las chispas siguen siendo los .hc-sp (css/pixelglass.css: cruces de píxeles que suben a saltos y titilan).
  // Se rehace si la tarjeta cambia de tamaño (ResizeObserver).
  let cx0 = null;
  const rgbOf = (v) => {
    if (!cx0) cx0 = document.createElement('canvas').getContext('2d');
    cx0.fillStyle = '#fff'; cx0.fillStyle = (v || '').trim() || '#fff';
    const c = cx0.fillStyle; let m = /^#([0-9a-f]{6})$/i.exec(c);
    if (m) { const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    m = /rgba?\(([^)]+)\)/.exec(c); return m ? m[1].split(',').slice(0, 3).map(Number) : [255, 255, 255];
  };
  // pinta una celda encima de lo que ya hay (como source-over)
  function cell(d, w, x, y, rgb, a) {
    if (a <= 0.004 || x < 0 || y < 0 || x >= w) return;
    const i = (y * w + x) * 4; if (i + 3 >= d.length) return;
    const A = Math.min(1, a), B = d[i + 3] / 255, o = A + B * (1 - A);
    for (let k = 0; k < 3; k++) d[i + k] = (rgb[k] * A + d[i + k] * B * (1 - A)) / o;
    d[i + 3] = o * 255;
  }
  const WH = [255, 255, 255];
  const mix = (c, t) => c.map((v) => Math.round(v + (255 - v) * t));
  const AURA = [1, 1.04, 1.08, 1.12, 1.08, 1.04], NR = 18;
  function heroBuild(fx) {
    const W = fx.clientWidth, H = fx.clientHeight; if (W < 30 || H < 30) return;
    const cw = Math.ceil(W / U), ch = Math.ceil(H / U), key = cw + 'x' + ch;
    const cs = getComputedStyle(fx), col = rgbOf(cs.getPropertyValue('--fx')), fa = parseFloat(cs.getPropertyValue('--fa')) || 1;
    // (encima de una baldosa del suelo, desde el 18-12-2026: el charco y las ondas, con su forma de hexágono (--fl-hex: 1),
    // en medio de su cara (--fl-y, a lo alto, y --fl-a, el medio ancho del charco, en fracciones del recuadro), y el aura
    // donde va el cuerpo (--au-y; --au-r, su radio, en fracción del ancho). Sin ellas, como en la tarjeta de antes)
    const nv = (p, dv) => { const v = parseFloat(cs.getPropertyValue(p)); return isNaN(v) ? dv : v; };
    const HEX = nv('--fl-hex', 0) > 0, FY = nv('--fl-y', 0.88), FA = nv('--fl-a', 0.37), AY = nv('--au-y', 0.58), AR = nv('--au-r', 0.48);
    const pk = key + col.join() + [HEX, FY, FA, AY, AR].join();
    if (fx._pgKey === pk) return; fx._pgKey = pk;
    const mk = (n) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch * n; const g = c.getContext('2d'); return { c, g, img: g.createImageData(cw, ch * n) }; };
    // el aura: radio y caída como el degradado de antes (.36 en el centro, .13 al 42 %, nada al 68 %), a 5 tonos tramados
    const au = mk(AURA.length), acx = cw * 0.5, acy = ch * AY;
    AURA.forEach((sc, f) => {
      const R = ((AR * W) / U) * sc, lim = R * 0.68;
      // (el lienzo está vacío: cada celda se escribe tal cual, con su tono de los 5)
      const d = au.img.data, tone = [0, 1, 2, 3, 4, 5].map((k) => Math.round(Math.min(0.85, (k / 5) * 0.36 * fa) * 255)), iR = 1 / R;
      for (let y = Math.max(0, Math.floor(acy - lim)); y < Math.min(ch, Math.ceil(acy + lim)); y++) {
        const v = (y + 0.5 - acy) * iR, v2 = v * v, row = B8[y & 7];
        for (let x = Math.max(0, Math.floor(acx - lim)); x < Math.min(cw, Math.ceil(acx + lim)); x++) {
          const u = (x + 0.5 - acx) * iR, dn = Math.sqrt(u * u + v2); if (dn >= 0.68) continue;
          const a = dn < 0.42 ? 1 + (0.13 / 0.36 - 1) * (dn / 0.42) : (0.13 / 0.36) * (1 - (dn - 0.42) / 0.26);
          const k = Math.min(5, Math.floor(a * 5 + (row[x & 7] + 0.5) / 64)); if (k <= 0) continue;
          const i = ((y + f * ch) * cw + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = tone[k];
        }
      }
    });
    au.g.putImageData(au.img, 0, 0);
    // el charco y las ondas: el óvalo de antes (74 % x 13 %, al 88 % de alto)
    // (en hexágono: de punta arriba y dos tercios de alto, como la baldosa; «e», cuánto se aleja del centro: 1, en el borde)
    const fcx = cw * 0.5, fcy = ch * FY, A0 = (FA * W) / U, B0 = HEX ? A0 * (2 / 3) : (0.065 * H) / U;
    const hexN = (u, v) => Math.max(Math.abs(u), Math.abs(v) + Math.abs(u) / 2);
    const ell = HEX ? (x, y, s) => hexN((x + 0.5 - fcx) / (A0 * s), (y + 0.5 - fcy) / (B0 * s)) : (x, y, s) => Math.hypot((x + 0.5 - fcx) / (A0 * s), (y + 0.5 - fcy) / (B0 * s));
    const nrm = (x, y, s) => { const nx = (x + 0.5 - fcx) / (A0 * s) ** 2, ny = (y + 0.5 - fcy) / (B0 * s) ** 2, l = Math.hypot(nx, ny) || 1; return (nx / l) * LX + (ny / l) * LY; };
    const fl = mk(1), E = 0.82, inE = (x, y) => ell(x, y, 1) <= E;
    const rimE = (x, y) => inE(x, y) && (!inE(x - 1, y) || !inE(x + 1, y) || !inE(x, y - 1) || !inE(x, y + 1));
    const y0 = Math.max(0, Math.floor(fcy - B0 - 1)), y1 = Math.min(ch, Math.ceil(fcy + B0 + 1));
    const hy = Math.round(fcy - B0 * E * 0.45);
    for (let y = y0; y < y1; y++) for (let x = Math.max(0, Math.floor(fcx - A0 - 1)); x < Math.min(cw, Math.ceil(fcx + A0 + 1)); x++) {
      const e = ell(x, y, 1);
      // la luz: .62 en el centro, .22 al 55 %, nada en el borde
      const a = e < 0.55 ? 0.62 + (0.22 - 0.62) * (e / 0.55) : e < 1 ? 0.22 * (1 - (e - 0.55) / 0.45) : 0;
      const k = Math.min(5, Math.floor((a / 0.62) * 5 + bay(x, y)));
      if (k > 0) cell(fl.img.data, cw, x, y, col, Math.min(0.9, (k / 5) * 0.62 * fa));
      if (!inE(x, y)) continue;
      const dl = nrm(x, y, 1);
      if (rimE(x, y)) cell(fl.img.data, cw, x, y, WH, 0.14 + 0.55 * Math.pow(Math.max(0, dl), 1.5) + 0.2 * Math.pow(Math.max(0, -dl), 2));
      else if (rimE(x - 1, y) || rimE(x + 1, y) || rimE(x, y - 1) || rimE(x, y + 1)) cell(fl.img.data, cw, x, y, mix(col, 0.6), 0.1 + 0.2 * Math.max(0, -dl));
      else if (y === hy && x >= fcx - A0 * 0.52 && x < fcx - A0 * 0.2) cell(fl.img.data, cw, x, y, WH, 0.42);
      else if (y === hy && x >= fcx - A0 * 0.14 && x < fcx - A0 * 0.06) cell(fl.img.data, cw, x, y, WH, 0.3);
    }
    fl.g.putImageData(fl.img, 0, 0);
    // las ondas: como antes, de .35 a 1,45 veces el óvalo, frenando (ease-out), y apareciendo y apagándose; dos, a
    // medio ciclo una de otra (en cada fotograma van las dos). De un píxel; arriba, con algo de brillo de cristal. (Cada
    // óvalo, a una máscara primero: el canto sale de mirar sus vecinas en ella, sin volver a calcular)
    const rg = mk(NR), light = mix(col, 0.45);
    for (let f = 0; f < NR; f++) for (const p of [f / NR, ((f + NR / 2) % NR) / NR]) {
      const s = 0.35 + 1.1 * (1 - (1 - p) ** 2), o = p < 0.18 ? (p / 0.18) * 0.9 : 0.9 * (1 - (p - 0.18) / 0.82);
      const al = Math.min(0.95, o * 0.65 * fa); if (al < 0.02) continue;
      const ia = 1 / (A0 * s), ib = 1 / (B0 * s);
      const bx = Math.floor(fcx - A0 * s) - 1, by = Math.floor(fcy - B0 * s) - 1;
      const mw = Math.ceil(fcx + A0 * s) + 2 - bx, mh = Math.ceil(fcy + B0 * s) + 2 - by;
      if (mw <= 0 || mh <= 0) continue;
      const m = new Uint8Array(mw * mh);
      for (let y = 0; y < mh; y++) { const v = (y + by + 0.5 - fcy) * ib, v2 = v * v; for (let x = 0; x < mw; x++) { const u = (x + bx + 0.5 - fcx) * ia; m[y * mw + x] = (HEX ? hexN(u, v) <= 1 : u * u + v2 <= 1) ? 1 : 0; } }
      // (la máscara deja una celda de margen alrededor: las vecinas de las de dentro siempre están en ella)
      for (let y = 1; y < mh - 1; y++) for (let x = 1; x < mw - 1; x++) {
        const i = y * mw + x;
        if (!m[i] || (m[i - 1] && m[i + 1] && m[i - mw] && m[i + mw])) continue;
        const X = x + bx, Y = y + by; if (Y < 0 || Y >= ch) continue; // (no se sale a otro fotograma)
        cell(rg.img.data, cw, X, Y + f * ch, nrm(X, Y, s) > 0.4 ? light : col, al);
      }
    }
    rg.g.putImageData(rg.img, 0, 0);
    let box = fx.querySelector(':scope > .pgx');
    if (!box) { box = document.createElement('div'); box.className = 'pgx'; fx.prepend(box); }
    box.style.width = cw * U + 'px'; box.style.height = ch * U + 'px';
    const layer = (cls, o) => { const l = document.createElement('div'); l.className = 'pgx-l ' + cls; o.c.style.height = (o.c.height / ch) * 100 + '%'; l.appendChild(o.c); return l; };
    box.replaceChildren(layer('pgx-aura', au), layer('pgx-floor', fl), layer('pgx-ring', rg));
    fx.classList.add('pgx-on');
  }
  function heroFx(fx) {
    if (!fx || fx._pgRO) return;
    if (typeof ResizeObserver === 'undefined') { requestAnimationFrame(() => heroBuild(fx)); return; }
    // (la primera vez, enseguida; al cambiar de tamaño, cuando se queda quieto: no a cada paso de un redimensionado)
    let t = 0;
    fx._pgRO = new ResizeObserver(() => { clearTimeout(t); if (!fx._pgKey) heroBuild(fx); else t = setTimeout(() => heroBuild(fx), 150); });
    fx._pgRO.observe(fx);
  }

  // ---------- Las baldosas del suelo: la del protagonista y las del grupo (18-12-2026) ----------
  // (Sergio, con su imagen de referencia: «Quiero que estéticamente se parezca más a la foto. Lo que quiero que se parezca:
  // baldosas del suelo, personajes sin recuadro encima de las baldosas, geometría de las baldosas. Lo que no: diseño de la
  // imagen, personajes de la imagen. Quiero que el resultado mantenga el estilo pixel glass»). Hexágonos de punta arriba,
  // vistos desde arriba y de frente (aplastados a lo alto), con los lados de la derecha y de la izquierda de pie, y los
  // inclinados, en escalones de 3 celdas por 1 (1:3): k celdas de subida en 3k; 6k de ancho y 4k de alto (dos tercios del
  // ancho, como en la foto). Debajo, su canto, t celdas: una losa de cristal. En píxeles de 3 px (U), en un recuadro de
  // cw x ch celdas: el más grande que cabe, centrado a lo ancho y arriba, con una celda de contorno alrededor.
  //  - tk: el grueso del canto, en fracción del ancho (la del protagonista, más gruesa: es su pedestal)
  // Devuelve dónde empieza y acaba cada columna de la cara de arriba (yt, yb: -1 fuera)
  function hexGeom(cw, ch, tk) {
    const k = Math.max(2, Math.min(Math.floor((cw - 2) / 6), Math.floor((ch - 4) / (4 + 6 * tk))));
    const t = Math.max(1, Math.round(6 * k * tk)), x0 = Math.floor((cw - 6 * k) / 2), cx = x0 + 3 * k, cy = 1 + 2 * k;
    const yt = new Int16Array(cw).fill(-1), yb = new Int16Array(cw).fill(-1);
    for (let x = x0; x < x0 + 6 * k; x++) {
      const lim = 2 * k - Math.abs(x + 0.5 - cx) / 3;
      yt[x] = Math.ceil(cy - lim - 0.5 - 1e-6); yb[x] = Math.floor(cy + lim - 0.5 + 1e-6);
    }
    return { k, t, x0, x1: x0 + 6 * k, cx, cy, yt, yb, cw, ch };
  }
  // (el hexágono de dentro de la cara, el de su línea de cristal: k2 en vez de k; de él sale el haz de luz, hazBuild)
  const hexK2 = (k) => Math.max(1, k - Math.max(2, Math.round(k * 0.22)));
  const hFace = (G, x, y) => x >= G.x0 && x < G.x1 && y >= G.yt[x] && y <= G.yb[x];
  const hMask = (G, x, y) => x >= G.x0 && x < G.x1 && y >= G.yt[x] && y <= G.yb[x] + G.t;
  // (lo de cada baldosa que se lee del CSS: --hx-c, el color de su canto de luz; --hx-a, cuánta luz; --hx-t, el grueso
  // del canto; --hx-plus: 1, con el + encima)
  function hexOpts(el) {
    const cs = getComputedStyle(el), n = (p, d) => { const v = parseFloat(cs.getPropertyValue(p)); return isNaN(v) ? d : v; };
    return { col: rgbOf(cs.getPropertyValue('--hx-c')), a: n('--hx-a', 1), tk: n('--hx-t', 0.03), plus: n('--hx-plus', 0) > 0 };
  }
  // la baldosa, sin el cristal (que pinta heroGlass debajo, con su forma: hexMaskOf): el contorno oscuro, el canto de luz
  // de la cara de arriba (más claro donde le da la luz, arriba a la izquierda, como los marcos), un canto suave por dentro,
  // una línea de cristal por dentro (otro hexágono, más pequeño), un reflejo, un tramado de luz junto al borde, los dos
  // lados del canto que se ven (el de la izquierda, con algo de luz; el de la derecha, a la sombra) y su sombra en el suelo.
  // De imagen de fondo del recuadro (no se mueve: no es otra capa de la tarjeta gráfica); se rehace al cambiar de tamaño
  function hexBuild(el) {
    const W = el.clientWidth, H = el.clientHeight; if (W < 24 || H < 18) return;
    const cw = Math.ceil(W / U - 0.01), ch = Math.ceil(H / U - 0.01), o = hexOpts(el);
    const key = cw + 'x' + ch + o.col.join() + o.a + o.tk + o.plus;
    if (el._pgKey === key) return; el._pgKey = key;
    const G = hexGeom(cw, ch, o.tk), { k, t, cx, cy } = G, A = o.a, C = o.col;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
    const inF = (x, y) => hFace(G, x, y), inM = (x, y) => hMask(G, x, y);
    const k2 = hexK2(k), lim2 = (x) => 2 * k2 - Math.abs(x + 0.5 - cx) / 3;
    const inI = (x, y) => Math.abs(x + 0.5 - cx) <= 3 * k2 && Math.abs(y + 0.5 - cy) <= lim2(x) + 1e-6;
    const light = mix(C, 0.55), soft = mix(C, 0.25), dark = C.map((v) => Math.round(v * 0.42)), deep = C.map((v) => Math.round(v * 0.24));
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (inF(x, y)) {
        const edge = !inF(x - 1, y) || !inF(x + 1, y) || !inF(x, y - 1) || !inF(x, y + 1);
        // (de qué lado es: los de pie, los de arriba o los de abajo, y cuánta luz le da)
        const nx = x === G.x0 ? -1 : x === G.x1 - 1 ? 1 : 0;
        const dl = nx ? nx * LX : ((x + 0.5 < cx ? -1 : 1) * LX + (y + 0.5 < cy ? -3 : 3) * LY) / 3.1623;
        if (edge) { cell(d, cw, x, y, light, A * (0.2 + 0.62 * Math.pow(Math.max(0, dl), 1.3) + 0.12 * Math.pow(Math.max(0, -dl), 2))); continue; }
        const nearE = !inF(x - 2, y) || !inF(x + 2, y) || !inF(x, y - 2) || !inF(x, y + 2) || !inF(x - 1, y - 1) || !inF(x + 1, y - 1) || !inF(x - 1, y + 1) || !inF(x + 1, y + 1);
        if (nearE) { cell(d, cw, x, y, soft, A * (0.1 + 0.18 * Math.max(0, dl))); continue; }
        // (la línea de dentro)
        if (inI(x, y) && (!inI(x - 1, y) || !inI(x + 1, y) || !inI(x, y - 1) || !inI(x, y + 1))) { cell(d, cw, x, y, soft, A * (0.13 + 0.12 * Math.max(0, dl))); continue; }
        // (la luz de junto al borde, tramada: de nada en el 70 % a algo en el borde)
        const u = (x + 0.5 - cx) / (3 * k), v = (y + 0.5 - cy) / (2 * k), e = Math.max(Math.abs(u), Math.abs(v) + Math.abs(u) / 2);
        if (e > 0.7 && bay(x, y) < (e - 0.7) / 0.3 * 0.5) cell(d, cw, x, y, C, A * 0.12);
        // (el reflejo: un trazo de luz junto al lado de arriba a la izquierda)
        else if (u > -0.78 && u < -0.36 && y === Math.round(G.yt[x]) + 3) cell(d, cw, x, y, WH, A * 0.32);
      } else if (inM(x, y)) {
        // el canto: a la izquierda, con algo de luz; a la derecha, a la sombra; su fila de arriba, más clara, y abajo,
        // más oscuro, tramado
        const j = y - G.yb[x], f = j / t, left = x + 0.5 < cx;
        if (j === 1) cell(d, cw, x, y, left ? light : soft, A * (left ? 0.5 : 0.3));
        else cell(d, cw, x, y, left ? (bay(x, y) < f * 0.6 ? deep : dark) : deep, Math.min(1, A * 0.35 + 0.5));
      } else {
        // el contorno oscuro (de una celda, alrededor de todo) y, debajo, su sombra en el suelo, tramada
        if (inM(x - 1, y) || inM(x + 1, y) || inM(x, y - 1) || inM(x, y + 1)) cell(d, cw, x, y, [6, 4, 20], 0.5 * Math.min(1, A + 0.2));
        else if ((inM(x, y - 2) || inM(x - 1, y - 2) || inM(x + 1, y - 2)) && bay(x, y) < 0.5) cell(d, cw, x, y, [6, 4, 20], 0.28);
      }
    }
    g.putImageData(img, 0, 0);
    // el +: n celdas de lado y brazos de un tercio (impares los dos, para que quede centrado), de pie en medio de la cara,
    // una pieza de cristal con el marco de píxeles de todo lo demás (frame: contorno oscuro, canto de luz, canto suave por
    // dentro, algo de brillo tramado y su sombra dura)
    if (o.plus) {
      const n = Math.max(7, Math.min(19, Math.round(k * 1.25) | 1));
      let tt = Math.round(n / 3); if (!(tt & 1)) tt++;
      const m = new Uint8Array(n * n), a = (n - tt) / 2;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y * n + x] = (x >= a && x < a + tt) || (y >= a && y < a + tt) ? 1 : 0;
      const F = frame(m, n, n, { gloss: Math.max(1, Math.floor(n / 5)) });
      g.save(); g.translate(Math.round(cx - n / 2), Math.round(cy - n / 2 - k * 0.15)); g.scale(1 / U, 1 / U);
      g.fillStyle = 'rgba(255,244,232,.13)'; g.fill(new Path2D(F.fill));
      for (const [col, path] of F.paths) { g.fillStyle = col; g.fill(new Path2D(path)); }
      g.restore();
    }
    el.style.backgroundImage = `url(${c.toDataURL()})`;
    el.style.backgroundSize = `${cw * U}px ${ch * U}px`;
  }
  function hexFx(el) {
    if (!el || el._pgRO) return;
    if (typeof ResizeObserver === 'undefined') { requestAnimationFrame(() => hexBuild(el)); return; }
    // (la primera vez, enseguida; al cambiar de tamaño, cuando se queda quieto)
    let t = 0;
    el._pgRO = new ResizeObserver(() => { clearTimeout(t); if (!el._pgKey) hexBuild(el); else t = setTimeout(() => hexBuild(el), 150); });
    el._pgRO.observe(el);
  }

  // ---------- El haz de luz de las baldosas del grupo, al pasar el ratón (18-12-2026) ----------
  // (Sergio: «En las baldosas del grupo de amigos, ahora saldrá un pequeño haz de luz hacia arriba dibujado en la baldosa
  // cuando pasemos el ratón por encima. El color del haz de luz será verde como el botón en dificultad normal»). En el
  // recuadro .lb-haz de cada baldosa (css/pixelglass.css): de su mismo ancho, con su mismo abajo y más alto que ella, en
  // celdas de 3 px (U) alineadas con las de la baldosa (.hx, la de al lado: hexBuild; con la misma geometría, hexGeom).
  // Un prisma de luz que sube desde el hexágono de dentro de la cara (el de su línea de cristal, hexK2; a petición: «Las
  // baldosas de grupo tienen dos hexágonos… Quiero que el haz de luz se dibuje desde ese hexágono interior». Antes, de un
  // hexágono de algo más de la mitad y luego, también a petición, de la cara entera), con sus aristas más claras, un hilo
  // de luz en medio, tramado, y que se apaga al subir; en la cara, el hexágono iluminado, con su contorno de luz.
  // Encima, las motas que suben (::after: --haz-sp, una tira de motas que se repite y se desliza hacia arriba de celda en
  // celda, en css/pixelglass.css). Del color de la dificultad escogida (a petición: «El haz de luz de las baldosas de
  // grupo cambiará según la dificultad escogida. Normal - verde, difícil - naranja, pesadilla - rojo ennegrecido»; al
  // principio, siempre verde): los del botón Jugar de cada una, HAZ_PAL (c, el haz; l, sus aristas y el contorno; w, el
  // hilo de en medio y las motas). La dificultad, la de #lobby[data-dif] (js/ui.js, lobbyDif, que lo vuelve a pintar)
  const HAZ_PAL = {
    normal: { c: [52, 226, 112], l: [150, 255, 185], w: [222, 255, 230] },
    dificil: { c: [255, 146, 18], l: [255, 200, 110], w: [255, 240, 210] },
    pesadilla: { c: [138, 21, 32], l: [172, 28, 40], w: [214, 82, 80] },
  };
  function hazBuild(el) {
    const hx = el.parentNode && el.parentNode.querySelector('.hx');
    const W = el.clientWidth, Hb = el.clientHeight, Hh = hx ? hx.clientHeight : 0;
    if (W < 24 || Hh < 18 || Hb <= Hh) return;
    const cw = Math.ceil(W / U - 0.01), chx = Math.ceil(Hh / U - 0.01), E = Math.ceil((Hb - Hh) / U - 0.01);
    const lb = el.closest('[data-dif]'), dif = lb && HAZ_PAL[lb.dataset.dif] ? lb.dataset.dif : 'normal';
    const { c: HAZ_C, l: HAZ_L, w: HAZ_W } = HAZ_PAL[dif];
    const tk = hexOpts(hx).tk, key = cw + 'x' + chx + 'x' + E + tk + dif;
    if (el._pgKey === key) return; el._pgKey = key;
    const G = hexGeom(cw, chx, tk), ch = E + chx, cx = G.cx, cy = G.cy + E;
    const k2 = hexK2(G.k), lim = (x) => 2 * k2 - Math.abs(x + 0.5 - cx) / 3;
    const xa = cx - 3 * k2, xb = cx + 3 * k2 - 1;
    const yTop = (x) => Math.ceil(cy - lim(x) - 0.5 - 1e-6), yBot = (x) => Math.floor(cy + lim(x) - 0.5 + 1e-6);
    const inH = (x, y) => x >= xa && x <= xb && y >= yTop(x) && y <= yBot(x);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
    // (cuánto se ve, en 4 escalones tramados: luz de píxeles, no un degradado liso)
    const tr = (x, y, a) => { const l = Math.max(0, Math.min(1, a)) * 4, b = Math.floor(l); return (b + (bay(x, y) < l - b ? 1 : 0)) / 4; };
    const top = 1, alto = Math.max(1, cy - top);
    for (let x = xa; x <= xb; x++) {
      const u = (x + 0.5 - cx) / (3 * k2), au = Math.abs(u), arista = x === xa || x === xb;
      for (let y = top; y <= yBot(x); y++) {
        const h = Math.max(0, (cy - y) / alto), fv = Math.pow(1 - h, 1.5);
        if (inH(x, y) && (!inH(x - 1, y) || !inH(x + 1, y) || !inH(x, y - 1) || !inH(x, y + 1))) {
          // el contorno del hexágono en la cara: el de delante (abajo), más claro; el de detrás, más suave
          cell(d, cw, x, y, HAZ_L, y + 0.5 >= cy ? 0.95 : 0.6);
          continue;
        }
        if (arista) { cell(d, cw, x, y, HAZ_L, tr(x, y, 0.85 * fv)); continue; }
        // (de lado: más luz junto a las aristas, como un tubo de cristal, y un hilo claro en medio)
        const lado = 0.38 + 0.62 * Math.pow(au, 5), hilo = au < 0.18 ? 0.55 * (1 - au / 0.18) : 0;
        const cara = inH(x, y) ? 0.25 : 0;
        const a = tr(x, y, (lado + hilo) * fv * 0.9 + cara);
        if (a > 0) cell(d, cw, x, y, hilo > 0.25 && a >= 0.5 ? HAZ_W : au > 0.75 ? HAZ_L : HAZ_C, a);
      }
    }
    g.putImageData(img, 0, 0);
    const oy = (Hb - Hh) - E * U; // (la fila E del dibujo, justo en lo alto de la baldosa)
    el.style.backgroundImage = `url(${c.toDataURL()})`;
    el.style.backgroundSize = `${cw * U}px ${ch * U}px`;
    el.style.backgroundPosition = `0 ${oy}px`;
    el.style.setProperty('--haz-oy', Math.round((cy + 0.5) * U + oy) + 'px');
    // las motas: una tira del ancho del haz y de alto P (lo que sube hasta el centro de la cara), que se repite; unas
    // pocas, de una celda o en cruz, en filas y columnas sueltas (siempre las mismas: un generador con semilla)
    const P = Math.max(8, cy - top), s = document.createElement('canvas'); s.width = cw; s.height = P;
    const gs = s.getContext('2d'), si = gs.createImageData(cw, P), sd = si.data;
    let seed = 7 + k2 * 131;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const n = Math.max(4, Math.round(k2 * 0.9));
    for (let i = 0; i < n; i++) {
      const x = Math.round(xa + 2 + rnd() * (xb - xa - 4)), y = Math.floor((i + rnd() * 0.8) * P / n), cruz = rnd() < 0.35;
      cell(sd, cw, x, y, HAZ_W, 1);
      if (cruz) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cell(sd, cw, x + dx, (y + dy + P) % P, HAZ_L, 0.7);
    }
    gs.putImageData(si, 0, 0);
    el.style.setProperty('--haz-sp', `url(${s.toDataURL()})`);
    el.style.setProperty('--haz-sw', cw * U + 'px');
    el.style.setProperty('--haz-ph', P * U + 'px');
    el.style.setProperty('--haz-n', String(P));
    el.style.setProperty('--haz-t', (P * 0.045).toFixed(2) + 's');
    el.style.setProperty('--haz-sy', (top * U + oy) + 'px');
  }
  function hazFx(el) {
    if (!el || el._pgRO) return;
    if (typeof ResizeObserver === 'undefined') { requestAnimationFrame(() => hazBuild(el)); return; }
    let t = 0;
    el._pgRO = new ResizeObserver(() => { clearTimeout(t); if (!el._pgKey) hazBuild(el); else t = setTimeout(() => hazBuild(el), 150); });
    el._pgRO.observe(el);
  }

  // ---------- Los pedestales de los favoritos, en la tarjeta del perfil (19-12-2026) ----------
  // (Sergio: «Sus 3 personajes favoritos (rediseña la forma en la que aparecen, ya que no me gusta que parezcan con una
  // burbuja pixel glass detrás. Quizá puedes inventar una nueva forma de representar los 3 favoritos. Como en un pilar,
  // pedestal, o lo que se te ocurra)». Elección de Claude: cada favorito, de pie sobre un pedestal redondo de piedra
  // oscura (el de en medio, más alto), sin nada detrás: arriba, una losa de cristal del color de su rareza en la que
  // apoya los pies, con su canto de oro; la columna, con su anillo de luz de la rareza y una gema delante; abajo, un
  // zócalo con su canto de oro y su sombra en el suelo; y, detrás del personaje, un haz de luz de su rareza que sube de
  // la losa, con motas. En píxeles de 3 px (U), con la luz de arriba a la izquierda, como todo el Pixel Glass.)
  // el: el hueco del favorito (.pf-ped, js/ui.js): su pedestal es .pf-ped-pil (lo que mida en el CSS) y su haz,
  // .pf-ped-haz (de su mismo ancho, desde arriba del hueco hasta la losa). --rc, el color de su rareza; .vacio, sin
  // favorito: el pedestal apagado, sin haz.
  const PED_P = { deep: [16, 13, 28], dark: [29, 25, 45], mid: [45, 39, 66], light: [68, 60, 92], hi: [102, 92, 130] };
  const PED_O = { hi: [255, 238, 150], mid: [232, 192, 104], dark: [140, 98, 34] };
  function pedBuild(el) {
    const pil = el.querySelector(':scope > .pf-ped-pil'), haz = el.querySelector(':scope > .pf-ped-haz');
    if (!pil) return;
    const W = pil.clientWidth, H = pil.clientHeight; if (W < 18 || H < 12) return;
    const cw = Math.floor(W / U), ch = Math.floor(H / U), cs = getComputedStyle(el);
    const vacio = el.classList.contains('vacio'), C = vacio ? [120, 112, 140] : rgbOf(cs.getPropertyValue('--rc'));
    const HW = haz ? haz.clientWidth : 0, HH = haz ? haz.clientHeight : 0;
    const key = [cw, ch, C.join(), vacio, HW, HH].join('|');
    if (el._pgKey === key) return; el._pgKey = key;
    const cx = cw / 2;
    // las medidas, en celdas: la losa de arriba (rt, su radio; et, su alto de óvalo; tc, su canto), la columna (rc0) y
    // el zócalo (rb, eb, tb), de arriba abajo, con una celda de contorno alrededor y dos de sombra debajo
    // (los pequeños, en el móvil: los cantos, de una celda, y la sombra, más corta, para que quepa la columna)
    const peq = rt => rt < 9 || ch < 16;
    const rt = Math.max(5, Math.floor(cw / 2) - 1), et = Math.max(2, Math.round(rt * 0.26)), tc = peq(rt) ? 1 : Math.max(2, Math.round(rt * 0.14));
    const rb = rt, eb = et, tb = peq(rt) ? 1 : Math.max(2, Math.round(rt * 0.16)), rc0 = Math.max(3, Math.round(rt * 0.7)), ec = (eb * rc0) / rb;
    const yT = 1 + et, yB = ch - (peq(rt) ? 2 : 3) - tb - eb; // (los centros de los óvalos de la losa y del zócalo)
    if (yB < yT + tc + 1) return;
    const ell = (x, y, X, Y, A, B) => { const u = (x + 0.5 - X) / A, v = (y + 0.5 - Y) / B; return u * u + v * v; };
    const inTop = (x, y) => ell(x, y, cx, yT, rt, et) <= 1;
    const inCap = (x, y) => { const u = Math.abs(x + 0.5 - cx) / rt; if (u > 1) return false; const f = et * Math.sqrt(1 - u * u); return y + 0.5 >= yT - f && y + 0.5 <= yT + tc + f; };
    const inCol = (x, y) => { const u = Math.abs(x + 0.5 - cx) / rc0; if (u > 1) return false; return y + 0.5 >= yT && y + 0.5 <= yB + ec * Math.sqrt(1 - u * u); };
    const inBtop = (x, y) => ell(x, y, cx, yB, rb, eb) <= 1;
    const inBase = (x, y) => { const u = Math.abs(x + 0.5 - cx) / rb; if (u > 1) return false; const f = eb * Math.sqrt(1 - u * u); return y + 0.5 >= yB - f && y + 0.5 <= yB + tb + f; };
    const inAll = (x, y) => inCap(x, y) || inCol(x, y) || inBase(x, y);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
    const light = mix(C, 0.55), soft = mix(C, 0.22), deepC = C.map((v) => Math.round(v * 0.45));
    // (un cilindro con la luz de la izquierda: u, de -1 a 1 a lo ancho; 5 tonos de piedra, tramados)
    const PT = [PED_P.deep, PED_P.dark, PED_P.mid, PED_P.light, PED_P.hi];
    const stone = (x, y, u, up) => { const l = Math.max(0, Math.min(1, 0.52 - 0.42 * u + 0.28 * Math.exp(-((u + 0.45) ** 2) / 0.06) + (up || 0))) * 4; const b = Math.floor(l); return PT[Math.min(4, b + (bay(x, y) < l - b ? 1 : 0))]; };
    // la gema, delante, en medio de la columna (un rombo de gr celdas de radio)
    const gr = Math.max(1, Math.round(rc0 * 0.22)), gy = Math.round((yT + tc + et + yB) / 2) + 1, gx = Math.floor(cx);
    // el anillo de luz, alrededor de la columna, justo debajo de la losa (siguiendo el óvalo: por delante, más abajo)
    const ry0 = yT + tc + Math.max(2, Math.round(tc * 0.9));
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (inTop(x, y)) {
        // la losa: cristal del color de su rareza, más claro en medio; su borde, de luz (más claro arriba a la izquierda)
        const e = Math.sqrt(ell(x, y, cx, yT, rt, et));
        const edge = !inTop(x - 1, y) || !inTop(x + 1, y) || !inTop(x, y - 1) || !inTop(x, y + 1);
        const nx = (x + 0.5 - cx) / rt, ny = (y + 0.5 - yT) / et, dl = (nx * LX + ny * LY) / (Math.hypot(nx, ny) || 1);
        cell(d, cw, x, y, PED_P.dark, 1);
        if (edge) { cell(d, cw, x, y, ny < 0 ? light : PED_O.mid, ny < 0 ? 0.55 + 0.4 * Math.max(0, dl) : 0.95); continue; }
        const a = vacio ? 0.25 : 0.5 + 0.4 * (1 - e);
        const k = Math.min(4, Math.floor(a * 4 + bay(x, y))) / 4;
        cell(d, cw, x, y, e < 0.45 ? light : C, k);
        if (e > 0.62 && e < 0.8 && ny < 0) cell(d, cw, x, y, WH, vacio ? 0.08 : 0.18);
        if (Math.abs(ny + 0.42) < 0.18 && nx > -0.62 && nx < -0.22) cell(d, cw, x, y, WH, 0.45);
      } else if (inCap(x, y)) {
        // el canto de la losa: piedra, con su fila de abajo de oro
        const u = (x + 0.5 - cx) / rt, low = !inCap(x, y + 1);
        if (low) cell(d, cw, x, y, u < 0.2 ? (u < -0.5 ? PED_O.hi : PED_O.mid) : PED_O.dark, 1);
        else cell(d, cw, x, y, stone(x, y, u, 0.08), 1);
      } else if (inCol(x, y)) {
        const u = (x + 0.5 - cx) / rc0, fr = Math.sqrt(Math.max(0, 1 - u * u));
        cell(d, cw, x, y, stone(x, y, u), 1);
        // (las estrías: dos rayas oscuras a cada lado del frente)
        if (Math.abs(Math.abs(u) - 0.55) < 0.5 / rc0 && y > ry0 + 1) cell(d, cw, x, y, PED_P.deep, 0.45);
        // (el anillo de luz: una fila que sigue el óvalo, más viva por delante)
        if (!vacio && Math.round(ry0 + ec * fr) === y) cell(d, cw, x, y, Math.abs(u) < 0.6 ? light : C, 0.5 + 0.45 * fr);
        // (la gema: un rombo del color de su rareza, con su brillo y su contorno)
        const gd = Math.abs(x - gx) + Math.abs(y - gy);
        if (gd <= gr + 1) {
          if (gd === gr + 1) cell(d, cw, x, y, PED_P.deep, 0.9);
          else cell(d, cw, x, y, vacio ? PED_P.light : (x < gx || y < gy) ? (gd === 0 ? WH : light) : deepC.map((v, i) => Math.round((v + C[i]) / 2)), 1);
        }
      } else if (inBase(x, y)) {
        // el zócalo: la cara de arriba, piedra clara con su canto de oro; el canto, piedra, con la fila de abajo oscura
        const u = (x + 0.5 - cx) / rb;
        if (inBtop(x, y)) {
          const edge = !inBtop(x - 1, y) || !inBtop(x + 1, y) || !inBtop(x, y - 1) || !inBtop(x, y + 1);
          cell(d, cw, x, y, edge && y + 0.5 >= yB ? (u < -0.3 ? PED_O.hi : u < 0.4 ? PED_O.mid : PED_O.dark) : stone(x, y, u, 0.18), 1);
          if (!vacio && !edge && ell(x, y, cx, yB, rc0 + 1.5, ec + 0.6) <= 1 && bay(x, y) < 0.35) cell(d, cw, x, y, C, 0.35);
        } else cell(d, cw, x, y, !inBase(x, y + 1) ? PED_P.deep : stone(x, y, u, -0.08), 1);
      } else if (inAll(x - 1, y) || inAll(x + 1, y) || inAll(x, y - 1) || inAll(x, y + 1)) {
        cell(d, cw, x, y, [6, 4, 20], 0.72); // (el contorno)
      } else if (y > yB && ell(x, y, cx, yB + tb + eb * 0.6, rb + 2.5, eb * 0.75 + 1) <= 1 && bay(x, y) < 0.55) {
        cell(d, cw, x, y, [6, 4, 20], 0.4); // (la sombra en el suelo)
      }
    }
    g.putImageData(img, 0, 0);
    pil.style.backgroundImage = `url(${c.toDataURL()})`;
    pil.style.backgroundSize = `${cw * U}px ${ch * U}px`;
    // dónde queda el centro de la losa (para los pies del personaje y el haz): desde abajo del pedestal
    el.style.setProperty('--ped-pie', ((ch - yT - 0.5) * U + (H - ch * U)).toFixed(1) + 'px');
    el.style.setProperty('--ped-rt', (rt * U) + 'px');
    if (!haz || vacio || HW < 18 || HH < 12) { if (haz) haz.style.backgroundImage = ''; return; }
    // el haz: de lo alto del hueco hasta la losa, del ancho de la losa (algo menos), más claro en sus bordes y con un hilo
    // de luz en medio, tramado a 4 escalones y apagándose al subir
    const hw = Math.floor(HW / U), hh = Math.floor(HH / U), hc = hw / 2, hr = rt * 0.86;
    const hcv = document.createElement('canvas'); hcv.width = hw; hcv.height = hh;
    const hg = hcv.getContext('2d'), hi = hg.createImageData(hw, hh), hd = hi.data;
    const tr = (x, y, a) => { const l = Math.max(0, Math.min(1, a)) * 4, b = Math.floor(l); return (b + (bay(x, y) < l - b ? 1 : 0)) / 4; };
    for (let y = 0; y < hh; y++) {
      const f = Math.pow(y / hh, 1.6);
      for (let x = 0; x < hw; x++) {
        const u = (x + 0.5 - hc) / hr, au = Math.abs(u); if (au > 1) continue;
        const lado = 0.22 + 0.5 * Math.pow(au, 6), hilo = au < 0.16 ? 0.45 * (1 - au / 0.16) : 0;
        const a = tr(x, y, (lado + hilo) * f * 0.8); if (a <= 0) continue;
        cell(hd, hw, x, y, hilo > 0.2 && a >= 0.5 ? WH : au > 0.8 ? light : C, a);
      }
    }
    hg.putImageData(hi, 0, 0);
    haz.style.backgroundImage = `url(${hcv.toDataURL()})`;
    haz.style.backgroundSize = `${hw * U}px ${hh * U}px`;
    // las motas que suben: una tira que se repite (como las del haz de las baldosas del grupo, hazBuild)
    const P = Math.max(8, hh), s2 = document.createElement('canvas'); s2.width = hw; s2.height = P;
    const gs = s2.getContext('2d'), si = gs.createImageData(hw, P), sd = si.data;
    let seed = 11 + rt * 97 + hh;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const n = Math.max(3, Math.round(rt * 0.6));
    for (let i = 0; i < n; i++) {
      const x = Math.round(hc - hr * 0.8 + rnd() * hr * 1.6), y = Math.floor((i + rnd() * 0.8) * P / n), cruz = rnd() < 0.3;
      cell(sd, hw, x, y, mix(C, 0.75), 1);
      if (cruz) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cell(sd, hw, x + dx, (y + dy + P) % P, light, 0.7);
    }
    gs.putImageData(si, 0, 0);
    haz.style.setProperty('--haz-sp', `url(${s2.toDataURL()})`);
    haz.style.setProperty('--haz-sw', hw * U + 'px');
    haz.style.setProperty('--haz-ph', P * U + 'px');
    haz.style.setProperty('--haz-n', String(P));
    haz.style.setProperty('--haz-t', (P * 0.06).toFixed(2) + 's');
  }
  function pedFx(el) {
    if (!el) return;
    if (el._pgRO) { pedBuild(el); return; }
    if (typeof ResizeObserver === 'undefined') { requestAnimationFrame(() => pedBuild(el)); return; }
    let t = 0;
    el._pgRO = new ResizeObserver(() => { clearTimeout(t); if (!el._pgKey) pedBuild(el); else t = setTimeout(() => pedBuild(el), 150); });
    el._pgRO.observe(el);
  }

  // ---------- Cristal de píxeles: la tarjeta del protagonista y las baldosas del suelo ----------
  // (18-12-2026, Sergio, con una captura: «Si te fijas ahora el fondo de la tarjeta es un difuminado liso. Quiero que el
  // difuminado entero de la tarjeta sea con estilo pixel glass, y que sea un poco más transparente»; y luego: «Aplícalo
  // también en el heroe favorito del perfil. Y en el perfil incluso más transparente»). Hasta entonces era el cristal de
  // css/glass.css: lo de detrás desenfocado por el navegador (backdrop-filter), liso, con un tinte en degradado y luces
  // lisas encima. Ahora lo pinta esto (en píxeles de 3 px, U, con tramado, como el fondo Aurora que hubo), en un
  // lienzo de una celda por píxel (.hc-glass, justo debajo del recuadro, con su forma: su marco de píxeles y todo lo de
  // dentro van encima, como antes). Los cristales (PANES): el marco de la tarjeta del protagonista, la placa con su
  // nombre y las baldosas del suelo (hasta el 19-12-2026, también la vitrina del favorito en la tarjeta del Perfil,
  // .pf-fav-box: Sergio no quería una burbuja de cristal detrás de sus favoritos; ahora van en pedestales, pedBuild). En
  // cada uno:
  //  1. lo que hay detrás, copiado a un tercio: en el menú, el lienzo del fondo (el mapa; hasta el 18-12-2026, con el
  //     fondo Aurora, la aurora y sus chispas; detrás de la placa, también el cristal del marco); en el Perfil, la imagen de su fondo
  //     (object-fit: cover) y la sombra que lleva encima;
  //  2. desenfocado: encogido a la mitad lv veces y vuelto a estirar con suavizado (el navegador lo hace en la tarjeta
  //     gráfica y vale igual en todos, también en Safari, que no tiene filter en el lienzo); y con más color, como el
  //     saturate(1.5) del cristal;
  //  3. el tinte de antes, encima, pero más transparente (k: el marco, al 70 %; la placa, al 85 %, que lleva letra; la
  //     vitrina, más aún: al 35 %, con sus luces al 70 %);
  //  4. tramado (Bayer, 8 x 8) a escalones de GQ: así se ven los píxeles de 3 px y no un degradado liso.
  // En el menú se pinta a 30 fotogramas por segundo mientras el fondo se mueve; con el fondo quieto (y en el Perfil,
  // cuyo fondo es una imagen), solo si el recuadro se mueve o cambia. Si no puede leer lo de detrás (una imagen de otro
  // sitio), lo deja y vuelve el de antes (sin la clase pgg-on).
  // Los tintes, los de antes (css/glass.css), por capas, de abajo arriba: el degradado de arriba a abajo ([color,
  // transparencia] de arriba y de abajo); luces redondas (rad: color, transparencia en el centro, radios y centro en
  // fracciones del recuadro, dónde se acaba y su k; 'rc', el color de su rareza); por dentro del borde (el inset de
  // antes) o el dorado del Marco de maestría; el reflejo de arriba (blanco, del 10 % a nada en el 45 % de arriba); y,
  const PANES = {
    frame: { k: 0.7, top: [48, 45, 49, 0.5], bot: [22, 22, 26, 0.66], rad: [['rc', 0.2, 0.9, 0.6, 0.5, 0.72, 0.72]], edge: 0.3, gold: 0.6, hi: 0.1, lv: 4, base: '#090c0e', rc: ['--fx', '--rc'] },
    plate: { k: 0.85, top: [60, 56, 60, 0.72], bot: [36, 34, 38, 0.78], lv: 4, base: '#090c0e' },
    // (las baldosas del suelo, 18-12-2026, con la forma de la baldosa (hex: hexMaskOf; lo de fuera, transparente): la del
    // protagonista (plat), con el tinte de su marco de antes y una luz del color de su rareza en medio; la de un amigo
    // (tile), igual; vacía, «apagada» (off): un cristal más oscuro y casi sin color (sat, en vez del SAT de los demás))
    plat: { k: 0.7, top: [48, 45, 49, 0.5], bot: [22, 22, 26, 0.66], rad: [['rc', 0.24, 0.5, 0.5, 0.5, 0.42, 0.9]], hi: 0.07, lv: 4, base: '#090c0e', rc: ['--fx', '--rc'], hex: true },
    tile: { k: 0.7, top: [48, 45, 49, 0.5], bot: [22, 22, 26, 0.66], rad: [['rc', 0.24, 0.5, 0.5, 0.5, 0.42, 0.9]], hi: 0.07, lv: 3, base: '#090c0e', rc: ['--fx', '--rc'], hex: true },
    off: { k: 1, top: [30, 29, 36, 0.56], bot: [14, 14, 18, 0.7], hi: 0.05, lv: 3, base: '#090c0e', sat: 0.3, hex: true },
  };
  const SAT0 = 1.5, GQ = 12, GLUT = (() => {
    const L = new Uint8ClampedArray(64 * 256);
    for (let c = 0; c < 64; c++) { const o = ((B8[c >> 3][c & 7] + 0.5) / 64 - 0.5) * GQ; for (let v = 0; v < 256; v++) L[(c << 8) | v] = Math.round((v + o) / GQ) * GQ; }
    return L;
  })();
  let glOff = false;
  // (los lienzos de en medio, en la tarjeta gráfica; el que se ve, en memoria (willReadFrequently): se lee cada vez que
  // se pinta y así solo baja a memoria su última copia, la más pequeña)
  const mkc = (w, h, rd) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', rd ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = true; return { c, g }; };
  // lo que queda de una campana de Gauss más allá de z desviaciones (para las sombras desenfocadas)
  const tail = (z) => { const t = 1 / (1 + 0.2316419 * z), p = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return 0.3989423 * Math.exp(-z * z / 2) * p; };
  // el tinte de cada celda, ya junto: color = detrás · mul + add (cada capa, encima de la de antes, como source-over)
  function glassTint(P, cw, ch, col, gold) {
    const T = PANES[P.kind], n = cw * ch, mul = new Float32Array(n), add = new Float32Array(n * 3), K = T.k;
    // (lo de por dentro del borde, como el inset de antes: «inset 0 0 60px -20px», una sombra desenfocada (σ 30 px) que
    // empieza 20 px por fuera del borde; o el dorado, «50px -24px»)
    const ein = gold ? 24 : 20, esd = gold ? 25 : 30, ex = 3 * esd;
    const rads = (T.rad || []).map(([c, a, rx, ry, cx, cy, end, k]) => [c === 'rc' ? col : c, a * (k || K), rx, ry, cx, cy, end]);
    for (let y = 0; y < ch; y++) {
      const v = (y + 0.5) / ch;
      for (let x = 0; x < cw; x++) {
        const i = y * cw + x, u = (x + 0.5) / cw; let m = 1, r = 0, g = 0, b = 0;
        const over = (c, a) => { if (a <= 0) return; m *= 1 - a; r = r * (1 - a) + c[0] * a; g = g * (1 - a) + c[1] * a; b = b * (1 - a) + c[2] * a; };
        over([T.top[0] + (T.bot[0] - T.top[0]) * v, T.top[1] + (T.bot[1] - T.top[1]) * v, T.top[2] + (T.bot[2] - T.top[2]) * v], (T.top[3] + (T.bot[3] - T.top[3]) * v) * K);
        for (const [c, a, rx, ry, cx, cy, end] of rads) { const t = Math.hypot((u - cx) / rx, (v - cy) / ry); if (t < end) over(c, a * (1 - t / end)); }
        if (T.edge) { const d = Math.min(x + 0.5, cw - x - 0.5, y + 0.5, ch - y - 0.5) * U; if (d < ex) over(gold ? [255, 197, 49] : col, (gold ? T.gold : T.edge) * tail((d + ein) / esd) * K); }
        if (T.hi && v < 0.45) over([255, 255, 255], T.hi * (1 - v / 0.45));
        mul[i] = m; add[i * 3] = r; add[i * 3 + 1] = g; add[i * 3 + 2] = b;
      }
    }
    P.mul = mul; P.add = add;
  }
  // pinta en g (cw x ch celdas, que en la pantalla empiezan en r) lo que hay detrás: s, un lienzo, una imagen (con su
  // object-fit: cover, si lo lleva) o { el, grad: [[dónde, color]…] } (un degradado de arriba a abajo en la caja de el)
  function behind(g, s, r, cw, ch) {
    if (s && s.grad) {
      if (!s.el || !s.el.offsetWidth) return;
      const sr = s.el.getBoundingClientRect(), gr = g.createLinearGradient(0, (sr.top - r.top) / U, 0, (sr.bottom - r.top) / U);
      for (const [o, c] of s.grad) gr.addColorStop(o, c);
      g.fillStyle = gr; g.fillRect(0, 0, cw, ch); return;
    }
    if (!s || !s.offsetWidth) return;
    const img = s.tagName === 'IMG', nw = img ? s.naturalWidth : s.width, nh = img ? s.naturalHeight : s.height;
    if (!nw || !nh || (img && !s.complete)) return;
    const sr = s.getBoundingClientRect();
    // (dónde queda el dibujo: en un lienzo, su caja; en una imagen con object-fit: cover, a escala para cubrirla, en medio)
    let ox = sr.left, oy = sr.top, dw = sr.width, dh = sr.height;
    if (img && getComputedStyle(s).objectFit === 'cover') { const k = Math.max(sr.width / nw, sr.height / nh); dw = nw * k; dh = nh * k; ox = sr.left + (sr.width - dw) / 2; oy = sr.top + (sr.height - dh) / 2; }
    const kx = nw / dw, ky = nh / dh;
    // (el trozo, recortado a la caja y al dibujo: Safari no pinta nada si se sale)
    const x0 = Math.max(r.left, sr.left, ox), y0 = Math.max(r.top, sr.top, oy);
    const x1 = Math.min(r.left + cw * U, sr.right, ox + dw), y1 = Math.min(r.top + ch * U, sr.bottom, oy + dh);
    if (x1 - x0 < 1 || y1 - y0 < 1) return;
    g.drawImage(s, (x0 - ox) * kx, (y0 - oy) * ky, (x1 - x0) * kx, (y1 - y0) * ky, (x0 - r.left) / U, (y0 - r.top) / U, (x1 - x0) / U, (y1 - y0) / U);
  }
  // un cristal: el recuadro el, dentro de host (que lo contiene y es su posición), con lo que tiene detrás (srcs, de
  // atrás adelante); still: lo de detrás no se mueve
  function pane(P, el, host, srcs, dt, still) {
    if (!el || !el.offsetWidth) return false;
    const T = PANES[P.kind];
    let wrap = P.wrap;
    if (!wrap || wrap.parentNode !== host || wrap.nextElementSibling !== el) {
      if (!wrap) { wrap = P.wrap = document.createElement('div'); wrap.className = 'hc-glass hcg-' + P.kind; wrap.setAttribute('aria-hidden', 'true'); }
      host.insertBefore(wrap, el); P.okey = P.key = '';
    }
    // (su sitio y su tamaño, los suyos, con decimales: offsetLeft y los demás van redondeados)
    const r = el.getBoundingClientRect(), hr = host.getBoundingClientRect(), fx = r.left - hr.left, fy = r.top - hr.top, fw = r.width, fh = r.height;
    const cw = Math.ceil(fw / U - 0.01), ch = Math.ceil(fh / U - 0.01);
    const cs = getComputedStyle(el), col = rgbOf((T.rc || []).map((k) => cs.getPropertyValue(k).trim()).find((v) => v) || ''), gold = el.classList.contains('mae-marco');
    const okey = [fx, fy, fw, fh].map((v) => v.toFixed(2)).join() + col.join() + gold;
    if (okey !== P.okey) {
      P.okey = okey;
      Object.assign(wrap.style, { left: fx + 'px', top: fy + 'px', width: fw + 'px', height: fh + 'px' });
      if (!P.m || P.m.c.width !== cw || P.m.c.height !== ch) {
        P.m = mkc(cw, ch); P.s = [2, 4, 8, 16].slice(0, T.lv).map((k) => mkc(Math.ceil(cw / k), Math.ceil(ch / k)));
        P.cv = mkc(cw, ch, true); P.cv.c.style.width = cw * U + 'px'; P.cv.c.style.height = ch * U + 'px';
      }
      glassTint(P, cw, ch, col, gold);
      // (una baldosa: solo su forma, la de hexBuild con el mismo recuadro; lo demás, transparente)
      P.mask = T.hex ? hexMaskOf(el, cw, ch) : null;
    }
    if (P.cv.c.parentNode !== wrap) wrap.replaceChildren(P.cv.c);
    // (si una imagen de detrás aún carga, se vuelve a pintar cuando acabe)
    const key = okey + Math.round(r.left * 4) + ',' + Math.round(r.top * 4) + srcs.map((s) => (s && s.tagName === 'IMG' ? s.currentSrc + s.complete : '')).join();
    // (a 30 por segundo con lo de detrás en marcha; quieto, solo si algo cambia)
    P.acc = (P.acc || 0) + dt;
    if (key === P.key && (still || P.acc < 1 / 31)) return true;
    P.acc = 0; P.key = key;
    const g = P.m.g, S = P.s;
    // 1. lo de detrás, a una celda por píxel
    g.globalAlpha = 1; g.fillStyle = T.base; g.fillRect(0, 0, cw, ch);
    for (const s of srcs) behind(g, s, r, cw, ch);
    // 2. desenfocado: a la mitad lv veces y otra vez grande, con suavizado
    let p = P.m;
    for (const q2 of S) { q2.g.clearRect(0, 0, q2.c.width, q2.c.height); q2.g.drawImage(p.c, 0, 0, p.c.width, p.c.height, 0, 0, q2.c.width, q2.c.height); p = q2; }
    for (let k = S.length - 2; k >= 0; k--) { S[k].g.drawImage(p.c, 0, 0, p.c.width, p.c.height, 0, 0, S[k].c.width, S[k].c.height); p = S[k]; }
    const v = P.cv.g; v.drawImage(p.c, 0, 0, p.c.width, p.c.height, 0, 0, cw, ch);
    // 3 y 4. más color, el tinte y el tramado
    const img = v.getImageData(0, 0, cw, ch), d = img.data, mul = P.mul, add = P.add, SAT = T.sat != null ? T.sat : SAT0, MK = P.mask;
    for (let y = 0, i = 0; y < ch; y++) {
      const row = (y & 7) << 3;
      for (let x = 0; x < cw; x++, i++) {
        const o = i * 4, l = d[o] * 0.299 + d[o + 1] * 0.587 + d[o + 2] * 0.114, mm = mul[i], c = (row | (x & 7)) << 8;
        d[o] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o] - l) * SAT) * mm + add[i * 3]))];
        d[o + 1] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o + 1] - l) * SAT) * mm + add[i * 3 + 1]))];
        d[o + 2] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o + 2] - l) * SAT) * mm + add[i * 3 + 2]))];
        d[o + 3] = MK ? MK[i] : 255;
      }
    }
    v.putImageData(img, 0, 0);
    return true;
  }
  // la forma de una baldosa en su recuadro (cw x ch celdas): 255 en la cara de arriba y en el canto
  function hexMaskOf(el, cw, ch) {
    const G = hexGeom(cw, ch, hexOpts(el).tk), m = new Uint8Array(cw * ch);
    for (let x = G.x0; x < G.x1; x++) for (let y = Math.max(0, G.yt[x]); y <= Math.min(ch - 1, G.yb[x] + G.t); y++) m[y * cw + x] = 255;
    return m;
  }
  const GF = { kind: 'plat' }, GP = { kind: 'plate' };
  function glassFail(els) {
    glOff = true; for (const e of els) if (e) e.classList.remove('pgg-on'); for (const P of [GF, GP]) if (P.wrap) P.wrap.remove();
    for (const t of document.querySelectorAll('#lobby .lb-slot')) { t.classList.remove('pgg-on'); if (t._pgP && t._pgP.wrap) t._pgP.wrap.remove(); }
  }
  // cada fotograma del menú (js/ui.js, uiFrame): srcs, los lienzos del fondo del menú, de atrás adelante
  function heroGlass(srcs, dt, still) {
    if (glOff) return;
    // (la tarjeta del protagonista, desde el 18-12-2026, sin recuadro: el cristal es el de su baldosa, .hx, en el marco)
    const hx = document.querySelector('#hero-card > .frame > .hx'), hc = hx && hx.closest('#hero-card');
    try {
      if (hx && hx.offsetWidth && hc.offsetParent && pane(GF, hx, hx.parentElement, srcs, dt, still)) {
        // (la placa: detrás, también el cristal del marco, que ya está pintado)
        pane(GP, hc.querySelector(':scope > .plate'), hc, srcs.concat(GF.cv.c), dt, still);
        hc.classList.add('pgg-on');
      }
      // (las baldosas del grupo, a la derecha, 18-12-2026: cada una, su cristal, debajo de su .hx; no con el panel de una
      // pantalla abierto, que las apaga, ni sin sitio para ellas, lb-none)
      const lb = document.getElementById('lobby');
      if (lb && lb.offsetParent && !lb.classList.contains('lb-none')) {
        for (const sl of lb.querySelectorAll('.lb-slot')) {
          const h = sl.querySelector('.hx'), kind = sl.classList.contains('on') ? 'tile' : 'off';
          if (!h) continue;
          if (!sl._pgP || sl._pgP.kind !== kind) sl._pgP = { kind };
          if (pane(sl._pgP, h, h.parentElement, srcs, dt, still)) sl.classList.add('pgg-on');
        }
      }
    } catch (e) {
      // (no se puede leer: el cristal de antes)
      glassFail([hc]);
    }
  }

  SS.PG = { U, frame, paint, circle, bay, glyph, glyphPath, hasGlyph, heroFx, heroGlass, hexFx, hazFx, hazDraw: hazBuild, pedFx };
})();
