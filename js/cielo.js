/* Anime Survivor — Santuario Celestial: el terreno de la batalla final (minuto 30). Una plataforma de mármol blanco y oro
   flotando entre nubes, con una rosa de los vientos en el centro, columnas con bloques caídos, una fuente, dos muros en
   ruinas y un cristal. Su diseño es el de una ilustración del usuario (ANIME SURVIVOR\Terrenos\Terreno Batalla Final\);
   desde la noche del 05-12-2026, a petición, está dibujado por código en pixel art como los demás terrenos (la
   ilustración, ampliada 3-4 veces en pantalla, se veía pixelada y borrosa; está en _retirado/santuario-ilustrado/):
   - El suelo, 1 px del juego por píxel, por sectores (paint, como js/terrain.js): el cielo con nubes (no se acaba
     nunca: la cámara va libre), la plataforma (FLOOR: una unión de rectángulos, con salientes y esquinas en escalera)
     de baldosas de mármol con vetas y juntas, su barandilla dorada (RW px alrededor, con las esquinas de fuera
     redondeadas), su cara de piedra por delante (SIDE px, en bloques) y su sombra en el cielo; encima, la rosa de los
     vientos, los rombos del suelo, las incrustaciones de las esquinas y los adornos de la barandilla (rombos y postes).
   - Los objetos (OBJS) son elementos, dibujados también por código a doble resolución (K: 0,5 px del juego por píxel,
     como los de los demás terrenos): se ordenan con los personajes por su pie y chocan con su caja; no se rompen.
   - Se anda por el suelo de la plataforma (FLOOR; quien se sale vuelve al punto más cercano de dentro: clamp).
   El centro de la rosa de los vientos (C) está en el origen del mundo: donde está el personaje al llegar. Todo, en px
   del juego respecto a él. */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX, SU = SS.Suelo;
  if (!SS.World || !SU || !SS.WorldConst) return;
  const { hash2, vnoise } = PX, { u32, blend, bay, mod } = SU;
  const ID = 'cielo', CP = SS.WorldConst.CP, K = 0.5;
  const C = {}; // los colores, en 32 bits (ver u32 en js/suelo.js)
  Object.entries({
    // cielo y nubes
    SKY: '#5da6fd', SKY2: '#69aeff', SKYD: '#3f7fd8', CW: '#ffffff', CL: '#eef3ff', CM: '#d3defb', CS: '#b0c4f2', CD: '#93abe6',
    // baldosas de mármol: base, otra algo más oscura, su bisel claro, su borde oscuro, las juntas y su punto, las vetas y
    // la sombra de la barandilla en el suelo
    F0: '#f2eef7', F1: '#ebe6f2', FH: '#fcfaff', F2: '#e2dcec', FG: '#d3cbe3', FDOT: '#b9b0d6', FV: '#e1daec', FS: '#d8d0e6',
    // incrustaciones (la rosa de los vientos, los rombos, las esquinas): lavanda clara y oscura
    I0: '#dcd8f8', I1: '#c6c0f0', I2: '#b2acea',
    // oro: contorno, oscuro, medio, claro y brillo
    GO: '#7a4a14', GD: '#c0852a', GM: '#e2ad45', GL: '#f6d675', GH: '#fff6cc', CREAM: '#fff1d2',
    // gemas
    GEM: '#c4f6ff', GEMD: '#6cc9ea',
    // piedra de la cara de la plataforma
    ST: '#e3ddf2', SM: '#bdb5d6', SM2: '#aea5cc', SD: '#968dbb', SDK: '#7d74a4', SOUT: '#5b5384',
    // mármol de los objetos, del brillo al contorno
    MH: '#ffffff', ML: '#f1eef8', MM: '#d9d3ea', MD: '#b5acd2', MDD: '#9188b8', OUT: '#544b7c',
    // enredaderas y musgo
    VD: '#215c2c', VM: '#3d9a46', VL: '#7ed36a',
    // agua y cristal
    W0: '#3aa6ea', W1: '#62c0f6', W2: '#9fe0ff', W3: '#1f78c8', WJ: '#d9f6ff',
    X0: '#2c6ed8', X1: '#4b92f0', X2: '#86c4ff', X3: '#c6e8ff', XD: '#1c4aa8',
  }).forEach(([k, v]) => { C[k] = u32(v); });
  const alpha = (c, a) => ((Math.round(a * 255) << 24) | (c & 0xffffff)) >>> 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---- La plataforma ----
  // Su suelo: rectángulos [x0, y0, x1, y1] (mir: él y su reflejo a la izquierda/derecha). El cuerpo con las esquinas en
  // escalera, los lados más anchos en el medio y los salientes de arriba (al fondo) y de abajo
  const mir = (r) => [r, [-r[2], r[1], -r[0], r[3]]];
  const FLOOR = [
    [-475, -458, 475, 540], [-535, -391, 535, 493], [-575, -283, 575, 379],
    ...mir([-343, -496, -263, -440]), [-119, -506, 119, -440],
    ...mir([-343, 480, -263, 570]), [-119, 480, 119, 589],
  ];
  const RW = 10, SIDE = 16, SHADOW = 10; // ancho de la barandilla; alto de la cara de piedra; su sombra en el cielo
  const PB = [-575 - RW - 30, -506 - RW - 30, 575 + RW + 30, 589 + RW + SIDE + SHADOW + 30]; // recuadro de todo (con los adornos)
  const inFloor = (x, y) => { for (const r of FLOOR) if (x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) return true; return false; };
  // distancia al suelo (0 dentro): a las esquinas de fuera, redondeada
  function dist(x, y) {
    let best = 1e9;
    for (const r of FLOOR) { const dx = Math.max(r[0] - x, 0, x - r[2]), dy = Math.max(r[1] - y, 0, y - r[3]), d = dx * dx + dy * dy; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  // esquinas de fuera del suelo (para los postes de la barandilla), con hacia dónde dan
  const CORNERS = [];
  for (const r of FLOOR) for (const [x, y] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]]) {
    const q = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => inFloor(x + sx * 2, y + sy * 2));
    if (q.filter(Boolean).length !== 1) continue; // (solo las que tienen el suelo en un único cuadrante: las convexas)
    const i = q.indexOf(true), sx = i & 1 ? -1 : 1, sy = i & 2 ? -1 : 1;
    if (!CORNERS.some((c) => c.x === x && c.y === y)) CORNERS.push({ x, y, sx, sy });
  }
  // rombos de la barandilla (en el medio de cada lado: x, y, medio ancho, medio alto) y del suelo (x, y, radio)
  const RDIAM = [[0, -511, 30, 38], [0, 594, 30, 38], [-580, 48, 26, 34], [580, 48, 26, 34]];
  const FDIAM = [[0, -372, 38], [0, 373, 38], [-397, -5, 38], [396, 88, 38]];
  // incrustaciones de las esquinas: cuartos de círculo (centro en la esquina del cuerpo, radio) hacia dentro
  const INLAY = [[-475, -458, 1, 1], [475, -458, -1, 1], [-475, 540, 1, -1], [475, 540, -1, -1]], INLAY_R = 100;

  // ---- El cielo: azul con nubes ----
  // Nubes: en cada casilla de cell px, una con probabilidad p: de 5 a 9 bolas (de 14 a 40 px de radio) en fila, con la
  // base plana. Cada píxel toma el tono de lo alto que está en su bola (arriba, blanco; abajo, azulado; la base, más).
  // Cerca de la plataforma (a menos de bank px de su recuadro), siempre, y más grandes (× 1,5): los bancos de nubes que
  // la rodean, como en la ilustración
  const CLOUD = { cell: [270, 190], p: 0.8, bank: 230 }, clouds = new Map();
  function cloud(i, j) {
    const key = i * 100003 + j;
    if (clouds.has(key)) return clouds.get(key);
    const h = (k) => hash2(i, j, 811 + k * 7);
    const [gw, gh] = CLOUD.cell, cx0 = i * gw + gw / 2, cy0 = j * gh + gh / 2;
    const near = Math.max(PB[0] + 30 - cx0, 0, cx0 - PB[2] + 30) ** 2 + Math.max(PB[1] + 30 - cy0, 0, cy0 - PB[3] + 30) ** 2 < CLOUD.bank ** 2;
    let c = null;
    if (near || h(0) < CLOUD.p) {
      const big = near ? 1.5 : 1, cx = cx0 + (h(1) - 0.5) * gw * 0.5, cy = cy0 + (h(2) - 0.5) * gh * 0.5;
      const n = 5 + Math.floor(h(3) * 5), span = (70 + h(4) * 90) * big, puffs = [];
      for (let k = 0; k < n; k++) {
        const f = n > 1 ? k / (n - 1) : 0.5, mid = 1 - Math.abs(f - 0.5) * 2, r = (14 + (10 + 18 * mid) * (0.6 + 0.4 * h(10 + k))) * big;
        puffs.push([cx - span / 2 + f * span + (h(20 + k) - 0.5) * 16, cy + (-mid * 16 + (h(30 + k) - 0.5) * 10) * big, r]);
      }
      c = { puffs, bottom: cy + (14 + h(5) * 8) * big };
    }
    clouds.set(key, c);
    return c;
  }

  // ---- Pintado de un sector (S x S px, 1 px del juego cada uno) ----
  // (Rapidez: el ruido del cielo y de las vetas se calcula en una rejilla gruesa, NG px, y se interpola en cada píxel; si
  // no, pintar un sector costaba 15-20 ms. Y si un píxel es suelo se mira en una máscara del sector, MASK)
  const S = CP, IMG = new ImageData(S, S), BUF = new Uint32Array(IMG.data.buffer), CLD = new Float32Array(S * S);
  // ruido de (lx, ly) del sector en una rejilla de g px (n + 1 puntos por lado, fn(lx, ly)) e interpolado
  function grid(x0, y0, g, fn, G) {
    const n = S / g + 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) G[j * n + i] = fn(x0 + i * g, y0 + j * g);
    return (x, y) => { const fx = x / g, fy = y / g, i = Math.min(n - 2, fx | 0), j = Math.min(n - 2, fy | 0), u = fx - i, v = fy - j, a = G[j * n + i], b = G[j * n + i + 1], c = G[(j + 1) * n + i], d = G[(j + 1) * n + i + 1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  }
  const GSKY = new Float32Array((S / 16 + 1) ** 2), GVEIN = new Float32Array((S / 4 + 1) ** 2), GVZ = new Float32Array((S / 16 + 1) ** 2);
  const MM = 4, MT = SIDE + SHADOW + 4, MW = S + 2 * MM, MH = S + MT + MM, MASK = new Uint8Array(MW * MH);
  // la máscara del suelo del sector con su margen (MM px a los lados y abajo; MT arriba, para la cara de piedra)
  function mask(x0, y0) {
    MASK.fill(0);
    for (const r of FLOOR) {
      const xa = Math.max(0, r[0] - (x0 - MM)), xb = Math.min(MW, r[2] - (x0 - MM)), ya = Math.max(0, r[1] - (y0 - MT)), yb = Math.min(MH, r[3] - (y0 - MT));
      for (let y = ya; y < yb; y++) MASK.fill(1, y * MW + xa, y * MW + Math.max(xa, xb));
    }
  }
  const inM = (x, y) => MASK[(y + MT) * MW + x + MM] === 1; // (x, y del sector; de -MM a S + MM y de -MT a S + MM)
  function sky(x0, y0) {
    CLD.fill(-9);
    const [gw, gh] = CLOUD.cell;
    // (las casillas cuyas nubes pueden llegar al sector: una nube se aleja hasta ~260 px de su casilla a los lados y ~130 arriba y abajo)
    for (let j = Math.floor((y0 - 130) / gh); j <= Math.floor((y0 + S + 130) / gh); j++) for (let i = Math.floor((x0 - 260) / gw); i <= Math.floor((x0 + S + 260) / gw); i++) {
      const c = cloud(i, j); if (!c) continue;
      for (const [px, py, r] of c.puffs) {
        const ya = Math.max(0, Math.floor(py - r - y0)), yb = Math.min(S, Math.ceil(Math.min(py + r, c.bottom) - y0));
        for (let y = ya; y < yb; y++) {
          const ly = y0 + y + 0.5, dy = ly - py, q = r * r - dy * dy; if (q <= 0) continue;
          const w = Math.sqrt(q), xs = Math.max(0, Math.ceil(px - w - x0 - 0.5)), xe = Math.min(S - 1, Math.floor(px + w - x0 - 0.5));
          // (lo alto en su bola, de 1 arriba a -1 abajo; junto a la base, como lo más bajo)
          const hh = c.bottom - ly < 3 ? -1.2 : (py - ly) / r;
          for (let x = xs, k = y * S + xs; x <= xe; x++, k++) if (hh > CLD[k]) CLD[k] = hh;
        }
      }
    }
    const sn = grid(x0, y0, 16, (lx, ly) => vnoise(lx / 260, ly / 260, 707), GSKY);
    for (let y = 0, k = 0; y < S; y++) {
      const ly = y0 + y;
      for (let x = 0; x < S; x++, k++) {
        const lx = x0 + x, hh = CLD[k];
        if (hh > -9) { const v = hh + (bay(lx, ly) - 0.5) * 0.14; BUF[k] = v > 0.45 ? C.CW : v > 0.05 ? C.CL : v > -0.35 ? C.CM : v > -0.8 ? C.CS : C.CD; continue; }
        // el azul, con manchas apenas más claras (tramadas en su borde)
        const n = sn(x, y);
        BUF[k] = n > 0.66 || (n > 0.62 && bay(lx, ly) < (n - 0.62) / 0.04) ? C.SKY2 : C.SKY;
      }
    }
  }
  // una baldosa de mármol (T px): juntas con su punto en los cruces, bisel claro arriba y a la izquierda y oscuro abajo y
  // a la derecha, algunas un poco más oscuras y vetas finas
  const T = 32;
  let vein = null, veinZ = null; // (el ruido de las vetas del sector que se pinta y el de dónde las hay: ver platform)
  function floorAt(lx, ly, x, y) {
    const tx = Math.floor(lx / T), ty = Math.floor(ly / T), u = lx - tx * T, v = ly - ty * T;
    if (u === 0 || v === 0) return u === 0 && v === 0 ? C.FDOT : C.FG;
    if (u === 1 || v === 1) return C.FH;
    if (u === T - 1 || v === T - 1) return C.F2;
    // las vetas: donde el ruido pasa por 0,5, siempre de 1 px (la distancia a ese punto en px: su diferencia entre su
    // pendiente), y solo en algunas zonas (veinZ)
    const n = vein(x, y);
    if (veinZ(x, y) > 0.52) { const g = Math.abs(vein(x + 1, y) - n) + Math.abs(vein(x, y + 1) - n); if (Math.abs(n - 0.5) < g * 0.55) return C.FV; }
    return hash2(tx, ty, 71) < 0.35 ? C.F1 : C.F0;
  }
  // La punta de una estrella a lo largo de un eje (along: hasta dónde llega; perp: de lado; lit: ¿la mitad iluminada?)
  function tipAt(along, perp, len, wid, lit) {
    if (along <= 0 || along >= len) return -1;
    const hw = wid * (1 - along / len), ap = Math.abs(perp); if (ap > hw) return -1;
    if (ap > hw - 1.1 || along > len - 1.5) return C.GO;
    return lit ? (ap < 1.2 ? C.GH : C.GL) : C.GM;
  }
  // Una estrella de 4 puntas (o de 8, con las diagonales más cortas) con centro en (0, 0): su color en (x, y) o -1.
  // L, W: largo y medio ancho en la base de las puntas de los ejes; L2, W2, las de las diagonales (0: sin ellas). Cada
  // punta, con su mitad iluminada (la luz viene de arriba a la izquierda) más clara y su contorno. (Sin trigonometría:
  // las diagonales, girando 45°)
  function star(x, y, L, W, L2, W2) {
    const ax = Math.abs(x), ay = Math.abs(y);
    const c = ax >= ay ? tipAt(ax, y, L, W, y < 0) : tipAt(ay, x, L, W, x < 0);
    if (c >= 0 || !L2) return c;
    const u = (x + y) * Math.SQRT1_2, v = (y - x) * Math.SQRT1_2;
    return Math.abs(u) >= Math.abs(v) ? tipAt(Math.abs(u), v, L2, W2, v < 0) : tipAt(Math.abs(v), u, L2, W2, u < 0);
  }
  // la rosa de los vientos (centro en (0, 0)): su color en (x, y) o -1
  const RING = (r, r0, r1) => { const t = (r - r0) / (r1 - r0); return t < 0.1 || t > 0.9 ? C.GO : t < 0.25 ? C.GD : t < 0.5 ? C.GL : t < 0.8 ? C.GM : C.GD; };
  function compass(x, y) {
    const ax = Math.abs(x), ay = Math.abs(y), r2 = x * x + y * y;
    if (r2 > 222 * 222) return -1;
    if (r2 < 20) return C.MH;
    if (r2 < 64) return C.GH;
    const s = star(x, y, 126, 21, 74, 12); if (s >= 0) return s;
    if (ax < 10 || ay < 10) {
      // una gema en la punta de cada eje y los ejes, finos, hasta ella
      const m = ax < 10 ? ax + Math.abs(ay - 212) : ay + Math.abs(ax - 212);
      if (m <= 9) return m > 7.8 ? C.GO : m > 6 ? C.GM : (ax < 10 ? x + (ay - 212) * Math.sign(y) : (ax - 212) * Math.sign(x) + y) < 0 ? C.GEM : C.GEMD;
      if ((ax <= 1.5 && ay <= 204) || (ay <= 1.5 && ax <= 204)) return Math.min(ax, ay) < 0.6 ? C.GL : C.GD;
    }
    const r = Math.sqrt(r2);
    if (r > 160) return -1;
    // lunas en las diagonales
    if (r > 100 && r < 140 && ax > 55 && ay > 55) {
      const cx = Math.sign(x) * 84.85, cy = Math.sign(y) * 84.85, d1 = Math.hypot(x - cx, y - cy), d2 = Math.hypot(x - cx * 0.93, y - cy * 0.93);
      if (d1 < 15 && d2 > 12.5) return d1 > 14 || d2 < 13.5 ? C.GO : x - cx + y - cy < 0 ? C.GL : C.GM;
    }
    // anillos (de fuera a dentro: contorno, oscuro, claro, medio, oscuro, contorno) y los discos de lavanda
    if (r >= 148) return RING(r, 148, 160);
    if (r >= 88 && r <= 95) return RING(r, 88, 95);
    if (r < 88) return r > 84 ? C.I2 : C.I1;
    return r > 145 ? C.I1 : C.I0;
  }
  // un rombo del suelo (centro en (0, 0), radio R): borde dorado, dentro lavanda con una estrella
  function floorDiamond(x, y, R) {
    const m = Math.abs(x) + Math.abs(y) * 1.08; if (m > R) return -1;
    if (m > R - 1.1 || (m > R - 6.2 && m < R - 5.2)) return C.GO;
    if (m > R - 5.2) return m > R - 2.4 ? (x + y < 0 ? C.GL : C.GD) : C.GM;
    const s = star(x, y, R * 0.62, R * 0.17, 0, 0); if (s >= 0) return s;
    return m > R - 8 ? C.I1 : C.I0;
  }
  // un rombo de la barandilla (centro en (0, 0), medio ancho a, medio alto b): dorado, con el centro crema y una estrella
  function railDiamond(x, y, a, b) {
    const m = Math.abs(x) / a + Math.abs(y) / b; if (m > 1) return -1;
    if (m > 0.95) return C.GO;
    if (m > 0.72) return m > 0.85 ? (x + y < 0 ? C.GL : C.GD) : C.GM;
    if (m > 0.68) return C.GO;
    const s = star(x, y, b * 0.6, a * 0.2, 0, 0); if (s >= 0) return s;
    return C.CREAM;
  }
  // un poste de la barandilla (cuadrado de 15 px con su gema)
  function post(x, y) {
    if (Math.abs(x) > 7.5 || Math.abs(y) > 7.5) return -1;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax > 6.5 || ay > 6.5) return C.GO;
    if (ax + ay < 3.2) return C.GH;
    if (ax > 4.5 || ay > 4.5) return x < 0 || y < 0 ? C.GL : C.GD;
    return C.GM;
  }
  // la barandilla, según la distancia al suelo (d, de 0 a RW): canto oscuro, brillo, cuerpo, sombra y contorno
  const railAt = (d, lx, ly) => (d < 1.2 ? C.GD : d < 3.3 ? (mod(lx * 3 + ly * 5, 53) < 2 ? C.GH : C.GL) : d < 6.6 ? C.GM : d < 8.9 ? C.GD : C.GO);
  // la cara de piedra de la plataforma, en su fila k (1, la de arriba, hasta SIDE): canto claro y dos hiladas de bloques
  function sideAt(k, lx) {
    if (k <= 2) return C.ST;
    if (k === 9 || k === SIDE) return k === SIDE ? C.SOUT : C.SDK;
    if (k >= SIDE - 2) return C.SD;
    const off = k > 9 ? 12 : 0;
    if (mod(lx + off, 24) === 0) return C.SDK;
    return k > 9 ? C.SM2 : C.SM;
  }
  const TOP = new Uint8Array(S); // (por columna: cuántas filas lleva desde el último píxel de suelo o barandilla)
  function platform(x0, y0) {
    if (x0 > PB[2] || x0 + S < PB[0] || y0 > PB[3] || y0 + S < PB[1]) return;
    mask(x0, y0);
    vein = grid(x0, y0, 4, (lx, ly) => vnoise(lx / 70 + vnoise(lx / 23, ly / 23, 5) * 1.4, ly / 70, 9), GVEIN);
    veinZ = grid(x0, y0, 16, (lx, ly) => vnoise(lx / 150, ly / 150, 13), GVZ);
    // las filas de encima del sector, para saber dónde empieza la cara de piedra
    TOP.fill(255);
    for (let y = -(SIDE + SHADOW); y < 0; y++) for (let x = 0; x < S; x++) { if (inM(x, y) || dist(x0 + x, y0 + y) <= RW) TOP[x] = 0; else if (TOP[x] < 255) TOP[x]++; }
    for (let y = 0, k = 0; y < S; y++) {
      const ly = y0 + y, rowIn = ly >= PB[1] && ly <= PB[3];
      for (let x = 0; x < S; x++, k++) {
        const lx = x0 + x;
        if (!rowIn || lx < PB[0] || lx > PB[2]) { if (TOP[x] < 255) TOP[x]++; continue; }
        if (inM(x, y)) {
          TOP[x] = 0;
          // la sombra de la barandilla en el suelo, junto a su borde de arriba y de la izquierda
          const f = floorAt(lx, ly, x, y);
          BUF[k] = (!inM(x, y - 3) || !inM(x - 3, y)) && f !== C.FG ? C.FS : f;
          continue;
        }
        const d = dist(lx, ly);
        if (d <= RW) { TOP[x] = 0; BUF[k] = railAt(d, lx, ly); continue; }
        if (TOP[x] < 255) TOP[x]++;
        const t = TOP[x];
        if (t <= SIDE) BUF[k] = sideAt(t, lx);
        else if (t <= SIDE + SHADOW) BUF[k] = blend(BUF[k], C.SKYD, 0.4 * (1 - (t - SIDE - 1) / SHADOW));
      }
    }
    // encima del suelo: las incrustaciones de las esquinas, los rombos y la rosa de los vientos
    const over = (bx0, by0, bx1, by1, fn, onlyFloor) => {
      const xa = Math.max(0, Math.floor(bx0 - x0)), xb = Math.min(S, Math.ceil(bx1 - x0)), ya = Math.max(0, Math.floor(by0 - y0)), yb = Math.min(S, Math.ceil(by1 - y0));
      for (let y = ya; y < yb; y++) for (let x = xa, k = y * S + xa; x < xb; x++, k++) {
        if (onlyFloor && !inM(x, y)) continue;
        const c = fn(x0 + x + 0.5, y0 + y + 0.5); if (c >= 0) BUF[k] = c;
      }
    };
    for (const [ix, iy, sx, sy] of INLAY) over(Math.min(ix, ix + sx * INLAY_R), Math.min(iy, iy + sy * INLAY_R), Math.max(ix, ix + sx * INLAY_R), Math.max(iy, iy + sy * INLAY_R), (lx, ly) => {
      const r = Math.hypot(lx - ix, ly - iy); if (r > INLAY_R) return -1;
      return r > INLAY_R - 1.1 || (r > INLAY_R - 6.2 && r < INLAY_R - 5.2) ? C.GO : r > INLAY_R - 5.2 ? (r > INLAY_R - 2.6 ? C.GL : C.GM) : r > INLAY_R - 16 && r < INLAY_R - 14 ? C.I1 : C.I0;
    }, true);
    for (const [dx, dy, R] of FDIAM) over(dx - R, dy - R, dx + R, dy + R, (lx, ly) => floorDiamond(lx - dx, ly - dy, R), true);
    over(-216, -216, 216, 216, (lx, ly) => compass(lx, ly), true);
    // y en la barandilla: sus rombos y sus postes
    for (const [dx, dy, a, b] of RDIAM) over(dx - a, dy - b, dx + a, dy + b, (lx, ly) => railDiamond(lx - dx, ly - dy, a, b));
    for (const c of CORNERS) { const px = c.x + c.sx * (RW / 2), py = c.y + c.sy * (RW / 2); over(px - 8, py - 8, px + 8, py + 8, (lx, ly) => post(lx - px, ly - py)); }
  }
  function paint(world, cx, cy) {
    const o = world.origin, x0 = cx * CP - o.x, y0 = cy * CP - o.y;
    sky(x0, y0); platform(x0, y0);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').putImageData(IMG, 0, 0);
    return cv;
  }

  // ---- Los objetos, dibujados a doble resolución (K) ----
  // Un dibujo de w x h píxeles con el pie en (ax, ay): body(d) pinta lo opaco; luego, su contorno (OUT) alrededor; y
  // post(d), lo que va sin contorno (el agua que cae, el brillo del cristal). d.set(x, y, color), d.fill(x0, y0, x1, y1,
  // color o fn(x, y)) y d.ell(cx, cy, rx, ry, color o fn(x, y, nx, ny)) pintan píxeles enteros
  function sprite(w, h, ax, ay, body, post) {
    const img = new ImageData(w, h), B = new Uint32Array(img.data.buffer);
    const put = (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h && c) B[y * w + x] = c; };
    const d = {
      w, h, B, set: (x, y, c) => put(Math.round(x), Math.round(y), c),
      get: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? B[y * w + x] : 0),
      fill: (x0, y0, x1, y1, col) => { for (let y = Math.max(0, Math.round(y0)); y < Math.min(h, Math.round(y1)); y++) for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, Math.round(x1)); x++) put(x, y, typeof col === 'function' ? col(x, y) : col); },
      ell: (cx, cy, rx, ry, col) => {
        for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(h - 1, Math.ceil(cy + ry)); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(w - 1, Math.ceil(cx + rx)); x++) {
          const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; if (nx * nx + ny * ny <= 1) put(x, y, typeof col === 'function' ? col(x, y, nx, ny) : col);
        }
      },
    };
    body(d);
    const O = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) O[k] = B[k] >>> 24 === 255 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x; if (O[k]) continue;
      if ((x > 0 && O[k - 1]) || (x < w - 1 && O[k + 1]) || (y > 0 && O[k - w]) || (y < h - 1 && O[k + w])) B[k] = C.OUT;
    }
    if (post) post(d);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(img, 0, 0);
    cv.k = K; cv.ax = ax; cv.ay = ay;
    return cv;
  }
  // sombreado de un cilindro de mármol según la parte de su ancho (u, de 0 a 1; la luz, de la izquierda)
  const MARBLE = [[0.07, 'MD'], [0.2, 'MM'], [0.34, 'ML'], [0.5, 'MH'], [0.66, 'ML'], [0.84, 'MM'], [1.01, 'MD']];
  const cyl = (u, step = 0) => { let i = MARBLE.findIndex((m) => u < m[0]); i = clamp(i + step, 0, MARBLE.length - 1); return C[MARBLE[i][1]]; };
  const GOLDV = (t) => (t < 0.25 ? C.GL : t < 0.75 ? C.GM : C.GD); // oro según la altura dentro de su anillo (t de 0 a 1)
  // una banda de oro (un anillo de una columna) de x0 a x1 y de y0 a y1
  const goldBand = (d, x0, x1, y0, y1) => d.fill(x0, y0, x1, y1, (x, y) => { const u = (x - x0) / (x1 - x0), c = GOLDV((y - y0) / (y1 - y0)); return u > 0.86 ? C.GD : u < 0.08 ? C.GD : u > 0.2 && u < 0.32 && y - y0 < 2 ? C.GH : c; });
  // Columna: capitel, anillo de oro, fuste estriado, anillo, toro y plinto (los dos con su cara de arriba más clara), y a
  // veces una enredadera que la rodea (por delante) con sus hojas. hs: alto del fuste
  function column(hs, vines, seed) {
    const W = 136, cx = 68, H = 132 + hs, ay = H - 3;
    return sprite(W, H, cx, ay, (d) => {
      let y = 2;
      // capitel: cara de arriba (ochavada), cara de delante con su banda de oro
      d.fill(cx - 62, y, cx + 62, y + 16, (x, yy) => { const e = Math.min(x - (cx - 62), cx + 62 - 1 - x); return e + (yy - y) < 6 ? 0 : yy === y || e + (yy - y) < 8 ? C.MH : C.ML; });
      y += 16;
      d.fill(cx - 62, y, cx + 62, y + 24, (x, yy) => { const u = (x - (cx - 62)) / 124, t = yy - y; return t >= 7 && t < 14 ? GOLDV((t - 7) / 7) : t === 23 ? C.MDD : u > 0.82 ? C.MD : C.MM; });
      y += 24;
      d.fill(cx - 50, y, cx + 50, y + 12, (x) => cyl((x - (cx - 50)) / 100)); y += 12; // cuello
      goldBand(d, cx - 46, cx + 46, y, y + 10); y += 10;
      // fuste, con sus estrías
      const f0 = cx - 38;
      d.fill(f0, y, cx + 38, y + hs, (x) => cyl((x - f0) / 76, mod(x - f0, 10) === 5 ? 1 : 0));
      y += hs;
      goldBand(d, cx - 46, cx + 46, y, y + 10); y += 10;
      d.fill(cx - 52, y, cx + 52, y + 12, (x, yy) => cyl((x - (cx - 52)) / 104, yy - y > 8 ? 1 : yy - y < 3 ? -1 : 0)); y += 12; // toro
      // plinto: cara de arriba (ochavada) y de delante
      d.fill(cx - 60, y, cx + 60, y + 16, (x, yy) => { const e = Math.min(x - (cx - 60), cx + 60 - 1 - x); return e + (yy - y) < 6 ? 0 : yy === y ? C.MH : C.ML; });
      y += 16;
      d.fill(cx - 60, y, cx + 60, ay, (x, yy) => { const u = (x - (cx - 60)) / 120, t = ay - 1 - yy; return t < 2 ? C.MDD : t === 9 || t === 10 ? C.GM : t === 11 ? C.GL : u > 0.8 ? C.MD : C.MM; });
      if (vines) {
        // la enredadera: sube rodeando el fuste (solo la parte de delante), con hojas a los lados
        const ph = seed * 2.1;
        for (let yy = 50; yy < ay - 20; yy++) {
          const a = yy * 0.05 + ph; if (Math.cos(a) < -0.15) continue;
          const vx = cx + Math.sin(a) * 36;
          for (let k = -2; k <= 2; k++) d.set(vx + k, yy, Math.abs(k) === 2 ? C.VD : C.VM);
          if (mod(yy, 15) === 0) { const s = mod(yy, 30) === 0 ? 1 : -1; d.ell(vx + s * 7, yy + 1, 5, 3.2, (x, y2, nx, ny) => (nx * s < -0.2 || ny < -0.3 ? C.VL : C.VM)); }
        }
        // musgo al pie
        for (const s of [-1, 1]) d.ell(cx + s * 54, ay - 4, 9, 5, (x, y2, nx, ny) => (ny < -0.2 ? C.VL : C.VM));
      }
    });
  }
  // Bloque de mármol (un bloque caído o una piedra de un muro): cara de arriba (bisel claro), cara de delante (la parte de
  // la derecha, en sombra) con alguna grieta y musgo al pie; wg x hg: ancho y alto de su cara de delante y dg: el fondo de
  // la de arriba (px del juego)
  function block(wg, hg, dg, seed, moss) {
    const w = wg * 2, fh = hg * 2, th = dg * 2, W = w + 8, H = th + fh + 6, x0 = 4, ay = H - 3;
    const h = (k) => hash2(seed, k, 911);
    return sprite(W, H, W / 2, ay, (d) => {
      const y0 = 3, cut = 3 + Math.floor(h(1) * 5); // (una esquina de arriba, mellada)
      d.fill(x0, y0, x0 + w, y0 + th, (x, y) => { const u = x - x0; if ((h(2) < 0.5 ? u : w - 1 - u) + (y - y0) < cut) return 0; return y === y0 ? C.MH : u > w * 0.8 ? C.MM : C.ML; });
      d.fill(x0, y0 + th, x0 + w, y0 + th + fh, (x, y) => { const u = (x - x0) / w, t = y0 + th + fh - 1 - y; return t < 2 ? C.MDD : u > 0.76 ? C.MD : C.MM; });
      // una grieta
      let gx = x0 + w * (0.25 + h(3) * 0.4);
      for (let y = y0 + th + 3; y < y0 + th + fh * 0.6; y++) { gx += (h(10 + y) - 0.5) * 1.6; d.set(gx, y, C.MDD); }
      if (moss) for (const s of [0, 1]) if (h(20 + s) < 0.75) d.ell(x0 + (s ? w - 6 : 6), ay - 2, 7 + h(22 + s) * 4, 4, (x, y, nx, ny) => (ny < -0.1 ? C.VL : C.VM));
    });
  }
  // Fuente: un escalón ovalado, el pilón (borde de mármol con piezas de oro y cara de delante con su banda de oro), el agua
  // con ondas, y en el centro el surtidor: un chorro que sube y cuatro arcos que caen (sin contorno, algo transparentes)
  function fountain() {
    const W = 380, H = 250, cx = 190, ay = 244;
    return sprite(W, H, cx, ay, (d) => {
      // el escalón: su cara de delante y su cara de arriba
      d.ell(cx, 172, 180, 64, C.MD); d.ell(cx, 164, 180, 64, (x, y, nx, ny) => (ny < -0.6 ? C.MH : C.ML));
      // el pilón: cara de delante (con banda de oro) y su borde
      d.ell(cx, 148, 158, 56, (x, y, nx, ny) => { const t = y - 148 - ny * 0; return ny > 0.55 ? C.MDD : nx > 0.55 ? C.MD : C.MM; });
      d.fill(0, 0, W, H, (x, y) => { const nx = (x + 0.5 - cx) / 158, a = (y + 0.5 - 130) / 56, b = (y + 0.5 - 148) / 56; return nx * nx + b * b <= 1 && nx * nx + a * a > 1 && Math.abs(nx * nx + b * b - 0.86) < 0.05 ? C.GM : 0; });
      d.ell(cx, 130, 158, 56, (x, y, nx, ny) => (ny < -0.75 ? C.MH : nx < -0.4 && ny < 0 ? C.MH : C.ML));
      // piezas de oro en el borde (8)
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, px = cx + Math.cos(a) * 145, py = 130 + Math.sin(a) * 50; d.fill(px - 9, py - 5, px + 9, py + 5, (x, y) => (y - (py - 5) < 2 ? C.GL : C.GM)); }
      // el agua: más oscura junto al borde de atrás, con ondas claras
      d.ell(cx, 132, 132, 42, (x, y, nx, ny) => {
        const r = Math.sqrt(nx * nx + ny * ny);
        if (ny < 0 && r > 0.88) return C.W3;
        for (const q of [0.34, 0.58, 0.8]) if (Math.abs(r - q) < 0.022) return C.W2;
        return r > 0.7 ? C.W0 : C.W1;
      });
      // el surtidor: su base y el chorro
      d.ell(cx, 130, 22, 9, (x, y, nx, ny) => (ny < -0.2 ? C.MH : C.MM));
      d.fill(cx - 6, 36, cx + 6, 128, (x) => (x === cx - 1 || x === cx ? C.WJ : x < cx - 3 || x > cx + 3 ? C.W1 : C.W2));
      d.ell(cx, 34, 10, 8, (x, y, nx, ny) => (ny < 0 ? C.WJ : C.W2));
    }, (d) => {
      // los arcos de agua que caen al pilón
      for (const [tx, ty] of [[-78, 112], [78, 112], [-40, 150], [40, 150]]) {
        for (let i = 0; i <= 80; i++) {
          const t = i / 80, x = cx + tx * t, y = 40 + (ty - 40) * t * t - 46 * t * (1 - t);
          for (let k = -2; k <= 2; k++) { const xx = Math.round(x + k), yy = Math.round(y); const cur = d.get(xx, yy); if ((cur >>> 24) === 0 || cur === C.W0 || cur === C.W1 || cur === C.W2 || cur === C.W3) d.set(xx, yy, Math.abs(k) === 2 ? alpha(C.W1, 0.7) : k ? C.W2 : C.WJ); }
        }
      }
    });
  }
  // Cristal: su pedestal redondo (escalón, borde de mármol con piezas de oro y agua) y el cristal azul, un prisma de seis
  // caras con la punta afilada (cada cara de un tono, con brillos blancos); alrededor, su brillo (sin contorno)
  function crystal() {
    const W = 232, H = 312, cx = 116, ay = 306, by = 262; // (by: altura del agua del pedestal)
    return sprite(W, H, cx, ay, (d) => {
      d.ell(cx, by + 22, 106, 40, C.MD); d.ell(cx, by + 14, 106, 40, (x, y, nx, ny) => (ny < -0.6 ? C.MH : C.ML));
      d.ell(cx, by + 6, 90, 32, (x, y, nx, ny) => (ny > 0.5 ? C.MD : C.MM));
      d.ell(cx, by - 4, 90, 32, (x, y, nx, ny) => (ny < -0.7 ? C.MH : C.ML));
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4, px = cx + Math.cos(a) * 82, py = by - 4 + Math.sin(a) * 28; d.fill(px - 8, py - 5, px + 8, py + 5, (x, y) => (y - (py - 5) < 2 ? C.GL : C.GM)); }
      d.ell(cx, by - 2, 70, 22, (x, y, nx, ny) => (Math.sqrt(nx * nx + ny * ny) > 0.86 && ny < 0 ? C.W3 : Math.abs(Math.sqrt(nx * nx + ny * ny) - 0.6) < 0.04 ? C.W2 : C.W1));
      // el cristal: caras de izquierda a derecha y su punta
      const top = 40, tip = 6, hw = 34, base = by + 4;
      for (let y = tip; y < base; y++) {
        const k = y < top ? (y - tip) / (top - tip) : 1, w = hw * k;
        for (let x = Math.round(cx - w); x < Math.round(cx + w); x++) {
          const u = (x + 0.5 - (cx - w)) / (2 * w || 1);
          let c = u < 0.18 ? C.X1 : u < 0.5 ? C.X2 : u < 0.82 ? C.X0 : C.XD;
          if (Math.abs(u - 0.5) < 0.02 || (y < top && Math.abs(u - 0.5) < 0.05)) c = C.X3; // la arista central, brillante
          if (y > base - 6) c = C.X0;
          d.set(x, y, c);
        }
      }
      // brillos
      for (let y = top + 10; y < top + 80; y++) d.set(cx - hw * 0.62, y, C.X3);
      d.fill(cx - 12, top + 18, cx - 8, top + 22, C.WJ);
    }, (d) => {
      // su brillo: un halo azul muy claro alrededor del cristal (solo donde no hay nada)
      for (let y = 0; y < 262; y++) for (let x = 40; x < 192; x++) {
        if ((d.get(x, y) >>> 24) !== 0) continue;
        const nx = (x - cx) / 74, ny = (y - 140) / 140, r = nx * nx + ny * ny;
        if (r < 1 && bay(x, y) < (1 - r) * 0.5) d.set(x, y, alpha(C.X3, 0.35));
      }
    });
  }

  // ---- Los objetos y dónde están (px del juego respecto a C; su pie) ----
  // cada tipo: su dibujo (se hace la primera vez que se pide), sus cajas (respecto al pie, px del juego) y el ancho de su
  // sombra (0: sin sombra, la fuente y el cristal, que ya la llevan en su escalón)
  const make = (f) => { let cv = null; return () => cv || (cv = f()); };
  const TYPES = {
    col1: { spr: make(() => column(190, true, 1)), box: [[-28, -12, 28, 1]], sw: 66 },
    col2: { spr: make(() => column(170, true, 2)), box: [[-28, -12, 28, 1]], sw: 66 },
    col3: { spr: make(() => column(190, true, 3)), box: [[-28, -12, 28, 1]], sw: 66 },
    cubo1: { spr: make(() => block(16, 13, 8, 1, true)), box: [[-8, -8, 8, 1]], sw: 20 },
    cubo2: { spr: make(() => block(14, 11, 7, 2, true)), box: [[-7, -7, 7, 1]], sw: 18 },
    cubo3: { spr: make(() => block(12, 9, 6, 3, false)), box: [[-6, -6, 6, 1]], sw: 15 },
    muro1: { spr: make(() => block(30, 50, 16, 4, true)), box: [[-15, -16, 15, 1]], sw: 34 },
    muro2: { spr: make(() => block(28, 36, 15, 5, true)), box: [[-14, -15, 14, 1]], sw: 32 },
    muro3: { spr: make(() => block(30, 30, 16, 6, true)), box: [[-15, -16, 15, 1]], sw: 34 },
    fuente: { spr: make(fountain), box: [[-88, -62, -62, -20], [-62, -76, 62, -6], [62, -62, 88, -20]], sw: 0 },
    cristal: { spr: make(crystal), box: [[-50, -34, -30, -10], [-30, -42, 30, -3], [30, -34, 50, -10]], sw: 0 },
  };
  const OBJS = [
    // las columnas de arriba a la izquierda y sus bloques
    ['col1', -353, -207], ['col2', -275, -242], ['cubo1', -404, -205], ['cubo3', -384, -226], ['cubo2', -318, -230], ['cubo2', -236, -232], ['cubo1', -217, -248],
    // la fuente
    ['fuente', 333, -208],
    // el muro de la derecha (sube hacia la derecha) y el de la izquierda (baja hacia la derecha)
    ['muro3', 328, -22], ['muro2', 356, -28], ['muro3', 382, -41], ['muro1', 410, -47],
    ['muro1', -426, 150], ['muro2', -401, 156], ['muro3', -375, 168], ['muro2', -348, 180], ['muro3', -318, 182],
    // el cristal
    ['cristal', -335, 412],
    // la columna de abajo a la derecha y sus bloques
    ['col3', 303, 418], ['cubo1', 244, 412], ['cubo2', 350, 393], ['cubo3', 368, 412],
  ];
  for (const t in TYPES) {
    const T0 = TYPES[t], w = T0.box.reduce((a, b) => Math.max(a, b[2] - b[0]), 0);
    SS.PROPS[ID + '_' + t] = { spr: T0.spr, box: T0.box, kind: 'cielo', brk: false, sw: T0.sw || undefined, noShadow: !T0.sw, gw: w, gh: 40 };
  }

  // ---- El borde: se anda por el suelo de la plataforma ----
  const o0 = (world) => world.origin;
  function outside(world, x, y, m) {
    const o = o0(world), lx = x - o.x, ly = y - o.y;
    for (const r of FLOOR) if (lx >= r[0] + m && lx <= r[2] - m && ly >= r[1] + m && ly <= r[3] - m) return false;
    return true;
  }
  // Lleva la entidad e (de radio r) al punto más cercano de dentro, si se ha salido. true si la ha movido
  function clampIn(world, e, r) {
    const o = o0(world), lx = e.x - o.x, ly = e.y - o.y;
    let bx = 0, by = 0, bd = Infinity;
    for (const w of FLOOR) {
      const x0 = w[0] + r, y0 = w[1] + r, x1 = w[2] - r, y1 = w[3] - r;
      if (x0 > x1 || y0 > y1) continue;
      const cx = lx < x0 ? x0 : lx > x1 ? x1 : lx, cy = ly < y0 ? y0 : ly > y1 ? y1 : ly, d = (cx - lx) ** 2 + (cy - ly) ** 2;
      if (d === 0) return false;
      if (d < bd) { bd = d; bx = cx; by = cy; }
    }
    if (bd === Infinity) return false;
    e.x = o.x + bx; e.y = o.y + by;
    return true;
  }
  // los objetos del sector (cx, cy): los que tienen el pie en él
  function props(world, cx, cy, out) {
    const o = o0(world);
    for (const [t, x, y] of OBJS) { const wx = o.x + x, wy = o.y + y; if (Math.floor(wx / CP) === cx && Math.floor(wy / CP) === cy) out.push({ t: ID + '_' + t, x: wx, y: wy }); }
  }
  // la mitad del lado del cuadrado más grande alrededor de C que cabe entero en el suelo (world.bound: ver summonFinal)
  const BOUND = 458;
  SS.BIOMES[ID] = {
    bound: BOUND, bg: '#5da6fd', clouds: false,
    // al crear el mundo: por dónde vuela el jefe final (world.fly: lo que rodea la plataforma) y todos los sectores de la
    // plataforma ya hechos (son pocos, y así están todas las cajas: la de la fuente es más honda de lo que mira
    // World.ensure)
    init(world) {
      const o = o0(world);
      world.fly = [o.x - 610, o.y - 560, o.x + 610, o.y + 640];
      for (let cy = Math.floor((o.y + PB[1]) / CP); cy <= Math.floor((o.y + PB[3]) / CP); cy++) for (let cx = Math.floor((o.x + PB[0]) / CP); cx <= Math.floor((o.x + PB[2]) / CP); cx++) world.chunk(cx, cy);
    },
    outside, clamp: clampIn,
    terrain: { paint, props, cells: () => ({ solid: null, zone: null }), field: () => 0, groundAt: () => 'llano' },
  };
})();
