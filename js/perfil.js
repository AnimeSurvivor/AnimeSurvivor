/* Anime Survivor — los dibujos del Perfil del jugador (14-12-2026; los datos, en js/data/perfil.js; la pantalla, en
   js/ui.js, SCREENS.perfil): los marcos de la foto, los banners de la píldora y los fondos del perfil, en pixel art
   hecho con código (sin imágenes), al estilo Pixel Glass: píxeles de 3 px (SS.PG.U), tramado Bayer (SS.PG.bay), luz
   de arriba a la izquierda y un contorno oscuro de un píxel alrededor de cada cosa. Cada dibujo se hace a un píxel por
   celda en un lienzo pequeño, que el CSS agranda sin suavizar (image-rendering: pixelated), y se guarda hecho (caché).
   - SS.Perfil.fondo(cv, id): pinta el fondo id en el lienzo cv, a su tamaño en pantalla.
   - SS.Perfil.marco(cv, id, R, small): el marco id para una foto de R celdas de radio; small: el de la píldora (un aro
     por dentro del círculo, sin adornos).
   - SS.Perfil.banner(id, w, h): la imagen (data URL) del banner id para una píldora de w × h px. */
(function () {
  'use strict';
  const SS = window.SS;
  const U = (SS.PG && SS.PG.U) || 3;
  const bay = SS.PG ? SS.PG.bay : () => 0.5;
  const LX = -0.62, LY = -0.785; // la luz, la de Pixel Glass
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // números al azar que salen siempre igual (para que cada fondo sea siempre el mismo dibujo)
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const seedOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

  // ---------- un lienzo de celdas ----------
  function Buf(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h);
    return { c, g, im, d: im.data, w, h };
  }
  // pinta una celda (encima de lo que hay; a: su opacidad)
  function put(B, x, y, rgb, a = 1) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= B.w || y >= B.h || a <= 0) return;
    const i = (y * B.w + x) * 4, d = B.d;
    if (a >= 1) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; return; }
    const o = d[i + 3] / 255, A = a + o * (1 - a);
    for (let k = 0; k < 3; k++) d[i + k] = (rgb[k] * a + d[i + k] * o * (1 - a)) / A;
    d[i + 3] = A * 255;
  }
  const alphaAt = (B, x, y) => (x < 0 || y < 0 || x >= B.w || y >= B.h ? 0 : B.d[(y * B.w + x) * 4 + 3]);
  const done = (B) => { B.g.putImageData(B.im, 0, 0); return B.c; };
  // un degradado tramado: el color de la escala P (de colores [r,g,b]) en t (0-1), con el tramado de la celda x, y
  function ramp(P, t, x, y) {
    const v = clamp(t, 0, 1) * (P.length - 1), i = Math.floor(v);
    return P[Math.min(P.length - 1, v - i > bay(x, y) ? i + 1 : i)];
  }
  // la silueta de un monte: la altura (0-1 del alto) en x, con ondas
  const hills = (x, W, base, amp, f, ph) => base + amp * (Math.sin((x / W) * f * 6.283 + ph) * 0.6 + Math.sin((x / W) * f * 2.7 * 6.283 + ph * 1.7) * 0.3 + Math.sin((x / W) * f * 7.3 * 6.283 + ph * 0.6) * 0.1);
  // estrellas: n al azar en la parte de arriba (hasta yMax del alto), unas con cruz
  function stars(B, R, n, yMax, cols) {
    for (let i = 0; i < n; i++) {
      const x = Math.floor(R() * B.w), y = Math.floor(R() * B.h * yMax), c = cols[Math.floor(R() * cols.length)], big = R() < 0.12;
      put(B, x, y, c, big ? 1 : 0.55 + R() * 0.45);
      if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(B, x + dx, y + dy, c, 0.45);
    }
  }
  // un disco (celdas dentro del radio r alrededor de cx, cy) de color fn(dx, dy, d) (null: no pinta)
  function disc(B, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d > r) continue;
      const c = fn(dx, dy, d, x, y); if (c) put(B, x, y, c[0] ? c : c.c, c.a === undefined ? 1 : c.a);
    }
  }
  const P = (...a) => a.map(hex);

  // ---------- Fondos del perfil ----------
  // Cada uno pinta B (W × H celdas) con sus números al azar R. Las escenas se ven igual a cualquier tamaño: las
  // posiciones van en proporción al ancho y al alto; los detalles, de una celda
  const FONDOS = {
    aurora(B, R) {
      const { w: W, h: H } = B, SKY = P('#05061a', '#0a0e2c', '#10173e', '#18204e', '#20275c'), AUR = P('#0e3a48', '#13695e', '#22a37a', '#4fd6a0', '#a6f5d0'), AUR2 = P('#2a1850', '#4a2580', '#7a3fb8', '#b07ae6');
      const ph = [R() * 6, R() * 6, R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, y / H, x, y));
      stars(B, R, Math.round(W * H * 0.012), 0.75, P('#ffffff', '#cfe0ff', '#ffe9b0'));
      // dos cortinas: la verde, abajo, y la violeta, más arriba y más tenue (rayos verticales que caen de su borde)
      const curtain = (yb, amp, len, PAL, k, p0, p1, p2) => {
        for (let x = 0; x < W; x++) {
          const yc = H * (yb + amp * Math.sin((x / W) * 6.283 * 1.3 + p0) + amp * 0.5 * Math.sin((x / W) * 6.283 * 3.1 + p1));
          const ray = 0.55 + 0.45 * Math.sin(x * 0.9 + p2) * Math.sin(x * 0.23 + p0);
          for (let y = 0; y < H; y++) {
            const up = (yc - y) / (H * len), dn = (y - yc) / (H * 0.035);
            const v = (y <= yc ? Math.exp(-up * 2.2) * ray : Math.exp(-dn * dn)) * k;
            if (v > 0.08 && v * 1.15 > bay(x, y) * 0.85) put(B, x, y, ramp(PAL, v, x, y), 0.92);
          }
        }
      };
      curtain(0.3, 0.06, 0.3, AUR2, 0.7, ph[0], ph[1], ph[2]);
      curtain(0.46, 0.07, 0.34, AUR, 1, ph[3], ph[0], ph[1]);
      // montes abajo, con su canto
      const G = P('#04050f', '#0a0c22');
      for (let x = 0; x < W; x++) { const yh = Math.round(H * hills(x, W, 0.86, 0.035, 1.4, ph[2])); for (let y = yh; y < H; y++) put(B, x, y, y === yh ? G[1] : G[0]); }
    },
    atardecer(B, R) {
      const { w: W, h: H } = B, SKY = P('#1c0d36', '#341449', '#5a1a56', '#8a2856', '#c0404e', '#e46a40', '#f6a046', '#ffd06a'), SUN = P('#ffb24a', '#ffd26a', '#ffeaa0'), ph = [R() * 6, R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, (y / H) / 0.74, x, y));
      stars(B, R, Math.round(W * H * 0.004), 0.3, P('#ffd9f0', '#ffffff'));
      // el sol, a franjas abajo (como en los atardeceres de pixel art)
      const scx = W * 0.5, scy = H * 0.64, sr = Math.max(4, W * 0.17);
      disc(B, scx, scy, sr, (dx, dy, d, x, y) => { const t = dy / sr; if (t > 0.08 && Math.floor(dy) % 4 < Math.round(t * 3)) return null; return ramp(SUN, 0.6 - t * 0.55, x, y); });
      // montes: lejanos (con canto de luz) y cercanos
      const FAR = P('#4a1846', '#7a2c5a'), NEAR = P('#20091f', '#2e0f2c');
      for (let x = 0; x < W; x++) {
        const y1 = Math.round(H * hills(x, W, 0.7, 0.06, 1.1, ph[0])), y2 = Math.round(H * hills(x, W, 0.82, 0.05, 1.7, ph[1]));
        for (let y = y1; y < H; y++) put(B, x, y, y === y1 ? FAR[1] : FAR[0]);
        for (let y = y2; y < H; y++) put(B, x, y, y === y2 ? NEAR[1] : NEAR[0]);
      }
    },
    noche(B, R) {
      const { w: W, h: H } = B, SKY = P('#02031a', '#050a26', '#0a1436', '#101d48', '#16285a'), ph = [R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, y / H, x, y));
      stars(B, R, Math.round(W * H * 0.03), 0.8, P('#ffffff', '#cfe0ff', '#fff3c4', '#a9c4ff'));
      // la luna: un creciente con su sombra
      const mx = W * 0.84, my = H * 0.1, mr = Math.max(3, W * 0.075), MOON = P('#b9b4a0', '#e8e4cf', '#fffbea');
      disc(B, mx, my, mr + 2.5, (dx, dy, d) => (d > mr ? { c: hex('#8aa0ff'), a: 0.12 } : null));
      disc(B, mx, my, mr, (dx, dy, d, x, y) => { if (Math.hypot(dx + mr * 0.55, dy + mr * 0.2) < mr * 0.9) return null; return ramp(MOON, 0.75 - (dx * LX + dy * LY) / mr * -0.4 - d / mr * 0.35, x, y); });
      // colinas con pinos
      const G = P('#03040e', '#0a0f26');
      for (let x = 0; x < W; x++) { const yh = Math.round(H * hills(x, W, 0.84, 0.04, 1.2, ph[0])); for (let y = yh; y < H; y++) put(B, x, y, y === yh ? G[1] : G[0]); }
      for (let i = 0; i < Math.max(3, W / 9); i++) {
        const x0 = Math.floor(R() * W), hh = 4 + Math.floor(R() * Math.max(3, H * 0.08)), yb = Math.round(H * hills(x0, W, 0.84, 0.04, 1.2, ph[0]));
        for (let k = 0; k < hh; k++) { const half = Math.floor((k / hh) * (hh * 0.32)) ; for (let dx = -half; dx <= half; dx++) put(B, x0 + dx, yb - hh + k, G[0]); }
      }
    },
    bosque(B, R) {
      const { w: W, h: H } = B, SKY = P('#0a1626', '#12283a', '#1d4048', '#2f5e52', '#56865c', '#9aae66'), ph = [R() * 6, R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, (y / H) / 0.72, x, y));
      stars(B, R, Math.round(W * H * 0.004), 0.35, P('#e8fff0'));
      // montes lejanos, azulados
      for (let x = 0; x < W; x++) { const yh = Math.round(H * hills(x, W, 0.5, 0.06, 1.3, ph[0])); for (let y = yh; y < H; y++) put(B, x, y, hex(y === yh ? '#3a6a6a' : '#2a5258')); }
      // tres filas de árboles de copa redonda, de lejos (claros) a cerca (oscuros): cada copa, tres bolas de un color
      // liso, con su canto de luz arriba a la izquierda y su sombra abajo a la derecha (sin tramado: se leen mejor)
      const rows = [[0.6, P('#1f4a3c', '#2e6650', '#4f9068'), 0.07], [0.73, P('#123228', '#1d4a38', '#356a4a'), 0.09], [0.87, P('#06140e', '#0d2418', '#1a3a26'), 0.11]];
      for (const [yb, C, rr] of rows) {
        const r = Math.max(2.5, W * rr), n = Math.ceil(W / (r * 1.5)) + 1;
        for (let i = 0; i < n; i++) {
          const cx = (i + (R() - 0.5) * 0.3) * r * 1.5, cy = H * yb + (R() - 0.5) * r * 0.5, k = 0.85 + R() * 0.3;
          for (let y = Math.round(cy); y < H; y++) { put(B, cx, y, C[0]); put(B, cx + 1, y, C[0]); }
          for (const [ox, oy, f] of [[-0.55, 0.25, 0.7], [0.55, 0.25, 0.7], [0, -0.2, 0.85]]) {
            const bx = cx + ox * r * k, by = cy + oy * r * k, br = r * k * f;
            disc(B, bx, by, br, (dx, dy, d) => { const l = (dx * LX + dy * LY) / br; return l > 0.42 && d > br * 0.45 ? C[2] : l < -0.35 ? C[0] : C[1]; });
          }
        }
        for (let x = 0; x < W; x++) for (let y = Math.round(H * yb + r * 0.45); y < H; y++) put(B, x, y, C[0]);
      }
      // luciérnagas
      for (let i = 0; i < W * H * 0.004; i++) { const x = R() * W, y = H * (0.45 + R() * 0.5); put(B, x, y, hex('#e6ff8a')); put(B, x + 1, y, hex('#b8f060'), 0.35); put(B, x - 1, y, hex('#b8f060'), 0.35); }
    },
    grieta(B, R) {
      const { w: W, h: H } = B, BG = P('#06020c', '#12051e', '#20082e', '#330c40', '#4a1050'), GL = P('#4a1050', '#7a1f8a', '#c03ac8', '#ff7af0', '#fff0ff');
      // la grieta: una línea quebrada de arriba abajo
      const xs = []; let x = W * 0.5; for (let y = 0; y < H; y++) { if (y % 3 === 0) x = clamp(x + (R() - 0.5) * 3.2, W * 0.4, W * 0.6); xs.push(x); }
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
        const d = Math.abs(xx + 0.5 - xs[y]);
        put(B, xx, y, ramp(BG, 1 - d / (W * 0.55), xx, y));
        const g = Math.exp(-d / Math.max(2, W * 0.06));
        if (g > 0.12 && g > bay(xx, y) * 0.9) put(B, xx, y, ramp(GL, g * 0.95, xx, y), 0.9);
      }
      // trozos de roca que flotan, con su canto de luz
      for (let i = 0; i < Math.max(5, W * H * 0.0012); i++) {
        const cx = R() * W, cy = R() * H, s = 1 + Math.floor(R() * 2.5);
        for (let dy = -s; dy <= s; dy++) for (let dx = -s; dx <= s; dx++) if (Math.abs(dx) + Math.abs(dy) <= s) put(B, cx + dx, cy + dy, hex(dx + dy < 0 ? '#5a2a6a' : '#1e0a28'));
      }
      stars(B, R, Math.round(W * H * 0.01), 1, P('#ff9af2', '#ffd6ff', '#c07aff'));
    },
    shenron(B, R) {
      const { w: W, h: H } = B, SKY = P('#020504', '#06100a', '#0b1c10', '#112816', '#183420'), CL = P('#0e1e14', '#1a3020', '#28442c'), GLOW = P('#3a2a08', '#7a5210', '#c98a18', '#f0c040', '#fff0a0'), ph = [R() * 6, R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, y / H, x, y));
      // nubes de tormenta en franjas
      for (let y = 0; y < H * 0.7; y++) for (let x = 0; x < W; x++) {
        const v = 0.5 + 0.5 * Math.sin(x * 0.11 + ph[0] + Math.sin(y * 0.3 + ph[1]) * 1.4) * Math.sin(y * 0.21 + ph[2]);
        if (v > 0.62 && v - 0.62 > bay(x, y) * 0.3) put(B, x, y, ramp(CL, (v - 0.62) * 2.6, x, y));
      }
      // el resplandor dorado de las bolas, abajo en el centro, y las siete en un arco
      const gx = W * 0.5, gy = H * 0.9;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - gx) / W, (y - gy) / H * 1.3), v = 1 - d / 0.55; if (v > 0 && v > bay(x, y) * 0.55) put(B, x, y, ramp(GLOW, v * 0.95, x, y), 0.85); }
      const br = Math.max(1.6, W * 0.028);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.15 + (0.7 * i) / 6), bx = gx - Math.cos(a) * W * 0.3, by = gy - Math.sin(a) * H * 0.14;
        disc(B, bx, by, br + 1, () => hex('#3a1604'));
        disc(B, bx, by, br, (dx, dy, d, x, y) => ramp(P('#c0500a', '#f08a1a', '#ffc25a', '#fff0c0'), 0.55 - (dx * LX + dy * LY) / br * -0.5, x, y));
        put(B, bx, by, hex('#c01a10'));
      }
      // rayos
      for (let k = 0; k < 2; k++) {
        let x = W * (0.2 + 0.6 * R()); const y1 = H * (0.35 + R() * 0.2);
        for (let y = 0; y < y1; y++) { if (y % 2 === 0) x += (R() - 0.5) * 3; put(B, x, y, hex('#e8ff9a')); put(B, x + 1, y, hex('#7ac05a'), 0.5); }
      }
    },
    pesadilla(B, R) {
      const { w: W, h: H } = B, SKY = P('#030001', '#0e0204', '#1c0408', '#30070e', '#4a0c14', '#6a1018'), ph = [R() * 6, R() * 6];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, (y / H) * 1.05, x, y));
      // una luna de sangre, con su halo tramado
      const mx = W * 0.5, my = H * 0.3, mr = Math.max(4, W * 0.17), MOON = P('#4a060c', '#7a0f16', '#a81e24', '#d0443a');
      disc(B, mx, my, mr * 1.7, (dx, dy, d, x, y) => { const v = 1 - (d - mr) / (mr * 0.7); return d > mr && v * 0.6 > bay(x, y) ? { c: hex('#5a0a12'), a: 0.75 } : null; });
      disc(B, mx, my, mr, (dx, dy, d, x, y) => ramp(MOON, 0.62 + (dx * LX + dy * LY) / mr * -0.35 - (Math.sin(dx * 0.9) * Math.sin(dy * 1.1) > 0.55 ? 0.3 : 0), x, y));
      // suelo roto con grietas encendidas
      const G = P('#070102', '#160306'), LAVA = P('#8a1520', '#cf3a40', '#ff8a5a');
      for (let x = 0; x < W; x++) { const yh = Math.round(H * hills(x, W, 0.82, 0.04, 2.2, ph[0])); for (let y = yh; y < H; y++) put(B, x, y, y === yh ? G[1] : G[0]); }
      for (let i = 0; i < Math.max(3, W / 12); i++) {
        let x = R() * W, y = H * (0.86 + R() * 0.1);
        for (let k = 0; k < 6 + R() * 10; k++) { put(B, x, y, ramp(LAVA, R(), Math.round(x), Math.round(y))); x += R() < 0.5 ? 1 : -1; y += R() < 0.4 ? 1 : 0; if (y >= H) break; }
      }
      // ascuas que suben
      for (let i = 0; i < W * H * 0.008; i++) { const x = R() * W, y = R() * H * 0.85, c = R() < 0.5 ? '#ff6a3a' : '#cf3a40'; put(B, x, y, hex(c)); if (R() < 0.4) put(B, x, y + 1, hex('#8a1520'), 0.6); }
    },
    maestro(B, R) {
      const { w: W, h: H } = B, GOLD = P('#140c02', '#2c1c06', '#4e330a', '#7a5212', '#b07a1e', '#e0a826', '#ffd86a', '#fff4c0');
      const cx = W * 0.5, cy = H * 0.98, md = Math.hypot(W * 0.5, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) / md, a = Math.atan2(dy, dx), ray = 0.12 * Math.max(0, Math.sin(a * 14));
        put(B, x, y, ramp(GOLD, 0.95 - d * 1.05 + ray, x, y));
      }
      // destellos dorados
      for (let i = 0; i < W * H * 0.006; i++) {
        const x = Math.floor(R() * W), y = Math.floor(R() * H * 0.85), big = R() < 0.25, c = hex(R() < 0.5 ? '#fff4c0' : '#ffd86a');
        put(B, x, y, c); if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(B, x + dx, y + dy, c, 0.55);
      }
    },
    // Renacimiento (17-12-2026: el premio de completar los logros de Prestigio): un pilar de luz que sube desde el suelo,
    // con anillos a su alrededor y chispas que suben, en un cielo violeta
    renacer(B, R) {
      const { w: W, h: H } = B, SKY = P('#06020e', '#0e0520', '#1a0a34', '#2a0f4a', '#3e1660'), BEAM = P('#3e1660', '#7a2a9a', '#c04ac0', '#ff8ae0', '#ffe0f6', '#ffffff');
      const cx = W * 0.5;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(B, x, y, ramp(SKY, 1 - y / H * 0.85, x, y));
      stars(B, R, Math.round(W * H * 0.006), 0.7, P('#d6b0ff', '#ffffff', '#ff9ae0'));
      // el pilar: más ancho abajo, con el centro blanco
      for (let y = 0; y < H; y++) {
        const t = y / H, half = W * (0.035 + 0.09 * t * t);
        for (let x = Math.floor(cx - half * 2.2); x <= cx + half * 2.2; x++) {
          const v = 1 - Math.abs(x + 0.5 - cx) / (half * 2.2); if (v <= 0) continue;
          const k = v * v * (0.75 + 0.25 * t);
          if (k > bay(x, y) * 0.35) put(B, x, y, ramp(BEAM, k * 1.15, x, y), Math.min(1, 0.35 + k));
        }
      }
      // anillos (elipses) alrededor del pilar, a varias alturas
      for (const [fy, fr] of [[0.82, 0.36], [0.6, 0.26], [0.4, 0.17]]) {
        const ry = H * 0.035, rx = W * fr, yy = H * fy;
        for (let i = 0; i < 360; i++) {
          const a = (i / 360) * 6.283, x = cx + Math.cos(a) * rx, y = yy + Math.sin(a) * ry, front = Math.sin(a) > 0;
          put(B, x, y, hex(front ? '#ffc8f0' : '#a050c0'), front ? 0.95 : 0.5);
        }
      }
      // el suelo, oscuro, con el resplandor del pilar
      for (let x = 0; x < W; x++) { const yh = Math.round(H * 0.9); for (let y = yh; y < H; y++) { const v = 1 - Math.abs(x - cx) / (W * 0.4); put(B, x, y, v > bay(x, y) ? hex('#5a1a6a') : hex('#14061e')); } }
      // chispas que suben
      for (let i = 0; i < W * H * 0.007; i++) {
        const x = cx + (R() - 0.5) * W * 0.7 * R(), y = R() * H * 0.88, c = hex(R() < 0.5 ? '#ffe0f6' : '#ff8ae0');
        put(B, x, y, c); if (R() < 0.5) put(B, x, y + 1, hex('#c04ac0'), 0.6);
      }
    },
  };
  const fcache = new Map();
  // el fondo id, de w × h celdas (hecho una vez)
  function fondoImg(id, w, h) {
    const k = id + '|' + w + 'x' + h; let c = fcache.get(k); if (c) return c;
    const B = Buf(w, h); (FONDOS[id] || FONDOS.aurora)(B, rng(seedOf(id)));
    c = done(B); if (fcache.size > 40) fcache.clear(); fcache.set(k, c); return c;
  }
  // pinta el fondo id en el lienzo cv: a su tamaño en pantalla (el del recuadro que lo lleva), en celdas de U px. El
  // lienzo mide un número entero de celdas (algo más que el recuadro: lo que sobra, cortado), así cada píxel es de U px
  function fondo(cv, id) {
    const box = cv.parentElement || cv, W = box.clientWidth, H = box.clientHeight; if (W < 6 || H < 6) return;
    const w = Math.ceil(W / U), h = Math.ceil(H / U);
    if (cv.dataset.k === id + w + 'x' + h) return;
    cv.dataset.k = id + w + 'x' + h; cv.width = w; cv.height = h;
    cv.style.width = w * U + 'px'; cv.style.height = h * U + 'px';
    cv.getContext('2d').drawImage(fondoImg(id, w, h), 0, 0);
  }

  // ---------- Marcos de la foto ----------
  // Los adornos, en celdas, alrededor del aro (de radio exterior ro, centro cx, cy). C: los colores del marco
  const at = (cx, cy, r, a) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  function gem(B, x, y, s, C) { // un rombo de s celdas de radio, con su luz
    for (let dy = -s; dy <= s; dy++) for (let dx = -s; dx <= s; dx++) if (Math.abs(dx) + Math.abs(dy) <= s) put(B, x + dx, y + dy, dx === 0 && dy === 0 && s > 1 ? C[3] : dx + dy < 0 ? C[2] : C[1]);
  }
  function spike(B, cx, cy, a, r0, len, base, C) { // un pincho hacia fuera, en el ángulo a, desde el radio r0
    for (let k = 0; k <= len; k++) {
      const w = base * (1 - k / (len + 0.5)), [px, py] = at(cx, cy, r0 + k, a), tx = Math.cos(a), ty = Math.sin(a);
      for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) if (Math.abs(j) <= w) put(B, px + tx * j, py + ty * j, k >= len - 1 ? C[2] : j < 0 ? C[2] : C[1]);
    }
  }
  function star5(B, x, y, C) { // una estrella de 5 × 5
    const S = ['..#..', '.###.', '#####', '.###.', '.#.#.'];
    S.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') put(B, x - 2 + i, y - 2 + j, j < 2 ? C[3] : C[2]); }));
  }
  const ORN = {
    r0(B, cx, cy, ro, C) { gem(B, ...at(cx, cy, ro - 1, 0).map(Math.round), 2, C); },
    r1(B, cx, cy, ro, C) { gem(B, ...at(cx, cy, ro - 1, 0).map(Math.round), 3, C); },
    r2(B, cx, cy, ro, C) { gem(B, ...at(cx, cy, ro - 1, 0).map(Math.round), 3, C); for (const a of [Math.PI / 2, -Math.PI / 2]) gem(B, ...at(cx, cy, ro - 1, a).map(Math.round), 2, C); },
    r3(B, cx, cy, ro, C) { // una corona arriba y dos gemas a los lados
      const [x, y] = at(cx, cy, ro, 0).map(Math.round);
      // (tres puntas, la del medio más alta, con su bola de brillo, sobre una banda)
      for (const [dx, hh] of [[-4, 4], [0, 6], [4, 4]]) { for (let k = 0; k < hh; k++) for (let j = -1; j <= 1; j++) if (Math.abs(j) <= (hh - k) / hh * 1.6) put(B, x + dx + j, y - k, j < 0 ? C[2] : C[1]); put(B, x + dx, y - hh, C[3]); }
      for (let dx = -5; dx <= 5; dx++) { put(B, x + dx, y, C[2]); put(B, x + dx, y + 1, C[1]); }
      gem(B, x, y + 1, 1, C);
      for (const a of [Math.PI / 2, -Math.PI / 2]) gem(B, ...at(cx, cy, ro - 1, a).map(Math.round), 2, C);
    },
    r4(B, cx, cy, ro, C) { ORN.r3(B, cx, cy, ro, C); for (const a of [0.8, 2.36, -0.8, -2.36]) spike(B, cx, cy, a, ro - 0.5, 4, 1.6, C); },
    grieta(B, cx, cy, ro, C) { // esquirlas que salen del aro, torcidas
      const R0 = rng(7);
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + (R0() - 0.5) * 0.6, len = 3 + Math.floor(R0() * 4); spike(B, cx, cy, a, ro - 0.5, len, 1.2 + R0() * 0.8, C); }
      for (let i = 0; i < 6; i++) { const [x, y] = at(cx, cy, ro + 3 + R0() * 3, R0() * 6.283); put(B, x, y, C[3]); }
    },
    bolas(B, cx, cy, ro, C) { // las siete bolas de dragón alrededor
      const br = Math.max(1.4, ro * 0.15);
      for (let i = 0; i < 7; i++) {
        const [x, y] = at(cx, cy, ro - 0.5, (i / 7) * 6.283);
        disc(B, x, y, br, (dx, dy) => (dx + dy < -br * 0.5 ? C[3] : dx + dy < 0.5 ? C[2] : C[1]));
        put(B, x, y, hex('#c01a10'));
      }
    },
    pinchos(B, cx, cy, ro, C) { for (let i = 0; i < 8; i++) spike(B, cx, cy, (i / 8) * 6.283 + 0.39, ro - 0.5, Math.max(3, Math.round(ro * 0.28)), 2, C); },
    // Enigma (17-12-2026: el premio de los logros secretos): un «?» arriba, en su medallón, y destellos alrededor
    enigma(B, cx, cy, ro, C) {
      const [x, y] = at(cx, cy, ro, 0).map(Math.round);
      disc(B, x + 0.5, y + 0.5, 5.2, (dx, dy, d) => (d > 4.2 ? C[2] : dx + dy < -2 ? C[1] : C[0]));
      const Q = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'];
      Q.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') put(B, x - 2 + i, y - 3 + j, C[3]); }));
      for (const a of [Math.PI / 2, -Math.PI / 2]) gem(B, ...at(cx, cy, ro - 1, a).map(Math.round), 2, C);
      const R0 = rng(11);
      for (let i = 0; i < 8; i++) {
        const [sx, sy] = at(cx, cy, ro + 2 + R0() * 3, 0.5 + (i / 8) * 5.3);
        put(B, sx, sy, C[3]); if (i % 2 === 0) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(B, sx + dx, sy + dy, C[2], 0.7);
      }
    },
    laurel(B, cx, cy, ro, C) { // hojas de laurel por abajo, a los dos lados, y una estrella arriba
      // (cada hoja, un óvalo de 2 × 4 celdas inclinado hacia arriba, por fuera del aro, alternando un poco hacia dentro y
      // hacia fuera; de abajo a la mitad de cada lado)
      const L = [hex('#3a5a0c'), hex('#7aa424'), hex('#b8d850'), hex('#efffb0')], n = Math.max(4, Math.round(ro * 0.36));
      for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
        const a = Math.PI + side * (0.3 + (i / (n - 1)) * 1.45), r = ro + 1.6 + (i % 2) * 0.8, [x, y] = at(cx, cy, r, a);
        const ux = Math.cos(a) * -side, uy = Math.sin(a) * -side; // a lo largo del aro, hacia arriba
        for (let k = -2; k <= 2; k++) for (let j = -1; j <= 1; j++) {
          if (Math.abs(k) === 2 && j) continue;
          const px = x + ux * k + Math.sin(a) * j * 0.8, py = y + uy * k - Math.cos(a) * j * 0.8;
          put(B, px, py, k < 0 ? L[2] : j > 0 ? L[0] : L[1]);
        }
      }
      star5(B, ...at(cx, cy, ro + 1, 0).map(Math.round), C);
    },
  };
  // un contorno oscuro de una celda alrededor de lo pintado (y por dentro, contra la foto)
  function outline(B, col, a) {
    const add = [];
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
      if (alphaAt(B, x, y)) continue;
      if (alphaAt(B, x + 1, y) > 120 || alphaAt(B, x - 1, y) > 120 || alphaAt(B, x, y + 1) > 120 || alphaAt(B, x, y - 1) > 120) add.push([x, y]);
    }
    for (const [x, y] of add) put(B, x, y, col, a);
  }
  const mcache = new Map();
  // el marco id para una foto de R celdas de radio: un lienzo de N × N celdas (N = 2 · (R + el margen de los adornos))
  function marcoImg(id, R, small) {
    const k = id + '|' + R + '|' + (small ? 1 : 0); let c = mcache.get(k); if (c) return c;
    const M = SS.PF_MARCOS.find((m) => m.id === id) || SS.PF_MARCOS[0], C = M.c.map(hex);
    const m = small ? 0 : Math.ceil(R * 0.32) + 3, N = 2 * (R + m), cx = N / 2, cy = N / 2;
    const T = small ? 1 : Math.max(2, Math.round(R / 6)), ri = R - 1, ro = R - 1 + T;
    const B = Buf(N, N);
    // el aro, a franjas (sin tramado, que en un aro tan fino se ve sucio): su tono según de cara a la luz que esté (claro
    // arriba a la izquierda, oscuro abajo a la derecha), la franja de dentro un tono más clara y la de fuera, uno más
    // oscura; y un brillo corto arriba a la izquierda, en la del medio
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d < ri || d >= ro) continue;
      const l = -(dx * LX + dy * LY) / d, row = Math.floor(d - ri); // l: 1 de cara a la luz, -1 al revés
      let lv = l > 0.38 ? 2 : l < -0.38 ? 0 : 1;
      if (T > 1 && row === 0 && l > -0.5) lv++;
      if (T > 2 && row === T - 1) lv--;
      let c = C[clamp(lv, 0, 2)];
      if (l > 0.9 && (T < 3 || row === 1)) c = C[3];
      put(B, x, y, c, M.glass ? 0.62 : 1);
    }
    if (!small && M.orn && ORN[M.orn]) ORN[M.orn](B, cx, cy, ro, C);
    // contorno: fuera, alrededor de todo (no en el de la píldora, que va dentro del círculo), y dentro, contra la foto
    const dark = mixc(C[0], [6, 4, 20], 0.55);
    if (small) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d >= ri - 1 && d < ri) put(B, x, y, dark, 0.55); } }
    else outline(B, dark, 0.92);
    c = done(B); c._m = m; mcache.set(k, c); return c;
  }
  // pinta el marco id en el lienzo cv, alrededor de una foto de diámetro D px (en celdas de u px: U, o 2 en la
  // píldora). El lienzo se coloca centrado en la foto (lo hace el CSS: .pf-mc)
  function marco(cv, id, D, small, u = U) {
    const R = Math.max(4, Math.round(D / 2 / u)), img = marcoImg(id, R, small), N = img.width;
    const k = id + '|' + R + '|' + u + (small ? 's' : '');
    if (cv.dataset.k === k) return;
    cv.dataset.k = k; cv.width = N; cv.height = N;
    cv.style.width = cv.style.height = N * u + 'px';
    const g = cv.getContext('2d'); g.clearRect(0, 0, N, N); g.drawImage(img, 0, 0);
  }

  // ---------- Banners de la píldora (provisionales) ----------
  // (lo de encima, suave y repartido por toda la píldora: el nombre va encima y no debe taparlo nada grande)
  const BFX = {
    estrellas(B, R) { stars(B, R, Math.round(B.w * B.h * 0.05), 1, P('#ffffff', '#bff5dc', '#cfd8ff')); },
    bandas(B) { for (let y = Math.floor(B.h * 0.55); y < B.h; y += 2) for (let x = 0; x < B.w; x++) put(B, x, y, hex('#ffb060'), 0.16 + 0.3 * (y / B.h - 0.55)); },
    luna(B, R) { stars(B, R, Math.round(B.w * B.h * 0.045), 1, P('#ffffff', '#cfe0ff', '#fff3c4')); },
    petalos(B, R) { for (let i = 0; i < B.w * B.h * 0.035; i++) { const x = R() * B.w, y = R() * B.h, c = hex(R() < 0.5 ? '#ffb0d0' : '#ff8ab8'); put(B, x, y, c, 0.75); if (R() < 0.6) put(B, x + 1, y, c, 0.5); } },
    llamas(B, R) { for (let x = 0; x < B.w; x++) { const h = B.h * (0.18 + 0.22 * Math.abs(Math.sin(x * 0.45 + R() * 0.3)) * (0.5 + 0.5 * Math.sin(x * 0.13))); for (let y = Math.floor(B.h - h); y < B.h; y++) put(B, x, y, ramp(P('#8a1a08', '#d8460e', '#ff9a2a'), 1 - (y - (B.h - h)) / Math.max(1, h), x, y), 0.6); } },
    olas(B) { for (let x = 0; x < B.w; x++) for (const [yb, c] of [[0.55, '#1f7aa0'], [0.82, '#2fa0c0']]) { const y = Math.round(B.h * yb + Math.sin(x * 0.5) * 1.2); put(B, x, y, hex(c), 0.7); put(B, x, y + 1, hex('#0a3a5e'), 0.5); } },
  };
  const bcache = new Map();
  // el banner id para una píldora de w × h px (en celdas de U px): la data URL de su imagen (null: Cristal, sin nada)
  function banner(id, w, h) {
    const Bn = SS.PF_BANNERS.find((b) => b.id === id); if (!Bn || (!Bn.g && !Bn.img) || !(w >= 3 && h >= 3)) return null;
    if (Bn.img) return Bn.img;
    const cw = Math.ceil(w / U), ch = Math.ceil(h / U), k = id + '|' + cw + 'x' + ch; let u = bcache.get(k); if (u) return u;
    const B = Buf(cw, ch), G = Bn.g.map(hex), R = rng(seedOf(id));
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) put(B, x, y, ramp(G, x / Math.max(1, cw - 1), x, y));
    if (BFX[Bn.fx]) BFX[Bn.fx](B, R);
    // (una sombra por encima de todo, algo más fuerte a la izquierda, detrás de la foto: para que el nombre se lea)
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) put(B, x, y, [6, 4, 20], 0.16 + 0.14 * Math.max(0, 1 - x / (cw * 0.5)));
    u = done(B).toDataURL('image/png'); if (bcache.size > 40) bcache.clear(); bcache.set(k, u); return u;
  }

  SS.Perfil = { U, fondo, fondoImg, marco, banner, FONDOS };
})();
