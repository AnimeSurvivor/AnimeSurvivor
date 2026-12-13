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

  SS.PG = { U, frame, paint, circle, bay, glyph, glyphPath, hasGlyph, heroFx };
})();
