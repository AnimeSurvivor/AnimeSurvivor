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

  SS.PG = { U, frame, paint, circle, bay, glyph, glyphPath, hasGlyph };
})();
