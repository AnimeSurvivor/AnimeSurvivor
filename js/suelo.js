/* Anime Survivor — el dibujo del suelo de los mapas, en pixel art (desde el 02-12-2026, copiado de sus referencias:
   assets/terrain/src/suelo/). Lo usa js/terrain.js, que pinta cada sector píxel a píxel (1 px del juego por píxel):
   - Césped (cesped.webp): verde liso con motas claras y oscuras de 1 a 3 px, matas de hierba (punta lima, hoja verde y
     base oscura) y florecillas blancas de centro amarillo en grupos de 1 a 3 (grass).
   - Desnivel (desde la noche del 02-12-2026, como la meseta de roca de una referencia del usuario): la cara de arriba,
     roca con musgo a manchas y motas (rock), con su contorno oscuro y un canto claro; debajo, su pared, oscura, en
     vetas verticales y con el pie oscuro (wall), y su sombra suave en el suelo. Los colores, del mismo tono que el
     suelo de cada escenario. (Antes, de cesped.webp: franja de hierba lima, gotas y bloques de tierra; en
     _retirado/mesetas-de-hierba/.)
   - Agua, lava y electricidad (agua.webp, lava.webp y electricidad.webp): sus texturas, tal cual (tools/pack-suelo.ps1
     → js/data/suelo.js), con sus versiones más oscuras y más clara; y su orilla (la de los tres, como la pared de las
     mesetas) y sus adornos, por código (CHARCOS: nenúfares, costras). Cómo se reparten, en js/terrain.js (POOL).
   Cada píxel guarda un papel (ROLE: base del césped, punta de una mata, bloque claro de la pared, cada color del agua…)
   y cada escenario le pone su color (lut): el Bosque, los de la referencia; los demás, los mismos con el tono y la luz
   de su temática (theme). Los charcos, en todos iguales.
   Lo de antes (texturas de césped y de tierra generadas con 4 tonos, manchas, piedrecitas, grietas) está en
   _retirado/terreno-procedural-antes-de-referencias/ (y lo anterior, en _retirado/suelos-suavizados/). */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX, { hash2 } = PX;

  // Tramado ordenado: umbral (de 0 a 1) de cada píxel en una matriz de Bayer de 4x4 (el borde de las arenas)
  const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16));
  const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
  // '#rrggbb' → entero de 32 bits para escribir directamente en los datos de un ImageData (bytes RGBA en memoria)
  const u32 = (hex) => { const [r, g, b] = PX.rgb(hex); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };
  const mod = (a, n) => ((a % n) + n) % n;
  // un color de 32 bits mezclado con otro (0-1)
  function blend(c, o, t) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, R = o & 255, G = (o >>> 8) & 255, B = (o >>> 16) & 255;
    return ((255 << 24) | (Math.round(b + (B - b) * t) << 16) | (Math.round(g + (G - g) * t) << 8) | Math.round(r + (R - r) * t)) >>> 0;
  }

  // ================= COLORES =================
  // Papeles de cada píxel del suelo y su color en la referencia (el Bosque). 0-15, el césped; 16-24, la pared de las
  // mesetas (y la orilla de los charcos); 25-31, la cara de arriba de las mesetas (roca con musgo)
  const ROLE = {
    BASE: 0, L1: 1, L2: 2, D1: 3, D2: 4, TUFT: 5, TUFT2: 6, LIME: 7, LIME2: 8, SH1: 9, SH2: 10, FW: 11, FY: 12, FSH: 13,
    OUT: 16, SEAM: 17, DARK: 18, MID: 19, CB: 20, CL1: 21,
    T0: 25, T1: 26, T2: 27, T3: 28, T4: 29, RIM: 30, TOUT: 31,
  };
  const REF = [];
  Object.entries({
    BASE: '#54bc23', L1: '#5bc123', L2: '#67c824', D1: '#4ab623', D2: '#39a522', // base y motas
    TUFT: '#79d61a', TUFT2: '#89e21f', LIME: '#98e819', LIME2: '#84db18', // hojas de las matas y canto de los charcos
    SH1: '#3a9a24', SH2: '#46a823', // sombra de las mesetas (debajo; a la derecha)
    FW: '#eaf8c5', FY: '#f6d20a', FSH: '#33991d', // flores (pétalos, centro, sombra)
    // pared (desde la noche del 02-12-2026, la de la referencia de la roca: oscura, verde oliva, en vetas)
    OUT: '#262f1f', SEAM: '#2e3825', DARK: '#36422c', MID: '#45523a', CB: '#4f5d42', CL1: '#59684a',
    // cara de arriba: base, manchas oscuras, tono medio, motas claras, motas oscuras, su canto claro y su contorno
    T0: '#7a9160', T1: '#6a7f53', T2: '#728958', T3: '#98ae7c', T4: '#5c6f48', RIM: '#93aa76', TOUT: '#2b3523',
  }).forEach(([k, c]) => { REF[ROLE[k]] = c; });
  // Charcos (1 agua, 2 lava, 3 electricidad): su textura (js/data/suelo.js) con sus colores a partir del papel o (k
  // colores, del más oscuro al más claro). Cada color tiene además su versión en sombra (+32, más oscura; +64, algo
  // menos) y su versión clara (+96: mezclado con hi, junto a la orilla)
  const TX = SS.SUELO_TEX || {};
  const LIQ = { 1: { o: 32, t: TX.agua, hi: '#8cf4ff' }, 2: { o: 40, t: TX.lava, hi: '#ffe45a' }, 3: { o: 50, t: TX.elec, hi: '#b0f8ff' } };
  for (const z in LIQ) { const L = LIQ[z], t = L.t; if (!t) continue; L.w = t.w; L.h = t.h; L.k = t.pal.length; L.d = new Uint8Array(t.w * t.h); for (let k = 0; k < L.d.length; k++) L.d[k] = L.o + t.d.charCodeAt(k) - 97; }
  // Los adornos y brillos de los charcos (PR), con colores fijos (los mismos en todos los escenarios, como los líquidos):
  // el nenúfar y su flor y la espuma del agua; la costra que flota en la lava; el blanco del borde de la electricidad
  const PR = { PAD_D: 160, PAD: 161, PAD_L: 162, LOT: 163, LOT_C: 164, FOAM: 165, FOAM2: 166, CR_D: 167, CR: 168, CR_L: 169, CRY_W: 170 };
  const PR_COL = {
    PAD_D: '#1b6a3b', PAD: '#2e9448', PAD_L: '#5fc75b', LOT: '#ff9fd0', LOT_C: '#ffe36b', FOAM: '#e8fdff', FOAM2: '#a8eeff',
    CR_D: '#160c0f', CR: '#2a1918', CR_L: '#472a23', CRY_W: '#f0ffff',
  };
  // la sombra de cada papel: SH1 (bajo una pared) y SH2 (a la derecha de una pared). En el césped, sus dos verdes oscuros
  // (las matas y las flores no se ven en la sombra); en la pared, su contorno; en un charco, su color oscurecido
  const SHADE1 = new Uint8Array(256), SHADE2 = new Uint8Array(256);
  for (let r = 0; r < 256; r++) {
    SHADE1[r] = r < 16 ? ROLE.SH1 : r < 32 ? ROLE.OUT : r < 64 ? r + 32 : r;
    SHADE2[r] = r < 16 ? ROLE.SH2 : r < 32 ? ROLE.OUT : r < 64 ? r + 64 : r;
  }
  // Colores de un escenario (256 papeles en 32 bits). theme: null, los de la referencia; o { cesped }: el color que toma
  // la base del césped, y todos los demás tonos (también las mesetas: su roca es del mismo tono que el suelo, como en la
  // referencia) se mueven con él (mismo cambio de matiz, saturación en proporción y luz sumada; en los temas poco
  // saturados, las diferencias de luz crecen un poco para que se sigan distinguiendo las matas, el canto y las vetas).
  // (Hasta la noche del 02-12-2026 la pared tenía su propio color, theme.pared)
  function shift(c, from, to) {
    const [h, s, l] = PX.toHsl(c), [hb, sb, lb] = PX.toHsl(from), [ht, st, lt] = PX.toHsl(to);
    const ks = st / Math.max(0.01, sb), kl = 1 + 0.6 * Math.max(0, 1 - ks);
    return PX.fromHsl(h + ht - hb, Math.min(1, s * ks), Math.max(0, Math.min(1, lt + (l - lb) * kl)));
  }
  const BLACK = u32('#000000');
  function lut(theme) {
    const L = new Uint32Array(256);
    for (let r = 0; r < 32; r++) if (REF[r]) L[r] = u32(!theme ? REF[r] : shift(REF[r], REF[ROLE.BASE], theme.cesped));
    // (la sombra de la lava tira a su costra: así se ve enfriándose junto a la orilla)
    for (const z in LIQ) { const t = LIQ[z].t, hi = u32(LIQ[z].hi), sh = z === '2' ? u32(PR_COL.CR) : BLACK, k1 = z === '2' ? 0.58 : 0.4, k2 = z === '2' ? 0.35 : 0.25; if (t) t.pal.forEach((c, i) => { const v = u32(c); L[LIQ[z].o + i] = v; L[LIQ[z].o + i + 32] = blend(v, sh, k1); L[LIQ[z].o + i + 64] = blend(v, sh, k2); L[LIQ[z].o + i + 96] = blend(v, hi, 0.3); }); }
    for (const k in PR) L[PR[k]] = u32(PR_COL[k]);
    return L;
  }

  // ================= CÉSPED =================
  // Dibujos pequeños: filas de texto, una letra por píxel ('.', nada). Matas (de la referencia): L punta lima, M hoja,
  // D base oscura. Flores: W pétalo, Y centro, S su sombra. Motas: x (de un solo color, el de la mota)
  const CH = { L: ROLE.LIME, M: ROLE.TUFT, T: ROLE.TUFT2, D: ROLE.D2, d: ROLE.D1, W: ROLE.FW, Y: ROLE.FY, S: ROLE.FSH };
  const TUFTS = [
    ['..L.L..', 'MMTL.MM', '.DMMMD.', '..DDD..'],
    ['..L.L.', 'MMMTLM', '.DMdMD', '.DDDD.'],
    ['.L...L', 'TM.LMM', '.DMMD.', '..DD..'],
    ['L.L', 'MTM', 'DDD'],
    ['.L.', 'LMM', 'DD.'],
  ];
  const FLOWER = ['.W.', 'WYW', 'SWS'];
  const SPECKS = [['x'], ['xx'], ['xxx'], ['x', 'x'], ['xx']];
  const GHOST = [['x.x', '.x.'], ['x..x', '.xx.']]; // matas tenues (el verde claro de las motas)
  const pre = (rows) => rows.map((r) => Array.from(r, (c) => (c === '.' ? 255 : CH[c] !== undefined ? CH[c] : 254)));
  const P_TUFTS = TUFTS.map(pre), P_FLOWER = pre(FLOWER), P_SPECKS = SPECKS.map(pre), P_GHOST = GHOST.map(pre);
  // Capas: celda de cell px; en cada una, con probabilidad p, un dibujo de list (con 254, el color col) en un sitio al azar
  // (motas: L1 40 %, D1 35 %, L2 25 %). Las flores, en grupos de 1 a 3 separados unos 4 px
  const LAYERS = [
    { cell: 6, p: 0.55, list: P_SPECKS, salt: 1, col: (h) => (h < 0.4 ? ROLE.L1 : h < 0.75 ? ROLE.D1 : ROLE.L2) },
    { cell: 23, p: 0.5, list: P_GHOST, salt: 2, col: () => ROLE.L2 },
    { cell: 14, p: 0.85, list: P_TUFTS, salt: 3 },
    { cell: 40, p: 0.6, list: [P_FLOWER], salt: 4, group: 3 },
  ];
  // Pinta el césped del sector de S x S px con su esquina en (x0, y0) (px del juego) en IDX (papeles). Lo que sale de
  // una celda vecina también se pinta (las matas no se cortan en el borde de un sector)
  function grass(IDX, S, x0, y0, s) {
    IDX.fill(ROLE.BASE);
    for (const Ly of LAYERS) {
      const c = Ly.cell, m = 8;
      for (let gy = Math.floor((y0 - m) / c); gy <= Math.floor((y0 + S) / c); gy++) for (let gx = Math.floor((x0 - m) / c); gx <= Math.floor((x0 + S) / c); gx++) {
        if (hash2(gx, gy, s + Ly.salt * 101) > Ly.p) continue;
        const n = Ly.group ? 1 + Math.floor(hash2(gx, gy, s + Ly.salt * 101 + 5) * Ly.group) : 1, col = Ly.col ? Ly.col(hash2(gx, gy, s + Ly.salt * 101 + 4)) : 0;
        for (let q = 0; q < n; q++) {
          const px = gx * c + Math.floor(hash2(gx + q * 7, gy, s + Ly.salt * 101 + 1) * c), py = gy * c + Math.floor(hash2(gx, gy + q * 7, s + Ly.salt * 101 + 2) * c);
          const spr = Ly.list[Math.floor(hash2(gx + q, gy, s + Ly.salt * 101 + 3) * Ly.list.length)];
          for (let j = 0; j < spr.length; j++) {
            const yy = py + j - y0; if (yy < 0 || yy >= S) continue;
            const row = spr[j];
            for (let i = 0; i < row.length; i++) { const v = row[i], xx = px + i - x0; if (v !== 255 && xx >= 0 && xx < S) IDX[yy * S + xx] = v === 254 ? col : v; }
          }
        }
      }
    }
  }

  // ================= DESNIVEL =================
  // (Desde la noche del 02-12-2026, como la meseta de roca de la referencia del usuario: lo de antes, con la franja de
  // hierba lima, las gotas y los bloques de tierra anaranjados, en _retirado/mesetas-de-hierba/.)
  // La cara de arriba, roca con musgo: una textura de ROCK_N × ROCK_N px que se repite sin costuras (fija al mundo, ver
  // rock): manchas pequeñas de dos tonos (T0 y T1, con T2 entre ellas, de un ruido de valor periódico a 4 y 2 px) y motas
  // sueltas claras (T3) y oscuras (T4)
  const ROCK_N = 128, ROCK = new Uint8Array(ROCK_N * ROCK_N);
  {
    const pn = (x, y, P, salt) => { // ruido de valor que se repite cada P celdas
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const h = (a, b) => hash2(mod(a, P), mod(b, P), salt), a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    for (let y = 0; y < ROCK_N; y++) for (let x = 0; x < ROCK_N; x++) {
      const n = pn(x / 4, y / 4, ROCK_N / 4, 501) * 0.6 + pn(x / 2, y / 2, ROCK_N / 2, 502) * 0.4, h = hash2(x, y, 503);
      ROCK[y * ROCK_N + x] = h < 0.06 ? ROLE.T3 : h > 0.94 ? ROLE.T4 : n < 0.42 ? ROLE.T1 : n < 0.52 ? ROLE.T2 : ROLE.T0;
    }
  }
  const rock = (ax, ay) => ROCK[mod(ay, ROCK_N) * ROCK_N + mod(ax, ROCK_N)];
  // Un píxel de la pared (de una meseta y de la orilla de un charco): t, su fila (1, la de arriba, bajo el canto: una
  // línea oscura; … H, la de abajo); vetas verticales de 1 px (cada columna, de CB, MID o, alguna, CL1, que cambia cada
  // cuatro filas), con alguna junta oscura suelta; y el pie oscuro (sus 2 últimas filas; en una pared de menos de 6
  // filas, solo la última). ax, ay: su sitio en el mundo
  function wall(t, H, ax, ay) {
    if (t === 1) return ROLE.DARK;
    if (t === H) return ROLE.OUT;
    if (t === H - 1 && H >= 6) return ROLE.SEAM;
    if (hash2(ax, ay, 511) < 0.05) return ROLE.SEAM;
    const v = hash2(ax, (ay - t) * 7 + (t >> 2), 512); // (ay - t: la fila del canto, para que cada pared tenga sus vetas)
    return v < 0.45 ? ROLE.MID : v < 0.9 ? ROLE.CB : ROLE.CL1;
  }

  // ================= CHARCOS =================
  // Están un poco hundidos en el césped (los tres igual): por dentro de su borde de arriba se ve su orilla (bank: up, su
  // fila, de 1, la de arriba, a H, la que toca el líquido) y por dentro del de la izquierda, su lado (poolSide: a, su
  // columna, de 1 a W): la pared de las mesetas, más baja
  const bank = (up, H, ax, ay) => wall(up, H, ax, ay);
  const poolSide = (a, W, h) => (a === W ? ROLE.SEAM : h < 0.5 ? ROLE.CB : ROLE.MID);
  // Nenúfares (filas de texto, una letra por píxel; '.', nada: p hoja, l su luz, d su borde oscuro) y su flor (f pétalo,
  // c centro)
  const PCH = { p: PR.PAD, l: PR.PAD_L, d: PR.PAD_D, f: PR.LOT, c: PR.LOT_C };
  const ppre = (rows) => rows.map((r) => Array.from(r, (c) => (c === '.' ? 255 : PCH[c])));
  const PADS = [
    ['..pppp..', '.pllpppp', 'ppllpp..', '.ppppppd', '..dddd..'],
    ['.pppp.', 'pllppp', 'plpp..', '.ppppd', '..ddd.'],
    ['.ppp.', 'plpp.', 'ppp.p', '.ddd.'],
  ].map(ppre);
  const LOTUS = ppre(['.f.', 'fcf', '.f.']);

  SS.Suelo = { BAYER, bay, u32, mod, blend, ROLE, LIQ, PR, SHADE1, SHADE2, lut, grass, rock, wall, bank, poolSide, PADS, LOTUS };
})();
