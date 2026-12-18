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
    if (fx._pgKey === key + col.join()) return; fx._pgKey = key + col.join();
    const mk = (n) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch * n; const g = c.getContext('2d'); return { c, g, img: g.createImageData(cw, ch * n) }; };
    // el aura: radio y caída como el degradado de antes (.36 en el centro, .13 al 42 %, nada al 68 %), a 5 tonos tramados
    const au = mk(AURA.length), acx = cw * 0.5, acy = ch * 0.58;
    AURA.forEach((sc, f) => {
      const R = ((0.96 * W) / 2 / U) * sc, lim = R * 0.68;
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
    const fcx = cw * 0.5, fcy = ch * 0.88, A0 = (0.37 * W) / U, B0 = (0.065 * H) / U;
    const ell = (x, y, s) => Math.hypot((x + 0.5 - fcx) / (A0 * s), (y + 0.5 - fcy) / (B0 * s));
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
      for (let y = 0; y < mh; y++) { const v = (y + by + 0.5 - fcy) * ib, v2 = v * v; for (let x = 0; x < mw; x++) { const u = (x + bx + 0.5 - fcx) * ia; m[y * mw + x] = u * u + v2 <= 1 ? 1 : 0; } }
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

  // ---------- Las baldosas vacías del grupo: el sitio del amigo y el + (18-12-2026) ----------
  // (las del grupo, a la derecha de la tarjeta del protagonista: js/ui.js, renderLobby). En una baldosa sin nadie
  // (.lb-fx de .lb-tile.off), en un lienzo de una celda por píxel del estilo (U), estirado sin suavizar (de imagen de
  // fondo):
  //  - abajo, el sitio donde se pondría el amigo: el óvalo del charco de la tarjeta del protagonista, pero vacío y sin
  //    color: su canto de cristal (con la luz de arriba a la izquierda), un tramado muy suave dentro y un reflejo;
  //  - encima, el +: una pieza de cristal con el marco de píxeles de todo lo demás (frame: contorno oscuro, canto de
  //    luz, canto suave por dentro, algo de brillo tramado y su sombra dura), de una quinta parte de la baldosa.
  // Apagado lo deja el CSS (la baldosa entera, con menos luz). Se rehace al cambiar de tamaño, como heroFx
  function lobbyBuild(fx) {
    const W = fx.clientWidth, H = fx.clientHeight; if (W < 24 || H < 24) return;
    const cw = Math.ceil(W / U), ch = Math.ceil(H / U), key = cw + 'x' + ch;
    if (fx._pgKey === key) return; fx._pgKey = key;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), d = img.data;
    // el sitio: 70 % de ancho y 13 % de alto (como el charco), al 83 % de alto; en las baldosas pequeñas, como poco
    // de 5 celdas de alto, para que se vea redondo
    const fcx = cw / 2, fcy = ch * 0.83, A = cw * 0.35, B = Math.max(2.6, ch * 0.065);
    const inE = (x, y) => ((x + 0.5 - fcx) / A) ** 2 + ((y + 0.5 - fcy) / B) ** 2 <= 1;
    const rimE = (x, y) => inE(x, y) && (!inE(x - 1, y) || !inE(x + 1, y) || !inE(x, y - 1) || !inE(x, y + 1));
    const hy = Math.round(fcy - B * 0.4);
    for (let y = Math.max(0, Math.floor(fcy - B - 1)); y < Math.min(ch, Math.ceil(fcy + B + 1)); y++) {
      for (let x = Math.max(0, Math.floor(fcx - A - 1)); x < Math.min(cw, Math.ceil(fcx + A + 1)); x++) {
        if (!inE(x, y)) continue;
        const u = (x + 0.5 - fcx) / A, v = (y + 0.5 - fcy) / B, l = Math.hypot(u / A, v / B) || 1, dl = (u / A / l) * LX + (v / B / l) * LY;
        if (rimE(x, y)) cell(d, cw, x, y, WH, 0.12 + 0.4 * Math.pow(Math.max(0, dl), 1.5) + 0.14 * Math.pow(Math.max(0, -dl), 2));
        else if (rimE(x - 1, y) || rimE(x + 1, y) || rimE(x, y - 1) || rimE(x, y + 1)) cell(d, cw, x, y, WH, 0.04 + 0.08 * Math.max(0, -dl));
        else if (y === hy && x >= fcx - A * 0.5 && x < fcx - A * 0.2) cell(d, cw, x, y, WH, 0.26);
        else if (bay(x, y) < 0.22 * (1 - Math.hypot(u, v) * 0.7)) cell(d, cw, x, y, WH, 0.07);
      }
    }
    g.putImageData(img, 0, 0);
    // el +: n celdas de lado y brazos de un tercio (impares los dos, para que quede centrado), un poco por encima del
    // centro, sobre el sitio
    const n = Math.max(7, Math.min(19, Math.round(Math.min(cw, ch) * 0.2) | 1));
    let t = Math.round(n / 3); if (!(t & 1)) t++;
    const m = new Uint8Array(n * n), a = (n - t) / 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y * n + x] = (x >= a && x < a + t) || (y >= a && y < a + t) ? 1 : 0;
    const F = frame(m, n, n, { gloss: Math.max(1, Math.floor(n / 5)) });
    g.save(); g.translate(Math.round(cw / 2 - n / 2), Math.round(ch * 0.45 - n / 2)); g.scale(1 / U, 1 / U);
    g.fillStyle = 'rgba(255,244,232,.13)'; g.fill(new Path2D(F.fill));
    for (const [col, path] of F.paths) { g.fillStyle = col; g.fill(new Path2D(path)); }
    g.restore();
    // (de fondo, como imagen, no como lienzo: no se mueve, y así no es otra capa de la tarjeta gráfica)
    fx.style.backgroundImage = `url(${c.toDataURL()})`;
    fx.style.backgroundSize = `${cw * U}px ${ch * U}px`;
  }
  function lobbyFx(fx) {
    if (!fx || fx._pgRO) return;
    if (typeof ResizeObserver === 'undefined') { requestAnimationFrame(() => lobbyBuild(fx)); return; }
    let t = 0;
    fx._pgRO = new ResizeObserver(() => { clearTimeout(t); if (!fx._pgKey) lobbyBuild(fx); else t = setTimeout(() => lobbyBuild(fx), 150); });
    fx._pgRO.observe(fx);
  }

  // ---------- Cristal de píxeles: la tarjeta del protagonista y el favorito del Perfil ----------
  // (18-12-2026, Sergio, con una captura: «Si te fijas ahora el fondo de la tarjeta es un difuminado liso. Quiero que el
  // difuminado entero de la tarjeta sea con estilo pixel glass, y que sea un poco más transparente»; y luego: «Aplícalo
  // también en el heroe favorito del perfil. Y en el perfil incluso más transparente»). Hasta entonces era el cristal de
  // css/glass.css: lo de detrás desenfocado por el navegador (backdrop-filter), liso, con un tinte en degradado y luces
  // lisas encima. Ahora lo pinta esto, como el fondo aurora de js/fondo.js (en píxeles de 3 px, U, con tramado), en un
  // lienzo de una celda por píxel (.hc-glass, justo debajo del recuadro, con su forma: su marco de píxeles y todo lo de
  // dentro van encima, como antes). Tres cristales (PANES): el marco de la tarjeta del protagonista, la placa con su
  // nombre y la vitrina del favorito en la tarjeta del Perfil (.pf-fav-box). En cada uno:
  //  1. lo que hay detrás, copiado a un tercio: en el menú, los lienzos del fondo (la aurora y sus chispas o, con el
  //     fondo Mundo, el mapa; detrás de la placa, también el cristal del marco); en el Perfil, la imagen de su fondo
  //     (object-fit: cover) y la sombra que lleva encima;
  //  2. desenfocado: encogido a la mitad lv veces y vuelto a estirar con suavizado (el navegador lo hace en la tarjeta
  //     gráfica y vale igual en todos, también en Safari, que no tiene filter en el lienzo); y con más color, como el
  //     saturate(1.5) del cristal;
  //  3. el tinte de antes, encima, pero más transparente (k: el marco, al 70 %; la placa, al 85 %, que lleva letra; la
  //     vitrina, más aún: al 35 %, con sus luces al 70 %);
  //  4. tramado (Bayer, 8 x 8) a escalones de GQ, como la aurora: así se ven los píxeles de 3 px y no un degradado liso.
  // En el menú se pinta a 30 fotogramas por segundo mientras el fondo se mueve; con el fondo quieto (y en el Perfil,
  // cuyo fondo es una imagen), solo si el recuadro se mueve o cambia. Si no puede leer lo de detrás (una imagen de otro
  // sitio), lo deja y vuelve el de antes (sin la clase pgg-on).
  // Los tintes, los de antes (css/glass.css), por capas, de abajo arriba: el degradado de arriba a abajo ([color,
  // transparencia] de arriba y de abajo); luces redondas (rad: color, transparencia en el centro, radios y centro en
  // fracciones del recuadro, dónde se acaba y su k; 'rc', el color de su rareza); por dentro del borde (el inset de
  // antes) o el dorado del Marco de maestría; el reflejo de arriba (blanco, del 10 % a nada en el 45 % de arriba); y,
  // en la vitrina, el pedestal a los pies del favorito (el ::before de .pf-fav-art, que se esconde).
  const PANES = {
    frame: { k: 0.7, top: [48, 45, 49, 0.5], bot: [22, 22, 26, 0.66], rad: [['rc', 0.2, 0.9, 0.6, 0.5, 0.72, 0.72]], edge: 0.3, gold: 0.6, hi: 0.1, lv: 4, base: '#090c0e', rc: ['--fx', '--rc'] },
    plate: { k: 0.85, top: [60, 56, 60, 0.72], bot: [36, 34, 38, 0.78], lv: 4, base: '#090c0e' },
    fav: { k: 0.35, top: [52, 47, 68, 0.88], bot: [34, 31, 48, 0.92], rad: [['rc', 0.38, 0.6, 0.5, 0.5, 0.55, 0.74, 0.7], [[255, 248, 236], 0.16, 0.5, 0.42, 0.5, 0.52, 0.7, 0.7]], ped: true, lv: 3, base: '#070816', rc: ['--rc'] },
    // (las baldosas del grupo, 18-12-2026: con un amigo, como el marco del protagonista; vacía, «apagada»: un cristal más
    // oscuro y casi sin color (sat, en vez del SAT de los demás), con un reflejo arriba muy flojo)
    tile: { k: 0.7, top: [48, 45, 49, 0.5], bot: [22, 22, 26, 0.66], rad: [['rc', 0.2, 0.9, 0.6, 0.5, 0.72, 0.72]], edge: 0.3, hi: 0.1, lv: 3, base: '#090c0e', rc: ['--fx', '--rc'] },
    off: { k: 1, top: [30, 29, 36, 0.62], bot: [14, 14, 18, 0.74], hi: 0.05, lv: 3, base: '#090c0e', sat: 0.3 },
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
  // el tinte de cada celda, ya junto: color = detrás · mul + add (cada capa, encima de la de antes, como source-over).
  // ped: el pedestal, en celdas (centro, radios)
  function glassTint(P, cw, ch, col, gold, ped) {
    const T = PANES[P.kind], n = cw * ch, mul = new Float32Array(n), add = new Float32Array(n * 3), K = T.k;
    // (lo de por dentro del borde, como el inset de antes: «inset 0 0 60px -20px», una sombra desenfocada (σ 30 px) que
    // empieza 20 px por fuera del borde; o el dorado, «50px -24px»)
    const ein = gold ? 24 : 20, esd = gold ? 25 : 30, ex = 3 * esd;
    const rads = (T.rad || []).map(([c, a, rx, ry, cx, cy, end, k]) => [c === 'rc' ? col : c, a * (k || K), rx, ry, cx, cy, end]);
    const pedIn = ped && mix(col, 0);
    for (let y = 0; y < ch; y++) {
      const v = (y + 0.5) / ch;
      for (let x = 0; x < cw; x++) {
        const i = y * cw + x, u = (x + 0.5) / cw; let m = 1, r = 0, g = 0, b = 0;
        const over = (c, a) => { if (a <= 0) return; m *= 1 - a; r = r * (1 - a) + c[0] * a; g = g * (1 - a) + c[1] * a; b = b * (1 - a) + c[2] * a; };
        over([T.top[0] + (T.bot[0] - T.top[0]) * v, T.top[1] + (T.bot[1] - T.top[1]) * v, T.top[2] + (T.bot[2] - T.top[2]) * v], (T.top[3] + (T.bot[3] - T.top[3]) * v) * K);
        for (const [c, a, rx, ry, cx, cy, end] of rads) { const t = Math.hypot((u - cx) / rx, (v - cy) / ry); if (t < end) over(c, a * (1 - t / end)); }
        if (T.edge) { const d = Math.min(x + 0.5, cw - x - 0.5, y + 0.5, ch - y - 0.5) * U; if (d < ex) over(gold ? [255, 197, 49] : col, (gold ? T.gold : T.edge) * tail((d + ein) / esd) * K); }
        if (T.hi && v < 0.45) over([255, 255, 255], T.hi * (1 - v / 0.45));
        // (el pedestal: «radial-gradient(closest-side, oscuro .75 al 30 %, su rareza al 45 % en el 62 %, nada)»)
        if (ped) {
          const t = Math.hypot((x + 0.5 - ped[0]) / ped[2], (y + 0.5 - ped[1]) / ped[3]);
          if (t < 1) {
            if (t <= 0.3) over([6, 4, 20], 0.75);
            else if (t < 0.62) { const f = (t - 0.3) / 0.32; over([6 + (pedIn[0] - 6) * f, 4 + (pedIn[1] - 4) * f, 20 + (pedIn[2] - 20) * f], 0.75 + (0.45 - 0.75) * f); }
            else over(pedIn, 0.45 * (1 - (t - 0.62) / 0.38));
          }
        }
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
    // (la vitrina: dónde va el pedestal, en celdas; el ::before de .pf-fav-art: 60 % de ancho, 9 % de alto, abajo al 1 %)
    let ped = null;
    if (T.ped) { const a = el.querySelector('.pf-fav-art'); if (a && a.offsetWidth) { const ar = a.getBoundingClientRect(); ped = [(ar.left + ar.width / 2 - r.left) / U, (ar.bottom - ar.height * 0.055 - r.top) / U, (ar.width * 0.3) / U, (ar.height * 0.045) / U]; } }
    const okey = [fx, fy, fw, fh].concat(ped || []).map((v) => v.toFixed(2)).join() + col.join() + gold;
    if (okey !== P.okey) {
      P.okey = okey;
      Object.assign(wrap.style, { left: fx + 'px', top: fy + 'px', width: fw + 'px', height: fh + 'px' });
      if (!P.m || P.m.c.width !== cw || P.m.c.height !== ch) {
        P.m = mkc(cw, ch); P.s = [2, 4, 8, 16].slice(0, T.lv).map((k) => mkc(Math.ceil(cw / k), Math.ceil(ch / k)));
        P.cv = mkc(cw, ch, true); P.cv.c.style.width = cw * U + 'px'; P.cv.c.style.height = ch * U + 'px';
      }
      glassTint(P, cw, ch, col, gold, ped);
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
    const img = v.getImageData(0, 0, cw, ch), d = img.data, mul = P.mul, add = P.add, SAT = T.sat != null ? T.sat : SAT0;
    for (let y = 0, i = 0; y < ch; y++) {
      const row = (y & 7) << 3;
      for (let x = 0; x < cw; x++, i++) {
        const o = i * 4, l = d[o] * 0.299 + d[o + 1] * 0.587 + d[o + 2] * 0.114, mm = mul[i], c = (row | (x & 7)) << 8;
        d[o] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o] - l) * SAT) * mm + add[i * 3]))];
        d[o + 1] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o + 1] - l) * SAT) * mm + add[i * 3 + 1]))];
        d[o + 2] = GLUT[c | Math.max(0, Math.min(255, (l + (d[o + 2] - l) * SAT) * mm + add[i * 3 + 2]))];
        d[o + 3] = 255;
      }
    }
    v.putImageData(img, 0, 0);
    return true;
  }
  const GF = { kind: 'frame' }, GP = { kind: 'plate' }, GV = { kind: 'fav' };
  // (la sombra de arriba y abajo que lleva el fondo del Perfil encima: .pf-bgw::after, css/glass.css)
  const PF_SOMBRA = [[0, 'rgba(6,4,20,.42)'], [0.34, 'rgba(6,4,20,.08)'], [0.62, 'rgba(6,4,20,0)'], [1, 'rgba(6,4,20,.5)']];
  function glassFail(els) {
    glOff = true; for (const e of els) if (e) e.classList.remove('pgg-on'); for (const P of [GF, GP, GV]) if (P.wrap) P.wrap.remove();
    for (const t of document.querySelectorAll('#lobby .lb-tile')) { t.classList.remove('pgg-on'); if (t._pgP && t._pgP.wrap) t._pgP.wrap.remove(); }
  }
  // cada fotograma del menú (js/ui.js, uiFrame): srcs, los lienzos del fondo del menú, de atrás adelante
  function heroGlass(srcs, dt, still) {
    if (glOff) return;
    const fr = document.querySelector('#hero-card > .frame'), hc = fr && fr.parentElement;
    const fv = document.querySelector('#pf-card .pf-fav-box'), pc = fv && fv.closest('#pf-card');
    try {
      if (fr && fr.offsetWidth && hc.offsetParent && pane(GF, fr, hc, srcs, dt, still)) {
        // (la placa: detrás, también el cristal del marco, que ya está pintado)
        pane(GP, hc.querySelector(':scope > .plate'), hc, srcs.concat(GF.cv.c), dt, still);
        hc.classList.add('pgg-on');
      }
      // (las baldosas del grupo, a la derecha de la tarjeta, 18-12-2026: cada una, su cristal; no con el panel de una
      // pantalla abierto, que las apaga, ni sin sitio para ellas, lb-none)
      const lb = document.getElementById('lobby');
      if (lb && lb.offsetParent && !lb.classList.contains('lb-none') && !lb.closest('.with-screen')) {
        for (const t of lb.querySelectorAll('.lb-tile')) {
          const kind = t.classList.contains('on') ? 'tile' : 'off';
          if (!t._pgP || t._pgP.kind !== kind) t._pgP = { kind };
          if (pane(t._pgP, t, t.parentElement, srcs, dt, still)) t.classList.add('pgg-on');
        }
      }
      // (la vitrina del favorito, en el Perfil: detrás, la imagen del fondo de la tarjeta y su sombra; no se mueve)
      if (fv && fv.offsetWidth && pane(GV, fv, fv.parentElement, [pc.querySelector('.pf-bg'), { el: pc.querySelector('.pf-bgw'), grad: PF_SOMBRA }], dt, true)) fv.classList.add('pgg-on');
    } catch (e) {
      // (no se puede leer: el cristal de antes)
      glassFail([hc, fv]);
    }
  }

  SS.PG = { U, frame, paint, circle, bay, glyph, glyphPath, hasGlyph, heroFx, heroGlass, lobbyFx };
})();
