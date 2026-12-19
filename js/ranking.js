/* Anime Survivor — los dibujos del Ranking (18-12-2026; la pantalla, en js/ui.js: SCREENS.records)
   Sergio: «Vamos a cambiar la ventana de récords. Nuevo nombre: Ranking», con la captura de otro juego como referencia
   de cómo se organiza y cómo se ve, cambiando lo de allí por lo nuestro: en lugar de su jefe, Shenlong, rodeado de las
   bolas de dragón; los colores, el verde del propio Shenlong y el mármol y el oro de la Arena Final; y todo en Pixel
   Glass. Aquí, en pixel art hecho con código, a celdas de 3 px (SS.PG.U), con el tramado y la luz de Pixel Glass (de
   arriba a la izquierda) y un contorno oscuro alrededor de cada cosa:
   - SS.Ranking.banner(el): la cabecera (.rk-ban): un cielo esmeralda de noche con estrellas y rayos de luz, el templo de
     mármol y oro (columnas a los lados, el estrado en escalera) entre nubes, y en medio Shenlong dentro de un aro
     dorado, con las siete bolas dando vueltas a su alrededor (por detrás y por delante de él). Se rehace sola al
     cambiar de tamaño (ResizeObserver); las bolas se mueven solo mientras se ve (a 30 fotogramas por segundo).
   - SS.Ranking.cielo(w, h): el fondo de los podios, el mismo cielo con estrellas (data URL de w × h px).
   - SS.Ranking.insignia(n): la insignia redonda del puesto n (oro, plata, bronce y, del 4.º en adelante, piedra), SVG.
   - SS.Ranking.corona(): la corona del primero; SS.Ranking.aro(): el aro dorado detrás de él (SVG). */
(function () {
  'use strict';
  const SS = window.SS;
  const U = (SS.PG && SS.PG.U) || 3;
  const bay = SS.PG ? SS.PG.bay : () => 0.5;
  const LX = -0.62, LY = -0.785; // la luz, la de Pixel Glass
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const P = (...l) => l.map(hex);

  // ---------- colores ----------
  // el cielo, de arriba abajo: el verde de Shenlong de noche (sus verdes, #346a3d … #66a747, oscurecidos)
  const CIELO = P('#030d0a', '#05150f', '#081f17', '#0c2a1f', '#113627', '#174330', '#1f523a', '#2a6347');
  // el mármol y el oro de la Arena Final (su suelo, #fbead9; el oro de Shenlong, #d0a55f / #ecc772 / #fae987)
  const MARMOL = P('#fffaf2', '#fbead9', '#efd9c2', '#dcc0a3', '#b99a7c');
  const ORO = P('#fff6c0', '#fae987', '#ecc772', '#d0a55f', '#9a6c2a');
  const OSC = hex('#140c06'); // contornos
  const JADE = hex('#3fd17a'), CREMA = hex('#fff3c4');

  // ---------- un lienzo de celdas ----------
  function Buf(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h);
    return { c, g, im, d: im.data, w, h };
  }
  function put(B, x, y, rgb, a = 1) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= B.w || y >= B.h || a <= 0) return;
    const i = (y * B.w + x) * 4, d = B.d;
    if (a >= 1) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; return; }
    const o = d[i + 3] / 255, A = a + o * (1 - a);
    for (let k = 0; k < 3; k++) d[i + k] = (rgb[k] * a + d[i + k] * o * (1 - a)) / A;
    d[i + 3] = A * 255;
  }
  const done = (B) => { B.g.putImageData(B.im, 0, 0); return B.c; };
  // el color de la escala L en t (0-1), tramado (Bayer) entre sus dos tonos más cercanos
  function ramp(L, t, x, y) { const f = clamp(t, 0, 1) * (L.length - 1), i = Math.floor(f); return L[Math.min(L.length - 1, i + (f - i > bay(x, y) ? 1 : 0))]; }
  // una transparencia tramada: a (0-1) en 5 escalones
  const dith = (a, x, y) => Math.floor(clamp(a, 0, 1) * 5 + bay(x, y)) / 5;

  // Un «sprite» de celdas (x, y → color): se dibuja entero y luego se estampa con su contorno, apagado (fade: hacia el
  // color del cielo, de lejos) si hace falta
  function Spr() { return new Map(); }
  const key = (x, y) => (x & 0xffff) | ((y & 0xffff) << 16);
  const sset = (S, x, y, c) => S.set(key(x | 0, y | 0), [x | 0, y | 0, c]);
  function stamp(B, S, o = {}) {
    const fade = o.fade || 0, tint = o.tint || CIELO[4], ol = o.outline === undefined ? 0.85 : o.outline;
    if (ol > 0) {
      const add = new Map();
      for (const [, [x, y]] of S) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!S.has(key(x + a, y + b))) add.set(key(x + a, y + b), [x + a, y + b]);
      for (const [, [x, y]] of add) put(B, x, y, mixc(OSC, tint, fade * 0.6), ol * (1 - fade * 0.4));
    }
    for (const [, [x, y, c]] of S) put(B, x, y, fade ? mixc(c, tint, fade) : c, o.alpha || 1);
  }

  // ---------- el cielo (cabecera y podios) ----------
  function sky(B, top, R, o = {}) {
    const h = B.h * (o.k || 1);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) put(B, x, y, ramp(top, (y + 0.5) / h, x, y));
    // estrellas: puntos y, unas pocas, cruces de luz
    const n = Math.round(B.w * B.h * (o.stars || 0.012)), cols = P('#fbead9', '#fae987', '#bff5dc', '#ffffff');
    for (let i = 0; i < n; i++) {
      const x = Math.floor(R() * B.w), y = Math.floor(R() * B.h * (o.starH || 0.8)), c = cols[Math.floor(R() * cols.length)];
      const a = 0.35 + R() * 0.6;
      put(B, x, y, c, a);
      if (R() < 0.12) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(B, x + dx, y + dy, c, a * 0.45); put(B, x, y, [255, 255, 255], 1); }
    }
  }
  // el resplandor de jade detrás de Shenlong, con el centro crema, y los rayos de luz que salen de él hacia arriba
  function glow(B, cx, cy, Rg) {
    for (let y = Math.max(0, Math.floor(cy - Rg)); y < Math.min(B.h, cy + Rg); y++) for (let x = Math.max(0, Math.floor(cx - Rg * 1.5)); x < Math.min(B.w, cx + Rg * 1.5); x++) {
      const d = Math.hypot((x + 0.5 - cx) / 1.5, y + 0.5 - cy) / Rg; if (d >= 1) continue;
      const a = dith((1 - d) * (1 - d) * 0.62, x, y); if (a > 0) put(B, x, y, JADE, a * 0.7);
      if (d < 0.42) { const b = dith((1 - d / 0.42) * 0.42, x, y); if (b > 0) put(B, x, y, CREMA, b * 0.6); }
    }
    const L = Math.hypot(B.w, B.h);
    for (const ang of [-162, -141, -119, -99, -81, -61, -39, -18]) {
      const t = (ang * Math.PI) / 180, w = 0.035;
      for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy); if (r < Rg * 0.5 || r > L) continue;
        let da = Math.atan2(dy, dx) - t; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) > w) continue;
        const a = 0.16 * (1 - Math.abs(da) / w) * Math.max(0, 1 - r / (Rg * 4.2));
        if (bay(x, y) < a * 2.2) put(B, x, y, CREMA, 0.32);
      }
    }
  }

  // ---------- el templo ----------
  // una columna de mármol: fuste acanalado (claro a la izquierda, sombra a la derecha) y capitel y basa de oro. broken:
  // rota por arriba, sin capitel (la altura de cada celda de arriba, un poco al azar)
  function columna(S, x0, top, w, bot, R, broken) {
    const sh = (i) => (i === 0 ? MARMOL[0] : i === w - 1 ? MARMOL[3] : i === w - 2 ? MARMOL[2] : i % 2 ? MARMOL[1] : MARMOL[2]);
    if (broken) {
      for (let i = 0; i < w; i++) { const t = top + Math.floor(R() * 3); for (let y = t; y <= bot; y++) sset(S, x0 + i, y, y === t ? MARMOL[0] : sh(i)); }
      return;
    }
    // capitel: tres filas de oro, la de arriba más ancha
    for (let x = x0 - 2; x < x0 + w + 2; x++) sset(S, x, top, x < x0 + 1 ? ORO[0] : x > x0 + w - 1 ? ORO[3] : ORO[1]);
    for (let x = x0 - 1; x < x0 + w + 1; x++) sset(S, x, top + 1, x < x0 + 1 ? ORO[1] : x > x0 + w - 2 ? ORO[3] : ORO[2]);
    for (let x = x0; x < x0 + w; x++) sset(S, x, top + 2, x === x0 ? ORO[2] : ORO[3]);
    for (let i = 0; i < w; i++) for (let y = top + 3; y <= bot; y++) sset(S, x0 + i, y, sh(i));
    // una banda de oro a media altura en las grandes
    if (bot - top > 22) { const yb = top + Math.round((bot - top) * 0.62); for (let i = 0; i < w; i++) sset(S, x0 + i, yb, i === 0 ? ORO[1] : i === w - 1 ? ORO[3] : ORO[2]); }
  }
  // el estrado: escalones de mármol con el canto de oro, cada uno más ancho que el de encima
  function estrado(S, cx, y0, hw0, n, paso, alto) {
    for (let k = 0; k < n; k++) {
      const hw = hw0 + k * paso, y = y0 + k * alto;
      for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
        const u = (x - (cx - hw)) / (2 * hw);
        sset(S, x, y, u < 0.18 ? ORO[0] : u > 0.85 ? ORO[3] : ORO[1]);
        for (let j = 1; j < alto; j++) sset(S, x, y + j, j === 1 ? (u > 0.85 ? MARMOL[2] : MARMOL[0]) : u > 0.85 ? MARMOL[3] : MARMOL[1]);
      }
    }
  }
  // nubes: bolas que se pisan, más grandes donde la línea de nubes se hincha (una onda lenta). Se pintan de la de más
  // arriba a la de más abajo: cada una tapa a las de detrás, con su canto de abajo a la derecha en sombra (el pliegue
  // entre una y otra) y el de arriba a la izquierda, con luz; lo de debajo de cada una, relleno hasta abajo
  function nubes(S, w, base, bot, R, rmin, rmax, seedX) {
    const L = []; let x = seedX - rmax; const ph = R() * 10;
    while (x < w + rmax) {
      const n = 0.5 + 0.5 * Math.sin(x * 0.045 + ph);
      const r = rmin + (rmax - rmin) * (0.25 + 0.75 * n) * (0.85 + R() * 0.3);
      L.push([x, base - r * 0.3 + (R() - 0.5) * 2.5, r]);
      x += r * (0.9 + R() * 0.5);
    }
    L.sort((a, b) => a[1] - b[1]);
    for (const [px, cy, r] of L) for (let y = Math.floor(cy - r); y <= bot; y++) for (let xx = Math.floor(px - r); xx <= px + r; xx++) {
      const dx = xx + 0.5 - px, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
      if (d > r && !(y > cy && Math.abs(dx) <= r)) continue;
      const l = d > 0.01 ? -(dx * LX + dy * LY) / d : 0;
      let c;
      if (d <= r && d > r - 1.2 && y <= cy + r * 0.2) c = l > 0.2 ? MARMOL[0] : l < -0.35 ? MARMOL[3] : MARMOL[1];
      else if (y > cy + r * 0.45) c = MARMOL[2];
      else c = d <= r && l > 0.55 && d > r * 0.55 ? MARMOL[0] : MARMOL[1];
      sset(S, xx, y, c);
    }
  }
  // el aro dorado, de grosor th celdas, con su contorno por dentro y por fuera, y rombos en los lados y abajo
  function aroEn(S, cx, cy, R, th, rombos) {
    for (let y = Math.floor(cy - R - 1); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R - 1); x <= cx + R + 1; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); if (d >= R || d < R - th) continue;
      const l = -(dx * LX + dy * LY) / d, row = Math.floor(R - d); // row 0: el canto de fuera
      let lv = l > 0.55 ? 0 : l > 0.05 ? 1 : l > -0.5 ? 2 : 3;
      if (row === th - 1 && lv < 3) lv++; // (la fila de dentro, un tono más oscura)
      if (row === 0 && l > 0.8) lv = 0;
      sset(S, x, y, ORO[lv]);
    }
    if (!rombos) return;
    const r = Math.max(2, Math.round(R / 7));
    for (const [ax, ay] of [[-1, 0], [1, 0], [0, 1]]) {
      const px = Math.round(cx + ax * (R - th / 2) - 0.5), py = Math.round(cy + ay * (R - th / 2) - 0.5);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (Math.abs(x) + Math.abs(y) > r) continue;
        sset(S, px + x, py + y, x + y < 0 ? ORO[0] : x + y === 0 ? ORO[1] : ORO[3]);
      }
    }
  }

  // ---------- la cabecera ----------
  // dónde va cada cosa, en celdas, para un lienzo de cw × ch (lo usan el dibujo y las bolas)
  function plan(cw, ch) {
    const R = Math.max(9, Math.round(ch * 0.42)); // el radio del aro
    const cx = Math.round(cw / 2), cy = Math.round(ch * 0.45);
    return { R, cx, cy, th: R >= 16 ? 3 : 2 };
  }
  function escena(cw, ch) {
    const B = Buf(cw, ch), R = rng(0x5e7a11), L = plan(cw, ch);
    sky(B, CIELO, R, { stars: 0.014, starH: 0.75 });
    glow(B, L.cx, L.cy, L.R * 2.1);
    // las columnas, de las de lejos (pequeñas, rotas y apagadas hacia el cielo) a las de cerca; a los dos lados del
    // aro, cada lado algo distinto (no en espejo)
    const bot = ch - 1, k = ch / 52;
    const cols = [
      // [x (de 0 a 1), arriba (de 0 a 1), ancho, apagada, rota]
      [0.035, 0.52, 4, 0.55, true], [0.135, 0.58, 4, 0.6, true], [0.25, 0.46, 5, 0.5, true], [0.745, 0.54, 4, 0.58, true], [0.86, 0.44, 5, 0.52, true], [0.97, 0.6, 4, 0.6, true],
      [0.075, 0.3, 6, 0.32, false], [0.915, 0.26, 6, 0.32, false], [0.195, 0.16, 8, 0.14, false], [0.8, 0.18, 8, 0.14, false],
      [0.315, 0.02, 10, 0, false], [0.672, 0.05, 10, 0, false],
    ];
    for (const [fx, ft, w0, fade, broken] of cols) {
      const S = Spr(), w = Math.max(3, Math.round(w0 * Math.min(1.2, Math.max(0.6, k))));
      columna(S, Math.round(fx * cw - w / 2), Math.round(ft * ch), w, bot, R, broken);
      stamp(B, S, { fade, outline: 0.8 });
    }
    // las nubes de atrás, apagadas hacia el cielo, y las de delante, que tapan los pies de las columnas
    const Nb = Spr(); nubes(Nb, cw, Math.round(ch * 0.9), bot, R, 5 * k, 12 * k, -3); stamp(B, Nb, { fade: 0.38, tint: hex('#2f7a5a'), outline: 0.35 });
    const Nf = Spr(); nubes(Nf, cw, Math.round(ch * 1.06), bot, R, 5 * k, 11 * k, 4); stamp(B, Nf, { outline: 0.45 });
    // el estrado en escalera, sobre las nubes, y encima el aro
    const est = Math.max(2, Math.round(L.R * 0.12));
    const E = Spr(); estrado(E, L.cx, L.cy + L.R - 1, L.R * 0.55, 3, Math.max(3, Math.round(L.R * 0.3)), est); stamp(B, E, { outline: 0.9 });
    const A = Spr(); aroEn(A, L.cx, L.cy, L.R, L.th, true); stamp(B, A, { outline: 0.9 });
    return { c: done(B), L };
  }

  // Shenlong: su icono (128 px), ampliado sin suavizar al doble y reducido con suavizado a su tamaño (nítido). (En la
  // Navidad, con su gorro: js/eventos/navidad.js, que se carga después; por eso se pide la primera vez que hace falta)
  let shlImg = null;
  function shenlong(cv, px) {
    if (!shlImg) { shlImg = new Image(); shlImg.src = (SS.Evento && SS.Evento.iconoShenlong) || 'assets/bosses/shenron-icono.png'; }
    const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(1, Math.round(px * dpr));
    const go = () => {
      if (cv.width !== W) { cv.width = cv.height = W; }
      const up = document.createElement('canvas'), n = Math.max(1, Math.ceil(W / 128));
      up.width = up.height = 128 * n; const u = up.getContext('2d'); u.imageSmoothingEnabled = false; u.drawImage(shlImg, 0, 0, up.width, up.height);
      const g = cv.getContext('2d'); g.clearRect(0, 0, W, W); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(up, 0, 0, W, W);
    };
    if (shlImg.complete && shlImg.naturalWidth) go(); else shlImg.addEventListener('load', go, { once: true });
  }

  // las bolas: dan una vuelta cada VUELTA s alrededor de Shenlong (una elipse: por detrás de él, arriba, más pequeñas y
  // apagadas; por delante, abajo, más grandes)
  const VUELTA = 42;
  const vivas = new Set();
  let raf = 0, last = 0;
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function orbita(el, t) {
    const o = el._rk; if (!o) return;
    const a0 = reduce() ? 0.3 : (t / 1000 / VUELTA) * Math.PI * 2;
    o.bolas.forEach((b, i) => {
      const a = a0 + (i * Math.PI * 2) / 7, s = Math.sin(a), sc = 0.7 + 0.3 * ((s + 1) / 2);
      const x = Math.round(o.ox + o.rx * Math.cos(a) - o.bs / 2), y = Math.round(o.oy + o.ry * s - o.bs / 2);
      b.style.transform = `translate(${x}px, ${y}px) scale(${sc.toFixed(3)})`;
      const front = s > -0.05; if (b._f !== front) { b._f = front; b.classList.toggle('atras', !front); }
    });
  }
  function tick(t) {
    raf = 0;
    const scr = document.getElementById('screen');
    const on = scr && !scr.classList.contains('hidden') && scr.classList.contains('scr-rank') && document.visibilityState === 'visible';
    if (!on) { vivas.clear(); return; }
    if (t - last >= 33) { last = t; for (const el of vivas) { if (!el.isConnected) vivas.delete(el); else orbita(el, t); } }
    if (vivas.size && !reduce()) raf = requestAnimationFrame(tick);
  }
  function anima(el) { vivas.add(el); orbita(el, performance.now()); if (!raf && !reduce()) raf = requestAnimationFrame(tick); }

  function construye(el) {
    const w = el.clientWidth, h = el.clientHeight; if (w < 40 || h < 30) return;
    const cw = Math.ceil(w / U), ch = Math.ceil(h / U), k = cw + 'x' + ch;
    const sk = el.querySelector('canvas.rk-sky'), sh = el.querySelector('canvas.rk-shl'), bolas = [...el.querySelectorAll('.rk-bola')];
    if (el._k !== k) {
      el._k = k;
      const E = escena(cw, ch);
      sk.width = cw; sk.height = ch; sk.style.width = cw * U + 'px'; sk.style.height = ch * U + 'px';
      sk.getContext('2d').drawImage(E.c, 0, 0);
      const L = E.L, D = 2 * L.R * U; // el diámetro del aro, en px
      // Shenlong: su dibujo (115 × 99 de 128), dentro del aro (el 84 % de su alto), centrado en él
      const px = Math.round((D * 0.84 * 128) / 99);
      sh.style.width = sh.style.height = px + 'px';
      sh.style.left = Math.round(L.cx * U - px / 2) + 'px'; sh.style.top = Math.round(L.cy * U - px / 2) + 'px';
      shenlong(sh, px);
      const bs = Math.max(14, Math.round(L.R * U * 0.42));
      for (const b of bolas) { b.style.width = b.style.height = bs + 'px'; }
      el._rk = { bolas, bs, ox: L.cx * U, oy: L.cy * U + L.R * U * 0.12, rx: L.R * U * 1.72, ry: L.R * U * 0.46 };
      // las chispas: unas pocas cruces de luz por el cielo, cada una a su ritmo
      const sp = el.querySelector('.rk-sps');
      if (sp) {
        const R = rng(0xc1e10 + cw);
        sp.innerHTML = Array.from({ length: 9 }, (_, i) => {
          let x; do { x = R(); } while (Math.abs(x - 0.5) < 0.12);
          return `<i style="left:${Math.round((x * cw) | 0) * U}px;top:${Math.round(R() * ch * 0.6) * U}px;animation-delay:-${(R() * 2.4).toFixed(2)}s;animation-duration:${(1.8 + R() * 1.6).toFixed(2)}s"></i>`;
        }).join('');
      }
    }
    anima(el);
  }
  function banner(el) {
    if (!el) return;
    if (!el._ro && typeof ResizeObserver !== 'undefined') {
      let t = 0;
      el._ro = new ResizeObserver(() => { clearTimeout(t); if (!el._k) construye(el); else t = setTimeout(() => construye(el), 120); });
      el._ro.observe(el);
    }
    construye(el);
  }

  // ---------- el fondo de los podios ----------
  const ccache = new Map();
  function cielo(w, h) {
    const cw = Math.ceil(w / U), ch = Math.ceil(h / U), k = cw + 'x' + ch; let u = ccache.get(k); if (u) return u;
    const B = Buf(cw, ch), R = rng(0xa11ce + cw * 7 + ch);
    sky(B, P('#06170f', '#0a2219', '#0f2e22', '#153b2c', '#1c4a37', '#255a43', '#2f6a4f'), R, { stars: 0.01, starH: 0.85 });
    // (un resplandor de jade arriba en medio, detrás del primero)
    glowSuave(B, cw / 2, ch * 0.32, ch * 0.75);
    u = done(B).toDataURL('image/png'); if (ccache.size > 24) ccache.clear(); ccache.set(k, u); return u;
  }
  function glowSuave(B, cx, cy, Rg) {
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
      const d = Math.hypot((x + 0.5 - cx) / 1.6, y + 0.5 - cy) / Rg; if (d >= 1) continue;
      const a = dith((1 - d) * (1 - d) * 0.42, x, y); if (a > 0) put(B, x, y, JADE, a * 0.45);
    }
  }

  // ---------- SVG de celdas: la insignia, la corona y el aro ----------
  function runs(list) {
    list.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    let d = '', i = 0;
    while (i < list.length) {
      const x = list[i][0], y = list[i][1]; let n = 1;
      while (i + n < list.length && list[i + n][1] === y && list[i + n][0] === x + n) n++;
      d += `M${x} ${y}h${n}v1h-${n}z`; i += n;
    }
    return d;
  }
  // de un sprite (celdas → color, sin contorno) a un SVG con su contorno de una celda alrededor
  function svgDe(S, cls, ol = 0.92) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [, [x, y]] of S) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const by = new Map(), add = (c, x, y) => { const k = typeof c === 'string' ? c : `rgb(${c.join(',')})`; let l = by.get(k); if (!l) by.set(k, (l = [])); l.push([x - x0 + 1, y - y0 + 1]); };
    const edge = new Map();
    for (const [, [x, y]] of S) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!S.has(key(x + a, y + b))) edge.set(key(x + a, y + b), [x + a, y + b]);
    for (const [, [x, y]] of edge) add(`rgba(20,12,6,${ol})`, x, y);
    for (const [, [x, y, c]] of S) add(c, x, y);
    const W = x1 - x0 + 3, H = y1 - y0 + 3;
    return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" width="${W * U}" height="${H * U}" shape-rendering="crispEdges" aria-hidden="true">${[...by].map(([c, l]) => `<path fill="${c}" d="${runs(l)}"/>`).join('')}</svg>`;
  }
  // la insignia del puesto: un círculo de 11 celdas con la luz de arriba a la izquierda
  const INS = [P('#fff4b8', '#ffd84a', '#e0a61f', '#9a6410'), P('#ffffff', '#e2e7f4', '#aab2c8', '#6b7388'), P('#ffd9b0', '#ec9e5e', '#b8682e', '#74381a'), P('#bdbac8', '#8b8898', '#625f6e', '#3d3b47')];
  const icache = {};
  function insignia(n) {
    const t = n <= 3 ? n - 1 : 3; if (icache[t]) return icache[t];
    const S = Spr(), N = 11, c = N / 2, C = INS[t];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d > c) continue;
      const l = d > 0.01 ? -(dx * LX + dy * LY) / d : 0;
      sset(S, x, y, d > c - 1.15 ? (l > 0.45 ? C[0] : l < -0.35 ? C[3] : C[2]) : d < c - 2.2 ? C[1] : l > 0.2 ? C[0] : C[1]);
    }
    return (icache[t] = svgDe(S, 'rk-ins-c', 0.95));
  }
  // la corona: tres puntas, la banda con gemas (verde de Shenlong en medio, rojas a los lados)
  const CORONA = [
    '0....0....0',
    '00..010..01',
    '011.111.112',
    '11111111112',
    '00000000000',
    '1r11g1g11r2',
    '22222222222',
  ];
  let corC = null;
  function corona() {
    if (corC) return corC;
    const S = Spr(), M = { 0: ORO[0], 1: ORO[1], 2: ORO[3], r: hex('#e0383e'), g: hex('#3fd17a') };
    CORONA.forEach((row, y) => [...row].forEach((ch, x) => { if (M[ch]) sset(S, x, y, M[ch]); }));
    return (corC = svgDe(S, 'rk-cor-c'));
  }
  // el aro del primero: un círculo de D celdas de diámetro, de dos de grosor
  const acache = {};
  function aro(D = 29) {
    if (acache[D]) return acache[D];
    const S = Spr(); aroEn(S, D / 2, D / 2, D / 2, 2, false);
    return (acache[D] = svgDe(S, 'rk-aro-c', 0.85));
  }

  SS.Ranking = { banner, cielo, insignia, corona, aro };
})();
