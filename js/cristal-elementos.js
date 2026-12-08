/* Anime Survivor — LOS ELEMENTOS DE LOS MUNDOS DE CRISTAL (08-12-2026, por la noche)
   Diseñados de nuevo para cada mapa, a petición (los primeros, que copiaban los de pixel art con su mismo tamaño, no
   gustaron: _retirado/elementos-cristal-primeros/). Cada escenario tiene su propio catálogo (CAT: qué elementos hay,
   su tamaño, su caja de colisión, si se rompen, cuántos salen y dónde) y cada elemento, su dibujo (DRAW), hecho con
   trazos a 4 px por px del juego con una misma luz para todos:
   - la luna arriba a la izquierda (cada forma, más clara por ahí y con un canto de luz), su propia sombra abajo a la
     derecha y, en ese canto, la luz que rebota del escenario (su color de acento: la aurora reflejada);
   - un contorno oscuro suave por fuera (se leen sobre el suelo como los personajes, que llevan el suyo);
   - las formas orgánicas, redondeadas (las copas de los árboles, de bolas sombreadas), las rocas, talladas (cantos
     rodados de caras planas y esquinas redondeadas: la de arriba con luz, la del lado en sombra), y los cristales, con
     sus facetas;
   - lo que da luz (faroles, setas, cristales, pantallas, braseros, ventanas, runas), con su halo y, debajo, su luz en
     el suelo.
   Cada dibujo tiene variantes (n) con una semilla fija (siempre sale igual). js/terrain.js los reparte con su
   generador de siempre (los mismos huecos y reglas) pero con este catálogo cuando el estilo de los mapas es «Cristal»;
   en «Pixel art», los de antes. En el Coliseo, los del borde de la arena (pórtico, braseros, estatuas y estandartes) y el
   emblema del centro llevan los nombres que busca su generador. */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  const CR = SS.Cristal, PX = SS.PX;
  const { rgba, mix, lift, hex } = CR;
  const TAU = Math.PI * 2;
  const PS = 4; // px del dibujo por px del juego
  const PAD = 14; // margen alrededor de cada elemento (px del juego), para su luz
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const strHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const C3 = (a, b, c) => ({ hi: hex(a), mid: hex(b), lo: hex(c) });
  const P2 = () => new Path2D();
  const poly = (pts) => { const p = P2(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
  const ell = (cx, cy, rx, ry, rot = 0) => { const p = P2(); p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); return p; };
  const rrect = (x, y, w, h, r) => { const p = P2(); p.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); return p; };

  // ================= PALETAS DE LOS ELEMENTOS =================
  const PAL = {
    bosque: { acc: hex('#7fe3c4'), bark: C3('#86664c', '#4a3526', '#1d130c'), leaf: C3('#7ae8bc', '#23806a', '#0b3530'), stone: C3('#9aaaa8', '#4f5d5e', '#1c2526'),
      moss: C3('#8be39a', '#2f8a52', '#103d1f'), stem: C3('#f2ead6', '#b8a888', '#5a4c38'), warm: hex('#ffe3a0'), cool: hex('#8fe6ff'), petal: [hex('#a8f0ff'), hex('#d6b6ff'), hex('#ffffff')] },
    marineford: { acc: hex('#9cc8ff'), stone: C3('#b8c4d8', '#66748e', '#242d40'), snow: C3('#ffffff', '#e4eef8', '#9fb4cc'), ice: C3('#f0fbff', '#8fd0f4', '#2a6694'),
      iron: C3('#98a4b4', '#3c4654', '#11151b'), wood: C3('#b48c62', '#6e4c30', '#2c1c10'), warm: hex('#ffd58a'), rope: C3('#e8d4a8', '#a88c5c', '#4a3a20') },
    namek: { acc: hex('#6ff0d8'), bark: C3('#e2d4b4', '#a08a6a', '#4a3c2a'), leaf: C3('#9cf6ff', '#2aa6c6', '#0b4462'), earth: C3('#f4b076', '#ac6230', '#45200e'),
      moss: C3('#9ff8e0', '#2fb894', '#0d5444'), pod: C3('#f6fff6', '#bcdcc4', '#587866'), crystal: C3('#e0fff8', '#5fe8cc', '#0f6e60'), warm: hex('#ffc070'), fruit: hex('#ffa45a') },
    shibuya: { acc: hex('#6fd5ff'), concrete: C3('#c2c0d0', '#72708a', '#2a2938'), metal: C3('#d0d6e2', '#5c6678', '#1a1e26'), dark: C3('#555868', '#262833', '#0b0c11'),
      pink: hex('#ff5fb0'), cyan: hex('#4fd8ff'), amber: hex('#ffc25a'), red: hex('#ff4a5a'), green: hex('#5aff9a'), white: hex('#f4f8ff') },
    palacio: { acc: hex('#b48cff'), stone: C3('#a898cc', '#5a4884', '#1d1433'), gold: C3('#ffeab0', '#d6a654', '#6a4818'), amethyst: C3('#f4e0ff', '#a872f2', '#381274'),
      flame: hex('#c48cff'), eye: hex('#7fe3ff'), steel: C3('#eef2fa', '#9aa4bc', '#3a4054') },
    continente: { acc: hex('#c4ff6a'), stem: C3('#f6eedc', '#bcac8c', '#4e4232'), capA: C3('#ffbcae', '#e2554a', '#661818'), capB: C3('#b0fff6', '#2ec4c0', '#0d4a58'),
      plant: C3('#a6dc70', '#3e8a2a', '#143812'), bone: C3('#f8f0de', '#c4b28e', '#584a34'), egg: C3('#eeffd8', '#a2d86e', '#36662a'), lime: hex('#c4ff6a'), coral: hex('#ff8a7a'), cyan: hex('#7ff0ff'), root: C3('#8a6a4a', '#4a3424', '#1c120a') },
    coliseo: { acc: hex('#ffcf6a'), sand: C3('#f4d0a6', '#b8804e', '#4c2c18'), bronze: C3('#ffdca6', '#c4863e', '#56320e'), steel: C3('#f0f4fa', '#909cac', '#2c333e'),
      cloth: C3('#ff8474', '#c43a2e', '#561410'), gold: hex('#ffd27a'), fire: [hex('#ff5a1e'), hex('#ffa63a'), hex('#fff0c0')], dark: C3('#5a4a40', '#2a201a', '#0e0a08') },
  };

  // ================= EL PINCEL =================
  // contorno oscuro suave, por fuera de la forma (se pinta antes que ella: su mitad de dentro queda tapada)
  function outline(g, path, w = 1.7, a = 0.55) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = `rgba(4,6,10,${a})`; g.stroke(path); g.restore(); }
  // Una forma con volumen: su degradado (claro arriba a la izquierda), la luz de la luna, su sombra propia, la luz que
  // rebota del escenario en su canto de abajo a la derecha y un canto de luz arriba. (x, y, w, h): su recuadro
  function vol(g, path, x, y, w, h, col, o = {}) {
    if (o.outline !== false) outline(g, path, o.ow, o.oa);
    const gr = g.createLinearGradient(x + w * 0.15, y, x + w * 0.85, y + h);
    gr.addColorStop(0, rgba(col.hi, o.a)); gr.addColorStop(0.48, rgba(col.mid, o.a)); gr.addColorStop(1, rgba(col.lo, o.a));
    g.fillStyle = gr; g.fill(path);
    g.save(); g.clip(path);
    const R = Math.max(w, h);
    let rg = g.createRadialGradient(x + w * 0.3, y + h * 0.16, 0, x + w * 0.3, y + h * 0.16, R * 0.75);
    rg.addColorStop(0, `rgba(255,255,255,${o.light !== undefined ? o.light : 0.2})`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    rg = g.createRadialGradient(x + w * 0.88, y + h * 0.95, 0, x + w * 0.88, y + h * 0.95, R * 0.9);
    rg.addColorStop(0, `rgba(0,0,0,${o.shade !== undefined ? o.shade : 0.34})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    if (o.bounce) { const lg = g.createLinearGradient(x, y + h * 0.3, x + w, y + h); lg.addColorStop(0.35, rgba(o.bounce, 0)); lg.addColorStop(1, rgba(o.bounce, o.ba || 0.8)); g.strokeStyle = lg; g.lineWidth = o.bw || 2.4; g.stroke(path); }
    if (o.rim !== false) { const tg = g.createLinearGradient(x, y, x + w * 0.55, y + h * 0.55); tg.addColorStop(0, 'rgba(255,255,255,.6)'); tg.addColorStop(0.55, 'rgba(255,255,255,0)'); g.strokeStyle = tg; g.lineWidth = 1.2; g.stroke(path); }
    g.restore();
  }
  // luz que suma (halo)
  function glow(g, x, y, r, c, a = 0.6, sy = 1) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, sy);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, rgba(c, a)); rg.addColorStop(0.45, rgba(c, a * 0.35)); rg.addColorStop(1, rgba(c, 0));
    g.fillStyle = rg; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  // un punto de luz: núcleo blanco, su color y su halo
  function orb(g, x, y, r, c, halo = 3.2) {
    glow(g, x, y, r * halo, c, 0.55);
    const rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.45, rgba(lift(c, 0.35))); rg.addColorStop(1, rgba(c));
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  // destello de cuatro puntas
  function sparkle(g, x, y, s, c) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(lift(c, 0.5), 0.9); g.lineCap = 'round'; g.lineWidth = 0.5;
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke(); g.restore();
    glow(g, x, y, s * 1.2, c, 0.5);
  }
  // la sombra de contacto, bajo el elemento
  function contact(g, x, by, rw, a = 0.45) {
    const rg = g.createRadialGradient(x, by, 0, x, by, rw); rg.addColorStop(0, `rgba(0,0,0,${a})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, by); g.scale(1, 0.28); g.translate(-x, -by); g.fillStyle = rg; g.fillRect(x - rw, by - rw, 2 * rw, 2 * rw); g.restore();
  }
  // Una copa de bolas sombreadas (follaje): n bolas dentro de una elipse, las de abajo delante; su contorno común, su
  // textura de hojas arriba y la luz del escenario por debajo
  function foliage(g, r, cx, cy, rx, ry, n, col, bounce) {
    const pf = [];
    for (let k = 0; k < n; k++) { const a = r() * TAU, d = Math.sqrt(r()); pf.push([cx + Math.cos(a) * rx * 0.6 * d, cy + Math.sin(a) * ry * 0.52 * d, (rx + ry) * 0.5 * (0.34 + r() * 0.16)]); }
    pf.push([cx, cy - ry * 0.25, (rx + ry) * 0.5 * 0.5]);
    pf.sort((a, b) => a[1] - b[1]);
    g.save(); g.lineWidth = 1.9; g.strokeStyle = 'rgba(4,6,10,.55)'; for (const [x, y, rr] of pf) { g.beginPath(); g.arc(x, y, rr, 0, TAU); g.stroke(); } g.restore();
    for (const [x, y, rr] of pf) {
      const rg = g.createRadialGradient(x - rr * 0.38, y - rr * 0.45, rr * 0.05, x, y, rr * 1.25);
      rg.addColorStop(0, rgba(lift(col.hi, 0.1))); rg.addColorStop(0.45, rgba(col.mid)); rg.addColorStop(1, rgba(col.lo));
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 0.7; g.lineCap = 'round';
      for (let q = 0; q < 4; q++) { const a = -2.6 + q * 0.42 + r() * 0.15; g.beginPath(); g.arc(x + Math.cos(a) * rr * 0.72, y + Math.sin(a) * rr * 0.72, rr * 0.2, a - 1.2, a + 0.6); g.stroke(); }
      if (bounce) { g.strokeStyle = rgba(bounce, 0.55); g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, rr - 0.6, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    }
    return pf;
  }
  // Un cristal tallado: dos facetas (la de la luz, clara; la otra, oscura), su luz por dentro, sus aristas y un brillo
  function crystal(g, x, by, bw, L, a, col, gc) {
    g.save(); g.translate(x, by); g.rotate(a);
    const hw = bw / 2, tip = -L - bw * 0.95, rx = -bw * 0.08;
    const out = poly([[-hw, 0], [-hw, -L], [0, tip], [hw, -L], [hw, 0]]);
    g.save(); g.shadowColor = rgba(gc, 0.9); g.shadowBlur = 7 * PS; g.fillStyle = rgba(gc, 0.3); g.fill(out); g.restore();
    outline(g, out, 1.5, 0.5);
    let gr = g.createLinearGradient(0, 0, 0, tip); gr.addColorStop(0, rgba(col.mid, 0.92)); gr.addColorStop(1, rgba(lift(col.hi, 0.15), 0.95));
    g.fillStyle = gr; g.fill(poly([[-hw, 0], [-hw, -L], [0, tip], [rx, -L * 0.15], [rx, 0]]));
    gr = g.createLinearGradient(0, 0, 0, tip); gr.addColorStop(0, rgba(col.lo, 0.95)); gr.addColorStop(1, rgba(col.mid, 0.95));
    g.fillStyle = gr; g.fill(poly([[rx, 0], [rx, -L * 0.15], [0, tip], [hw, -L], [hw, 0]]));
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(poly([[-hw, -L], [0, tip], [-hw * 0.2, -L * 0.98]]));
    g.save(); g.clip(out); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(0, -L * 0.5, 0, 0, -L * 0.5, Math.max(bw, L * 0.6)); rg.addColorStop(0, rgba(gc, 0.45)); rg.addColorStop(1, rgba(gc, 0)); g.fillStyle = rg; g.fillRect(-bw, tip, bw * 2, -tip);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.55; g.lineCap = 'round'; g.beginPath(); g.moveTo(rx, -1); g.lineTo(rx, -L * 0.15); g.lineTo(0, tip + 0.5); g.moveTo(-hw + 0.3, -L); g.lineTo(-0.2, tip + 0.6); g.stroke();
    g.restore();
  }
  // Una caja vista un poco desde arriba y por la derecha: cara de delante, de arriba y del lado
  function box3(g, x, y, w, h, d, col, o = {}) {
    const dx = d * 0.55, dy = -d * 0.5;
    const front = poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), top = poly([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]]), side = poly([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]]);
    const all = poly([[x, y + h], [x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]]);
    outline(g, all, 1.6, o.oa || 0.5);
    vol(g, front, x, y, w, h, col, { outline: false, a: o.a, bounce: o.bounce, light: 0.14 });
    vol(g, top, x, y + dy, w + dx, -dy, { hi: lift(col.hi, 0.15), mid: lift(col.hi, 0.02), lo: col.mid }, { outline: false, a: o.a, rim: false, shade: 0.1 });
    vol(g, side, x + w, y + dy, dx, h, { hi: col.mid, mid: col.lo, lo: lift(col.lo, -0.3) }, { outline: false, a: o.a, rim: false });
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + dx, y + dy); g.stroke();
    return { front, top, side };
  }
  // un cilindro de pie (luz por la izquierda) con su tapa
  function cyl(g, x, yt, yb, rx, col, o = {}) {
    const ry = rx * (o.ry || 0.3), p = P2(); p.moveTo(x - rx, yt); p.lineTo(x - rx, yb); p.ellipse(x, yb, rx, ry, 0, Math.PI, 0, true); p.lineTo(x + rx, yt); p.ellipse(x, yt, rx, ry, 0, 0, Math.PI, true); p.closePath();
    if (o.outline !== false) outline(g, p, 1.5, 0.5);
    const gr = g.createLinearGradient(x - rx, 0, x + rx, 0); gr.addColorStop(0, rgba(col.mid)); gr.addColorStop(0.3, rgba(lift(col.hi, 0.05))); gr.addColorStop(0.7, rgba(col.mid)); gr.addColorStop(1, rgba(col.lo));
    g.fillStyle = gr; g.fill(p);
    if (o.bounce) { g.save(); g.clip(p); g.strokeStyle = rgba(o.bounce, 0.6); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + rx, yt); g.lineTo(x + rx, yb); g.stroke(); g.restore(); }
    if (o.cap !== false) { const t = ell(x, yt, rx, ry); g.fillStyle = rgba(lift(col.hi, 0.12)); g.fill(t); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.5; g.stroke(t); }
    return p;
  }
  // llama: capas en forma de gota (la de fuera, la de en medio y el núcleo), con su resplandor y chispas
  function flame(g, x, by, w, h, cols, r, sp = 4) {
    const drop = (sc, dx) => { const p = P2(); p.moveTo(x - (w / 2) * sc, by); p.bezierCurveTo(x - (w / 2) * sc * 1.1, by - h * sc * 0.5, x + dx - w * 0.12 * sc, by - h * sc * 0.75, x + dx, by - h * sc); p.bezierCurveTo(x + dx + w * 0.18 * sc, by - h * sc * 0.7, x + (w / 2) * sc * 1.1, by - h * sc * 0.45, x + (w / 2) * sc, by); p.quadraticCurveTo(x, by + w * 0.18 * sc, x - (w / 2) * sc, by); p.closePath(); return p; };
    glow(g, x, by - h * 0.45, Math.max(w, h) * 1.1, cols[1], 0.5);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.fillStyle = rgba(cols[0], 0.75); g.fill(drop(1, w * 0.08));
    g.fillStyle = rgba(cols[1], 0.85); g.fill(drop(0.72, -w * 0.05));
    g.fillStyle = rgba(cols[2], 0.95); g.fill(drop(0.42, 0));
    g.restore();
    for (let k = 0; k < sp; k++) orb(g, x + (r() - 0.5) * w, by - h * (1 + r() * 0.5), 0.35 + r() * 0.3, cols[1], 2.5);
  }
  // un polígono de esquinas redondeadas (rad: el radio de sus esquinas)
  function rpoly(pts, rad) {
    const p = P2(), n = pts.length, a0 = pts[n - 1], b0 = pts[0];
    p.moveTo((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; p.arcTo(a[0], a[1], b[0], b[1], rad); }
    p.closePath(); return p;
  }
  // Una roca tallada: un canto rodado de caras planas y esquinas redondeadas (no una cúpula): la cara de arriba, que
  // recibe la luz; la de delante; la del lado derecho, en sombra; la arista que las separa, de luz, y una grieta
  function rock(g, r, x, by, w, h, col, bounce) {
    const j = (s) => (r() - 0.5) * s;
    const pts = [[x - w * 0.45, by], [x - w * 0.5, by - h * (0.36 + j(0.12))], [x - w * (0.34 + j(0.08)), by - h * (0.84 + j(0.1))], [x - w * (0.04 + j(0.1)), by - h],
      [x + w * (0.22 + j(0.08)), by - h * (0.93 + j(0.08))], [x + w * (0.45 + j(0.04)), by - h * (0.58 + j(0.1))], [x + w * 0.5, by - h * 0.2], [x + w * 0.44, by]];
    const p = rpoly(pts, Math.min(w, h) * 0.2);
    vol(g, p, x - w / 2, by - h, w, h, col, { bounce, light: 0.12 });
    const q1 = [x - w * 0.5, by - h * (0.5 + j(0.1))], q2 = [x + w * (0.16 + j(0.08)), by - h * (0.46 + j(0.1))], q3 = [x + w * (0.1 + j(0.06)), by];
    g.save(); g.clip(p);
    // la cara de arriba (luz) y la del lado (sombra)
    let gr = g.createLinearGradient(x - w * 0.2, by - h, x + w * 0.1, by - h * 0.4); gr.addColorStop(0, rgba(lift(col.hi, 0.2), 0.42)); gr.addColorStop(1, rgba(col.hi, 0.06));
    g.fillStyle = gr; g.fill(poly([q1, pts[1], pts[2], pts[3], pts[4], pts[5], q2]));
    gr = g.createLinearGradient(x + w * 0.1, 0, x + w * 0.5, 0); gr.addColorStop(0, 'rgba(0,0,0,.1)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
    g.fillStyle = gr; g.fill(poly([q2, pts[5], [x + w * 0.6, by - h * 0.4], [x + w * 0.6, by + 1], q3]));
    if (bounce) { gr = g.createLinearGradient(0, by - h * 0.5, 0, by); gr.addColorStop(0, rgba(bounce, 0)); gr.addColorStop(1, rgba(bounce, 0.3)); g.fillStyle = gr; g.fill(poly([q2, pts[5], [x + w * 0.6, by - h * 0.4], [x + w * 0.6, by + 1], q3])); }
    // las aristas: de luz la de arriba, oscura la del lado
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(q1[0], q1[1]); g.lineTo(q2[0], q2[1]); g.lineTo(pts[5][0], pts[5][1]); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(q2[0], q2[1] + 0.5); g.lineTo(q3[0], q3[1]); g.stroke();
    // una grieta en la cara de delante
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.55; g.beginPath(); let cx = x - w * (0.1 + r() * 0.15), cy = by - h * 0.44; g.moveTo(cx, cy); for (let k = 0; k < 2; k++) { cx += (r() - 0.5) * w * 0.12; cy += h * 0.17; g.lineTo(cx, cy); } g.stroke();
    g.restore();
    return p;
  }
  // briznas de hierba (con la punta de luz si tip)
  function blades(g, r, x, by, n, spread, hmin, hmax, col, tip) {
    g.save(); g.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const bx = x + (r() - 0.5) * spread, L = hmin + r() * (hmax - hmin), lean = (r() - 0.5) * L * 0.7;
      const gr = g.createLinearGradient(0, by, 0, by - L); gr.addColorStop(0, rgba(col.lo)); gr.addColorStop(1, rgba(col.hi));
      g.strokeStyle = gr; g.lineWidth = 1.1; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + lean * 0.2, by - L * 0.6, bx + lean, by - L); g.stroke();
      if (tip) orb(g, bx + lean, by - L, 0.45, tip, 2.6);
    }
    g.restore();
  }

  // ================= LOS DIBUJOS =================
  // c: { g, w, h, x (centro), by (pies), P (paleta), r (azar fijo), v (variante) }
  const DRAW = {
    // ---------- Bosque de luciérnagas ----------
    arbolLuz(c) {
      const { g, r, P, x, by, v } = c, lean = (v - 1) * 3, tTop = by - 64;
      contact(g, x, by, 26);
      for (const s of [-1, 1, -0.45, 0.5]) { const p = P2(); p.moveTo(x + s * 3, by - 9); p.quadraticCurveTo(x + s * 8, by - 3, x + s * 15, by - 0.4); p.lineTo(x + s * 11, by + 0.6); p.quadraticCurveTo(x + s * 6, by - 1, x + s * 1.5, by - 3); p.closePath(); vol(g, p, x - 15, by - 9, 30, 10, P.bark, { light: 0.1 }); }
      const tr = P2(); tr.moveTo(x - 7.5, by); tr.bezierCurveTo(x - 6.5, by - 24, x - 4.5 + lean, tTop + 18, x - 3.6 + lean, tTop); tr.lineTo(x + 3.6 + lean, tTop); tr.bezierCurveTo(x + 4.6 + lean, tTop + 18, x + 6.5, by - 24, x + 7.5, by); tr.closePath();
      vol(g, tr, x - 8, tTop, 16, by - tTop, P.bark, { bounce: P.acc, ba: 0.55 });
      g.save(); g.clip(tr); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.7; for (const o of [-3, 0.5, 3.5]) { g.beginPath(); g.moveTo(x + o, by - 2); g.bezierCurveTo(x + o + 1, by - 20, x + o * 0.6 + lean, tTop + 22, x + o * 0.5 + lean, tTop + 4); g.stroke(); } g.restore();
      g.lineCap = 'round'; for (const s of [-1, 1]) { g.strokeStyle = rgba(P.bark.mid); g.lineWidth = 3; g.beginPath(); g.moveTo(x + lean, tTop + 10); g.quadraticCurveTo(x + lean + s * 8, tTop + 2, x + lean + s * 16, tTop - 6); g.stroke(); }
      const cx = x + lean, cy = by - 80 - v * 2, pf = foliage(g, r, cx, cy, 39 + v * 2, 30, 11, P.leaf, P.acc);
      // farolillos colgando de la copa y luciérnagas
      const n = 4 + v;
      for (let k = 0; k < n; k++) {
        const px = cx + (k / (n - 1) - 0.5) * 54 + (r() - 0.5) * 6, py = cy + 14 + r() * 8, L = 6 + r() * 10, sw = (r() - 0.5) * 4;
        g.strokeStyle = rgba(lift(P.leaf.lo, 0.2), 0.9); g.lineWidth = 0.6; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + sw, py + L * 0.6, px + sw * 0.6, py + L); g.stroke();
        const lc = k % 3 === 1 ? P.cool : P.warm; orb(g, px + sw * 0.6, py + L + 1.4, 1.5, lc, 3.4);
      }
      for (let k = 0; k < 6; k++) { const a = r() * TAU, d = 30 + r() * 18; orb(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 0.45, P.warm, 3); }
      void pf;
    },
    rocaMusgo(c) {
      const { g, r, P, x, by, w, h } = c;
      contact(g, x, by, w * 0.55);
      const rp = rock(g, r, x, by, w * 0.94, h * 0.92, P.stone, P.acc);
      const mp = P2(); mp.moveTo(x - w * 0.42, by - h * 0.42); mp.bezierCurveTo(x - w * 0.38, by - h * 0.95, x + w * 0.05, by - h * 1.05, x + w * 0.18, by - h * 0.92);
      mp.bezierCurveTo(x + w * 0.36, by - h * 0.86, x + w * 0.44, by - h * 0.6, x + w * 0.42, by - h * 0.44);
      for (let k = 0; k <= 6; k++) { const t = 1 - k / 6, xx = x - w * 0.42 + w * 0.84 * t; mp.quadraticCurveTo(xx + w * 0.06, by - h * (0.5 + (k % 2) * 0.1), xx, by - h * (0.42 + (k % 2 ? 0.05 : 0.12))); }
      mp.closePath();
      g.save(); g.clip(rp); vol(g, mp, x - w / 2, by - h, w, h * 0.6, P.moss, { outline: false, light: 0.25 }); g.restore();
      for (let k = 0; k < 5; k++) orb(g, x + (r() - 0.5) * w * 0.6, by - h * (0.65 + r() * 0.25), 0.45, P.acc, 3);
      blades(g, r, x - w * 0.36, by, 5, 6, 3, 6, P.moss, null); blades(g, r, x + w * 0.4, by, 4, 5, 2, 5, P.moss, null);
    },
    setasFarol(c) {
      const { g, r, P, x, by, v } = c, cap = v ? C3('#d6fbff', '#4fd8ff', '#0c4e6e') : C3('#fff0c4', '#ffb24a', '#8a3a10'), lc = v ? P.cool : P.warm;
      glow(g, x, by - 2, 16, lc, 0.35, 0.35);
      for (const [dx, hh, cw] of [[-7, 13, 9], [8, 9, 7], [1, 18, 11]]) {
        const sx = x + dx, st = P2(); st.moveTo(sx - 1.6, by); st.quadraticCurveTo(sx - 1.2, by - hh * 0.5, sx - 0.9, by - hh + 1); st.lineTo(sx + 0.9, by - hh + 1); st.quadraticCurveTo(sx + 1.3, by - hh * 0.5, sx + 1.6, by); st.closePath();
        vol(g, st, sx - 2, by - hh, 4, hh, P.stem, { light: 0.15 });
        const cp = P2(); cp.moveTo(sx - cw / 2, by - hh + 1.5); cp.bezierCurveTo(sx - cw / 2, by - hh - cw * 0.62, sx + cw / 2, by - hh - cw * 0.62, sx + cw / 2, by - hh + 1.5); cp.quadraticCurveTo(sx, by - hh, sx - cw / 2, by - hh + 1.5); cp.closePath();
        g.save(); g.shadowColor = rgba(lc, 0.95); g.shadowBlur = 6 * PS; g.fillStyle = rgba(lc, 0.5); g.fill(cp); g.restore();
        vol(g, cp, sx - cw / 2, by - hh - cw * 0.5, cw, cw * 0.55, cap, { light: 0.35, shade: 0.15 });
        for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(sx + (r() - 0.5) * cw * 0.6, by - hh - cw * (0.1 + r() * 0.25), 0.5 + r() * 0.4, 0, TAU); g.fill(); }
      }
    },
    monolito(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 16);
      const p = poly([[x - 10, by], [x - 12, by - 38], [x - 9, by - 57], [x + 1, by - 61], [x + 10, by - 54], [x + 12, by - 30], [x + 10, by]]);
      vol(g, p, x - 12, by - 61, 24, 61, P.stone, { bounce: P.acc });
      g.save(); g.clip(p); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill(poly([[x + 4, by], [x + 5, by - 30], [x + 1, by - 61], [x + 10, by - 54], [x + 12, by - 30], [x + 10, by]])); g.restore();
      g.save(); g.shadowColor = rgba(P.acc, 0.95); g.shadowBlur = 5 * PS; g.strokeStyle = rgba(lift(P.acc, 0.35), 0.95); g.lineWidth = 1.1; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - 1, by - 46); g.lineTo(x - 1, by - 18); g.moveTo(x + 2.4, by - 51); g.arc(x - 1, by - 51, 3.4, 0, TAU);
      g.moveTo(x - 7, by - 36); g.arc(x - 1, by - 32, 7, -2.4, -0.7); g.moveTo(x + 5, by - 28); g.arc(x - 1, by - 32, 7, 0.7, 2.4); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 0.4; g.stroke(); g.restore();
      const moss = P2(); moss.moveTo(x - 11, by); moss.quadraticCurveTo(x - 12, by - 9, x - 6, by - 8); moss.quadraticCurveTo(x, by - 5, x + 4, by - 9); moss.quadraticCurveTo(x + 10, by - 7, x + 10.5, by); moss.closePath();
      g.save(); g.clip(p); vol(g, moss, x - 12, by - 10, 23, 10, P.moss, { outline: false }); g.restore();
      g.strokeStyle = rgba(P.moss.mid); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 9, by - 6); g.bezierCurveTo(x - 13, by - 20, x - 8, by - 30, x - 11, by - 42); g.stroke();
      for (let k = 0; k < 8; k++) { const t = k / 8, lx = x - 9 - Math.sin(t * 6) * 2.4, ly = by - 6 - t * 36; g.fillStyle = rgba(k % 2 ? P.moss.hi : P.moss.mid); g.beginPath(); g.ellipse(lx, ly, 1.6, 0.9, t * 3, 0, TAU); g.fill(); }
    },
    troncoCaido(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 30);
      const p = P2(); p.moveTo(x - 22, by - 1.5); p.quadraticCurveTo(x - 30, by - 11, x - 22, by - 20); p.lineTo(x + 22, by - 20); p.lineTo(x + 22, by - 1.5); p.closePath();
      vol(g, p, x - 28, by - 20, 50, 19, P.bark, { bounce: P.acc, ba: 0.5 });
      g.save(); g.clip(p); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.6; for (let k = 0; k < 4; k++) { const yy = by - 4 - k * 4.2; g.beginPath(); g.moveTo(x - 26, yy); for (let xx = -26; xx <= 22; xx += 6) g.lineTo(x + xx, yy + Math.sin(xx * 0.5 + k) * 0.8); g.stroke(); } g.restore();
      const end = ell(x + 22, by - 10.8, 5, 9.3); outline(g, end, 1.4); const eg = g.createRadialGradient(x + 22, by - 11, 0, x + 22, by - 11, 9); eg.addColorStop(0, '#f2d4a2'); eg.addColorStop(1, '#8a6440'); g.fillStyle = eg; g.fill(end);
      g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 0.5; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(x + 22, by - 10.8, 5 * k / 4, 9.3 * k / 4, 0, 0, TAU); g.stroke(); }
      glow(g, x + 22, by - 11, 6, P.warm, 0.35);
      const m = P2(); m.moveTo(x - 24, by - 17); for (let xx = -24; xx <= 20; xx += 4) m.lineTo(x + xx, by - 20.8 - (r() * 1.5)); m.lineTo(x + 20, by - 15); for (let xx = 20; xx >= -24; xx -= 4) m.lineTo(x + xx, by - 15.5 + (xx % 8 ? 1.4 : 0)); m.closePath();
      g.save(); g.clip(p); vol(g, m, x - 24, by - 21, 44, 6, P.moss, { outline: false }); g.restore();
      for (const [dx, s] of [[-12, 1], [6, 0.8]]) { const sx = x + dx, sy = by - 20; g.fillStyle = rgba(P.stem.mid); g.fillRect(sx - 0.5, sy - 4 * s, 1, 4 * s); const cp = ell(sx, sy - 4 * s, 3 * s, 1.7 * s); g.fillStyle = rgba(P.cool); g.fill(cp); glow(g, sx, sy - 4 * s, 6, P.cool, 0.45); }
    },
    flores(c) {
      const { g, r, P, w, h } = c;
      blades(g, r, w / 2, h * 0.8, 7, w * 0.8, 2, 5, P.moss, null);
      for (let k = 0; k < 7; k++) {
        const fx = w * (0.1 + r() * 0.8), fy = h * (0.25 + r() * 0.6), col = P.petal[Math.floor(r() * P.petal.length)], pr = 0.9 + r() * 0.5;
        glow(g, fx, fy, 4, col, 0.3);
        g.fillStyle = rgba(col, 0.85); for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU + r(); g.beginPath(); g.ellipse(fx + Math.cos(a) * pr, fy + Math.sin(a) * pr * 0.7, pr * 0.75, pr * 0.5, a, 0, TAU); g.fill(); }
        g.fillStyle = '#fff8d0'; g.beginPath(); g.arc(fx, fy, 0.5, 0, TAU); g.fill();
      }
    },
    hojas(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 9; k++) {
        const lx = w * (0.08 + r() * 0.84), ly = h * (0.2 + r() * 0.6), a = r() * TAU, L = 2.6 + r() * 2.2, col = r() < 0.6 ? P.leaf : P.moss;
        g.save(); g.translate(lx, ly); g.rotate(a); const lf = P2(); lf.moveTo(-L, 0); lf.quadraticCurveTo(0, -L * 0.55, L, 0); lf.quadraticCurveTo(0, L * 0.55, -L, 0); lf.closePath();
        g.fillStyle = rgba(mix(col.mid, col.lo, r()), 0.85); g.fill(lf); g.strokeStyle = rgba(col.hi, 0.4); g.lineWidth = 0.4; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore();
      }
    },
    helecho(c) {
      const { g, r, P, w, h } = c, x = w / 2, by = h * 0.9;
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k / 5 - 0.5) * 2.4, L = h * (0.65 + r() * 0.3), ex = x + Math.cos(a) * L, ey = by + Math.sin(a) * L * 0.8, mx = x + Math.cos(a) * L * 0.5, my = by + Math.sin(a) * L * 0.55 - 3;
        g.strokeStyle = rgba(P.moss.mid); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
        for (let q = 1; q < 7; q++) { const t = q / 7, px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * my + t * t * ey, s = (1 - t) * 3 + 0.8;
          for (const sd of [-1, 1]) { g.strokeStyle = rgba(q % 2 ? P.moss.hi : P.leaf.hi, 0.85); g.lineWidth = 0.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a + sd * 1.2) * s, py + Math.sin(a + sd * 1.2) * s); g.stroke(); } }
        orb(g, ex, ey, 0.5, P.acc, 3);
      }
    },
    // ---------- Puerto helado (Marineford) ----------
    farolPuerto(c) {
      const { g, r, P, x, by } = c;
      glow(g, x, by - 1, 16, P.warm, 0.3, 0.32);
      box3(g, x - 6, by - 7, 11, 7, 5, P.stone);
      const sn = P2(); sn.moveTo(x - 6.5, by - 7); sn.quadraticCurveTo(x - 4, by - 10.5, x + 1, by - 9.8); sn.quadraticCurveTo(x + 6, by - 11, x + 8, by - 9.2); sn.lineTo(x + 7.5, by - 7); sn.closePath(); vol(g, sn, x - 7, by - 11, 15, 4, P.snow, { shade: 0.1, light: 0.3 });
      cyl(g, x, by - 50, by - 9, 1.6, P.iron, { bounce: P.acc });
      for (const yy of [by - 30, by - 47]) { const rr = ell(x, yy, 2.6, 0.9); g.fillStyle = rgba(P.iron.hi); g.fill(rr); }
      g.strokeStyle = rgba(P.iron.mid); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, by - 44); g.quadraticCurveTo(x - 5, by - 46, x - 4, by - 50); g.moveTo(x, by - 44); g.quadraticCurveTo(x + 5, by - 46, x + 4, by - 50); g.stroke();
      glow(g, x, by - 55, 18, P.warm, 0.55);
      const gl = poly([[x - 5, by - 59.5], [x + 5, by - 59.5], [x + 3.6, by - 50.5], [x - 3.6, by - 50.5]]); outline(g, gl, 1.4);
      const lg = g.createRadialGradient(x, by - 55, 0, x, by - 55, 6); lg.addColorStop(0, '#fffbe8'); lg.addColorStop(0.5, rgba(P.warm)); lg.addColorStop(1, rgba(lift(P.warm, -0.4))); g.fillStyle = lg; g.fill(gl);
      g.strokeStyle = rgba(P.iron.lo); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x - 1.6, by - 59.5); g.lineTo(x - 1.2, by - 50.5); g.moveTo(x + 1.6, by - 59.5); g.lineTo(x + 1.2, by - 50.5); g.stroke();
      const roof = poly([[x - 6.5, by - 59.5], [x, by - 64], [x + 6.5, by - 59.5]]); vol(g, roof, x - 7, by - 64, 13, 5, P.iron);
      const rs = P2(); rs.moveTo(x - 6.6, by - 59.8); rs.quadraticCurveTo(x - 3, by - 64.6, x, by - 64.4); rs.quadraticCurveTo(x + 3, by - 64.6, x + 6.6, by - 59.8); rs.quadraticCurveTo(x, by - 61.4, x - 6.6, by - 59.8); rs.closePath(); vol(g, rs, x - 7, by - 65, 14, 5, P.snow, { shade: 0.08, light: 0.35 });
      const bt = rrect(x - 4.4, by - 50.8, 8.8, 1.6, 0.6); g.fillStyle = rgba(P.iron.mid); g.fill(bt);
    },
    cristalHielo(c) {
      const { g, r, P, x, by, v } = c;
      glow(g, x, by - 24, 30, P.ice.mid, 0.3);
      const n = 5;
      for (const k of [0, 4, 1, 3, 2]) { const t = k / (n - 1), cx = x + (t - 0.5) * 26 + (r() - 0.5) * 3, L = 52 * (1 - Math.abs(t - 0.5) * 1.1) * (0.8 + r() * 0.2) - 8, bw = 7 + (1 - Math.abs(t - 0.5)) * 4; crystal(g, cx, by - 4, bw, L, (t - 0.5) * 0.8 + (r() - 0.5) * 0.2, P.ice, P.acc); }
      const sn = P2(); sn.moveTo(x - 20, by); sn.bezierCurveTo(x - 20, by - 7, x - 9, by - 9, x - 2, by - 6.5); sn.bezierCurveTo(x + 6, by - 9, x + 19, by - 7, x + 20, by); sn.closePath(); vol(g, sn, x - 20, by - 9, 40, 9, P.snow, { shade: 0.18, light: 0.3, bounce: P.acc, ba: 0.5 });
      sparkle(g, x - 4 + v * 3, by - 44, 3, P.ice.hi); sparkle(g, x + 9, by - 26, 2, P.ice.hi);
    },
    bloqueHielo(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 20);
      const ice = { hi: P.ice.hi, mid: P.ice.mid, lo: P.ice.lo };
      for (const [bx, byy, s] of [[-18, -14, 16], [0, -13, 15], [-9, -27, 14]]) {
        const f = box3(g, x + bx, by + byy, s, s * 0.88, 6, ice, { a: 0.86, bounce: P.acc });
        g.save(); g.clip(f.front); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x + bx + 2, by + byy + 3); g.lineTo(x + bx + s * 0.6, by + byy + s * 0.7); g.moveTo(x + bx + s * 0.5, by + byy + 2); g.lineTo(x + bx + s * 0.8, by + byy + s * 0.45); g.stroke(); g.restore();
        glow(g, x + bx + s * 0.5, by + byy + s * 0.45, s * 0.6, P.acc, 0.3);
        const sn = P2(); sn.moveTo(x + bx, by + byy); sn.quadraticCurveTo(x + bx + s * 0.3, by + byy - 4.4, x + bx + s * 0.7, by + byy - 3.4); sn.quadraticCurveTo(x + bx + s + 3, by + byy - 4.6, x + bx + s + 3.3, by + byy - 3); sn.lineTo(x + bx + s, by + byy); sn.closePath(); vol(g, sn, x + bx, by + byy - 5, s + 3, 5, P.snow, { outline: false, shade: 0.1, light: 0.3 });
      }
    },
    bolardo(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 9);
      cyl(g, x, by - 11, by - 1, 4.2, P.iron, { bounce: P.acc });
      const cap = P2(); cap.moveTo(x - 6.4, by - 11); cap.quadraticCurveTo(x - 6.6, by - 16.5, x, by - 16.8); cap.quadraticCurveTo(x + 6.6, by - 16.5, x + 6.4, by - 11); cap.quadraticCurveTo(x, by - 9.6, x - 6.4, by - 11); cap.closePath(); vol(g, cap, x - 6.6, by - 17, 13, 7, P.iron, { bounce: P.acc });
      const sn = P2(); sn.moveTo(x - 5.6, by - 14.6); sn.quadraticCurveTo(x - 4, by - 18.6, x, by - 18.4); sn.quadraticCurveTo(x + 4, by - 18.6, x + 5.6, by - 14.6); sn.quadraticCurveTo(x, by - 15.6, x - 5.6, by - 14.6); sn.closePath(); vol(g, sn, x - 6, by - 19, 12, 5, P.snow, { outline: false, shade: 0.05, light: 0.35 });
      g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const yy = by - 4 - k * 2.2; g.strokeStyle = rgba(P.rope.lo); g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, yy, 4.8, 1.3, 0, 0.1, Math.PI - 0.1); g.stroke(); g.strokeStyle = rgba(P.rope.hi); g.lineWidth = 0.8; g.stroke(); }
      g.strokeStyle = rgba(P.rope.mid); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 4.6, by - 3); g.quadraticCurveTo(x + 9, by - 1, x + 10, by + 0.5); g.stroke();
    },
    muroNevado(c) {
      const { g, r, P, x, by } = c, L = x - 40, R = x + 40, fy = by - 30;
      contact(g, x, by, 44, 0.4);
      const front = poly([[L, fy], [R, fy], [R, by], [L, by]]);
      vol(g, front, L, fy, 80, 30, P.stone, { bounce: P.acc, light: 0.12 });
      g.save(); g.clip(front); g.lineWidth = 0.6;
      for (let row = 0; row < 4; row++) { const yy = fy + row * 7.5, off = row % 2 ? 6 : 0; g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); for (let xx = L + 12 - off; xx < R; xx += 12) { g.moveTo(xx, yy); g.lineTo(xx, yy + 7.5); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(L, yy + 0.8); g.lineTo(R, yy + 0.8); g.stroke(); }
      g.restore();
      const walk = poly([[L, fy], [L + 3, fy - 4], [R + 3, fy - 4], [R, fy]]); vol(g, walk, L, fy - 4, 83, 4, P.snow, { shade: 0.1 });
      for (let k = 0; k < 5; k++) { const mx = L + 2 + k * 16.5; box3(g, mx, fy - 13, 10, 9, 4, P.stone); const sn = P2(); sn.moveTo(mx - 0.5, fy - 13); sn.quadraticCurveTo(mx + 3, fy - 17.4, mx + 7, fy - 16.6); sn.quadraticCurveTo(mx + 12.6, fy - 17.6, mx + 12.4, fy - 15); sn.lineTo(mx + 10, fy - 13); sn.closePath(); vol(g, sn, mx, fy - 18, 13, 5, P.snow, { shade: 0.08, light: 0.3 }); }
      glow(g, x, fy + 12, 10, P.warm, 0.45);
      const sl = rrect(x - 1.6, fy + 6, 3.2, 12, 1.4); outline(g, sl, 1.2); const sg = g.createLinearGradient(0, fy + 6, 0, fy + 18); sg.addColorStop(0, '#fff6d8'); sg.addColorStop(1, rgba(P.warm)); g.fillStyle = sg; g.fill(sl);
      for (let k = 0; k < 9; k++) { const ix = L + 3 + r() * 74, L2 = 2 + r() * 4; const ic = poly([[ix - 1, fy], [ix + 1, fy], [ix, fy + L2]]); g.fillStyle = rgba(P.ice.hi, 0.9); g.fill(ic); }
      const fr = g.createLinearGradient(0, by - 5, 0, by); fr.addColorStop(0, 'rgba(255,255,255,0)'); fr.addColorStop(1, 'rgba(230,240,255,.35)'); g.fillStyle = fr; g.fillRect(L, by - 5, 80, 5);
    },
    barril(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 10);
      const p = P2(); p.moveTo(x - 6, by - 1); p.quadraticCurveTo(x - 8.4, by - 10, x - 6, by - 19); p.lineTo(x + 6, by - 19); p.quadraticCurveTo(x + 8.4, by - 10, x + 6, by - 1); p.quadraticCurveTo(x, by + 1, x - 6, by - 1); p.closePath();
      vol(g, p, x - 8, by - 19, 16, 19, P.wood, { bounce: P.acc });
      g.save(); g.clip(p); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 0.5; for (const o of [-3, 0, 3]) { g.beginPath(); g.moveTo(x + o, by - 19); g.quadraticCurveTo(x + o * 1.3, by - 10, x + o, by); g.stroke(); }
      for (const yy of [by - 15, by - 5]) { g.strokeStyle = rgba(P.iron.mid); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 8, yy); g.quadraticCurveTo(x, yy + 1.4, x + 8, yy); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.4; g.stroke(); }
      g.restore();
      const top = ell(x, by - 19, 6, 1.8); g.fillStyle = rgba(P.wood.hi); g.fill(top);
      const sn = P2(); sn.moveTo(x - 6.4, by - 19); sn.quadraticCurveTo(x - 3, by - 22.4, x + 1, by - 21.8); sn.quadraticCurveTo(x + 6, by - 22.6, x + 6.4, by - 19); sn.quadraticCurveTo(x, by - 17.6, x - 6.4, by - 19); sn.closePath(); vol(g, sn, x - 7, by - 23, 14, 5, P.snow, { outline: false, shade: 0.05, light: 0.35 });
    },
    nieve(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 3; k++) { const cx = w * (0.25 + k * 0.25) + (r() - 0.5) * 4, cy = h * (0.5 + (r() - 0.5) * 0.3), rx = w * (0.22 + r() * 0.08), ry = h * (0.32 + r() * 0.1); const p = ell(cx, cy, rx, ry); const gr = g.createRadialGradient(cx - rx * 0.3, cy - ry * 0.5, 0, cx, cy, rx); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(0.7, 'rgba(220,234,250,.5)'); gr.addColorStop(1, 'rgba(160,190,230,0)'); g.fillStyle = gr; g.fill(p); }
      for (let k = 0; k < 3; k++) sparkle(g, w * (0.2 + r() * 0.6), h * (0.3 + r() * 0.4), 1.4, P.ice.hi);
    },
    grietasHielo(c) {
      const { g, r, P, w, h } = c, cx = w / 2, cy = h / 2;
      const p = P2(); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, q = 0.8 + r() * 0.25; k ? p.lineTo(cx + Math.cos(a) * w * 0.46 * q, cy + Math.sin(a) * h * 0.44 * q) : p.moveTo(cx + Math.cos(a) * w * 0.46 * q, cy + Math.sin(a) * h * 0.44 * q); } p.closePath();
      g.fillStyle = 'rgba(190,226,255,.22)'; g.fill(p); g.strokeStyle = 'rgba(230,246,255,.4)'; g.lineWidth = 0.6; g.stroke(p);
      g.save(); g.shadowColor = rgba(P.acc, 0.9); g.shadowBlur = 4 * PS; g.strokeStyle = rgba(lift(P.acc, 0.4), 0.9); g.lineWidth = 0.6; g.beginPath();
      for (let k = 0; k < 4; k++) { const a = r() * TAU; g.moveTo(cx, cy); let px = cx, py = cy; for (let q = 0; q < 3; q++) { px += Math.cos(a + (r() - 0.5)) * w * 0.12; py += Math.sin(a + (r() - 0.5)) * h * 0.12; g.lineTo(px, py); } }
      g.stroke(); g.restore();
    },
    // ---------- Llanuras turquesa (Namek) ----------
    arbolEsfera(c) {
      const { g, r, P, x, by, v } = c;
      contact(g, x, by, 14);
      const trunk = (x0, tx, ty, w0) => { const p = P2(); p.moveTo(x0 - w0, by); p.bezierCurveTo(x0 - w0, by - 30, tx - 1.4, ty + 24, tx - 1.2, ty); p.lineTo(tx + 1.2, ty); p.bezierCurveTo(tx + 1.4, ty + 24, x0 + w0, by - 30, x0 + w0, by); p.closePath(); vol(g, p, x0 - w0, ty, (tx - x0) + 2 * w0, by - ty, P.bark, { bounce: P.acc, ba: 0.5 }); g.save(); g.clip(p); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.5; for (let k = 0; k < 6; k++) { const yy = by - 6 - k * ((by - ty) / 6.5); g.beginPath(); g.moveTo(x0 - 4, yy); g.lineTo(x0 + 6, yy - 1); g.stroke(); } g.restore(); };
      const sphere = (sx, sy, R) => {
        const p = ell(sx, sy, R, R * 0.96); outline(g, p, 1.9);
        const rg = g.createRadialGradient(sx - R * 0.38, sy - R * 0.42, R * 0.05, sx, sy, R * 1.1); rg.addColorStop(0, rgba(lift(P.leaf.hi, 0.1))); rg.addColorStop(0.5, rgba(P.leaf.mid)); rg.addColorStop(1, rgba(P.leaf.lo)); g.fillStyle = rg; g.fill(p);
        g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 0.7;
        for (let k = 0; k < 14; k++) { const a = -2.9 + k * 0.26, rr = R * (0.6 + r() * 0.3); g.beginPath(); g.arc(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr, R * 0.16, a - 1.3, a + 0.7); g.stroke(); }
        g.strokeStyle = rgba(P.acc, 0.6); g.lineWidth = 1.6; g.beginPath(); g.arc(sx, sy, R - 0.6, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); g.restore();
        for (let k = 0; k < 3; k++) { const a = r() * TAU, d = R * (0.3 + r() * 0.55); orb(g, sx + Math.cos(a) * d, sy + Math.sin(a) * d, 0.9, P.fruit, 2.6); }
      };
      if (v === 1) { trunk(x - 2, x - 9, by - 58, 2.2); trunk(x + 2, x + 9, by - 72, 2.6); sphere(x - 10, by - 64, 13); sphere(x + 9, by - 80, 17); }
      else { const tx = x + (v ? 6 : -3); trunk(x, tx, by - 66 - v * 6, 3); sphere(tx, by - 72 - v * 6, 19 + v); }
    },
    pilarRoca(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 26);
      const p = P2(); p.moveTo(x - 22, by); p.bezierCurveTo(x - 18, by - 18, x - 11, by - 32, x - 12, by - 42); p.bezierCurveTo(x - 13, by - 52, x - 19, by - 60, x - 17, by - 68);
      p.quadraticCurveTo(x - 10, by - 75, x + 1, by - 74); p.quadraticCurveTo(x + 14, by - 75, x + 18, by - 67); p.bezierCurveTo(x + 20, by - 58, x + 12, by - 50, x + 12, by - 41); p.bezierCurveTo(x + 12, by - 30, x + 19, by - 16, x + 23, by); p.closePath();
      vol(g, p, x - 22, by - 75, 45, 75, P.earth, { bounce: P.acc });
      g.save(); g.clip(p); for (let k = 0; k < 10; k++) { const yy = by - 4 - k * 6.8; g.strokeStyle = k % 2 ? 'rgba(255,220,180,.13)' : 'rgba(60,20,0,.28)'; g.lineWidth = k % 2 ? 1.6 : 0.7; g.beginPath(); g.moveTo(x - 26, yy); for (let xx = -26; xx <= 26; xx += 6) g.lineTo(x + xx, yy + Math.sin(xx * 0.4 + k) * 0.9); g.stroke(); } g.restore();
      const cap = P2(); cap.moveTo(x - 17.5, by - 67.5); cap.quadraticCurveTo(x - 10, by - 76, x + 1, by - 75); cap.quadraticCurveTo(x + 14, by - 76, x + 18.5, by - 67); for (let k = 0; k <= 8; k++) { const xx = x + 18.5 - k * 4.5; cap.lineTo(xx, by - 64.5 + (k % 2 ? 2.4 : 0)); } cap.closePath();
      vol(g, cap, x - 18, by - 76, 37, 12, P.moss, { light: 0.3 });
      for (let k = 0; k < 6; k++) orb(g, x - 15 + k * 6 + r() * 2, by - 64 + (k % 2) * 2.4, 0.5, P.acc, 3);
      crystal(g, x + 14, by - 1, 4, 7, 0.5, P.crystal, P.acc); crystal(g, x + 18, by, 3, 4, 0.9, P.crystal, P.acc);
    },
    cristalTurquesa(c) {
      const { g, r, P, x, by } = c;
      glow(g, x, by - 14, 20, P.acc, 0.3);
      rock(g, r, x - 6, by, 14, 7, P.earth, null); rock(g, r, x + 7, by, 12, 6, P.earth, null);
      for (const [dx, L, bw, a] of [[-6, 16, 6, -0.45], [6, 14, 5.5, 0.5], [0, 22, 7, 0.05], [3, 9, 4, 0.9]]) crystal(g, x + dx, by - 3, bw, L, a + (r() - 0.5) * 0.1, P.crystal, P.acc);
      sparkle(g, x + 1, by - 28, 2.4, P.crystal.hi);
    },
    vaina(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 34, 0.4);
      const side = P2(); side.moveTo(x + 18, by); side.bezierCurveTo(x + 18, by - 16, x + 34, by - 18, x + 36, by); side.closePath(); vol(g, side, x + 18, by - 16, 18, 16, P.pod, { bounce: P.acc });
      const p = P2(); p.moveTo(x - 28, by); p.bezierCurveTo(x - 33, by - 30, x - 17, by - 52, x, by - 52); p.bezierCurveTo(x + 17, by - 52, x + 33, by - 30, x + 28, by); p.quadraticCurveTo(x, by + 2, x - 28, by); p.closePath();
      g.save(); g.shadowColor = rgba(P.acc, 0.6); g.shadowBlur = 10 * PS; g.fillStyle = rgba(P.acc, 0.12); g.fill(p); g.restore();
      vol(g, p, x - 30, by - 52, 60, 52, P.pod, { bounce: P.acc, light: 0.3 });
      g.save(); g.clip(p); g.strokeStyle = 'rgba(40,70,60,.22)'; g.lineWidth = 0.7; for (const k of [-2, -1, 0, 1, 2]) { g.beginPath(); g.moveTo(x + k * 3, by - 51); g.quadraticCurveTo(x + k * 15, by - 30, x + k * 12, by); g.stroke(); } g.restore();
      for (const [wx, wy, wr] of [[x - 12, by - 28, 4], [x + 11, by - 34, 3.4], [x + 2, by - 42, 2.6]]) { glow(g, wx, wy, wr * 3, P.warm, 0.35); const wp = ell(wx, wy, wr, wr * 0.9); outline(g, wp, 1.3); const wg = g.createRadialGradient(wx - wr * 0.2, wy - wr * 0.2, 0, wx, wy, wr); wg.addColorStop(0, '#fff6dc'); wg.addColorStop(0.6, rgba(P.warm)); wg.addColorStop(1, rgba(lift(P.warm, -0.5))); g.fillStyle = wg; g.fill(wp); g.strokeStyle = rgba(P.pod.lo, 0.7); g.lineWidth = 0.7; g.stroke(wp); }
      const door = P2(); door.moveTo(x - 5, by); door.lineTo(x - 5, by - 9); door.quadraticCurveTo(x, by - 15, x + 5, by - 9); door.lineTo(x + 5, by); door.closePath(); outline(g, door, 1.2); const dg = g.createLinearGradient(0, by - 14, 0, by); dg.addColorStop(0, '#1a2a2a'); dg.addColorStop(1, rgba(lift(P.warm, -0.55))); g.fillStyle = dg; g.fill(door);
      g.strokeStyle = rgba(P.pod.mid); g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 3, by - 51); g.quadraticCurveTo(x + 4, by - 58, x + 9, by - 62); g.stroke(); orb(g, x + 9.5, by - 62.5, 1.6, P.fruit, 3.4);
    },
    rocaNaranja(c) {
      const { g, r, P, x, by, w, h } = c;
      contact(g, x, by, w * 0.55);
      const rp = rock(g, r, x, by, w * 0.92, h * 0.9, P.earth, P.acc);
      g.save(); g.clip(rp); g.strokeStyle = 'rgba(60,20,0,.3)'; g.lineWidth = 0.7; for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(x - w * 0.5, by - k * h * 0.28); g.quadraticCurveTo(x, by - k * h * 0.28 - 2, x + w * 0.5, by - k * h * 0.28 + 1); g.stroke(); }
      const m = ell(x - w * 0.05, by - h * 0.86, w * 0.34, h * 0.2); vol(g, m, x - w * 0.4, by - h, w * 0.7, h * 0.3, P.moss, { outline: false }); g.restore();
      for (let k = 0; k < 3; k++) orb(g, x + (r() - 0.6) * w * 0.4, by - h * 0.85, 0.45, P.acc, 3);
    },
    hierbaAlta(c) { const { g, r, P, w, h } = c; blades(g, r, w * 0.35, h * 0.92, 7, w * 0.4, h * 0.4, h * 0.85, P.moss, P.acc); blades(g, r, w * 0.68, h * 0.95, 6, w * 0.35, h * 0.3, h * 0.7, P.moss, P.acc); },
    musgoLuz(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 5; k++) { const cx = w * (0.2 + r() * 0.6), cy = h * (0.3 + r() * 0.4), rr = 3 + r() * 5; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, rgba(P.moss.mid, 0.55)); gr.addColorStop(1, rgba(P.moss.lo, 0)); g.fillStyle = gr; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
      for (let k = 0; k < 6; k++) orb(g, w * (0.15 + r() * 0.7), h * (0.25 + r() * 0.5), 0.45, P.acc, 3);
    },
    // ---------- Ciudad de neón (Shibuya) ----------
    farolaLed(c) {
      const { g, r, P, x, by } = c, hx = x + 14, hy = by - 71;
      g.save(); g.globalCompositeOperation = 'lighter'; const cone = poly([[hx - 5, hy + 2], [hx + 5, hy + 2], [hx + 12, by - 1], [hx - 12, by - 1]]); const cg = g.createLinearGradient(0, hy, 0, by); cg.addColorStop(0, rgba(P.cyan, 0.3)); cg.addColorStop(1, rgba(P.cyan, 0)); g.fillStyle = cg; g.fill(cone); g.restore();
      glow(g, hx, by - 1, 16, P.cyan, 0.45, 0.3);
      box3(g, x - 3.5, by - 4, 7, 4, 3, P.metal);
      cyl(g, x, by - 68, by - 4, 1.5, P.metal, { bounce: P.pink, cap: false });
      g.lineCap = 'round'; g.strokeStyle = 'rgba(4,6,10,.55)'; g.lineWidth = 3.6; const arm = P2(); arm.moveTo(x, by - 67); arm.quadraticCurveTo(x + 1, by - 73, hx - 4, by - 72.5); g.stroke(arm); g.strokeStyle = rgba(P.metal.mid); g.lineWidth = 2; g.stroke(arm); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.6; g.stroke(arm);
      const head = rrect(hx - 7, hy - 3, 14, 3.6, 1.6); vol(g, head, hx - 7, hy - 3, 14, 3.6, P.dark);
      g.save(); g.shadowColor = rgba(P.cyan, 1); g.shadowBlur = 6 * PS; g.fillStyle = rgba(lift(P.cyan, 0.6)); g.fill(rrect(hx - 6, hy + 0.2, 12, 1.1, 0.5)); g.restore();
    },
    semaforo(c) {
      const { g, r, P, x, by, v } = c, lit = [P.red, P.amber, P.green][v % 3];
      box3(g, x - 3.5, by - 4, 7, 4, 3, P.metal);
      cyl(g, x, by - 46, by - 4, 1.4, P.metal, { bounce: P.cyan, cap: false });
      const hb = rrect(x - 5, by - 66, 10, 22, 2); vol(g, hb, x - 5, by - 66, 10, 22, P.dark, { bounce: P.cyan, ba: 0.5 });
      [P.red, P.amber, P.green].forEach((col, k) => {
        const ly = by - 61 + k * 6.6, on = k === v % 3;
        g.fillStyle = 'rgba(4,6,10,.7)'; g.beginPath(); g.arc(x, ly, 2.7, 0, TAU); g.fill();
        if (on) { glow(g, x, ly, 10, col, 0.7); const lg = g.createRadialGradient(x - 0.6, ly - 0.6, 0, x, ly, 2.3); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.5, rgba(lift(col, 0.3))); lg.addColorStop(1, rgba(col)); g.fillStyle = lg; }
        else g.fillStyle = rgba(lift(col, -0.65));
        g.beginPath(); g.arc(x, ly, 2.2, 0, TAU); g.fill();
        g.strokeStyle = rgba(P.dark.hi); g.lineWidth = 0.8; g.beginPath(); g.arc(x, ly, 3.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      });
      glow(g, x, by - 1, 10, lit, 0.3, 0.3);
    },
    cartelHolo(c) {
      const { g, r, P, x, by, v } = c, c1 = v ? P.cyan : P.pink, c2 = v ? P.pink : P.cyan, X = x - 18, Y = by - 58, W = 36, H = 30;
      glow(g, x, by - 1, 18, c1, 0.3, 0.3);
      for (const px of [x - 12, x + 12]) cyl(g, px, by - 30, by - 1, 1.2, P.metal, { cap: false });
      g.save(); g.globalCompositeOperation = 'lighter'; const pg = g.createLinearGradient(X, Y, X + W, Y + H); pg.addColorStop(0, rgba(c1, 0.32)); pg.addColorStop(1, rgba(c2, 0.22)); g.fillStyle = pg; g.fillRect(X, Y, W, H); g.restore();
      g.save(); g.shadowColor = rgba(c1, 1); g.shadowBlur = 5 * PS; g.strokeStyle = rgba(lift(c1, 0.4), 0.95); g.lineWidth = 1.1; g.strokeRect(X, Y, W, H); g.restore();
      g.save(); g.shadowColor = rgba(c2, 1); g.shadowBlur = 4 * PS; g.strokeStyle = rgba(lift(c2, 0.5), 0.95); g.lineWidth = 1.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      if (v) { g.arc(x, Y + 15, 9, 0, TAU); g.moveTo(x + 4.6, Y + 15); g.arc(x, Y + 15, 4.6, 0, TAU); for (let k = 0; k < 4; k++) { g.moveTo(X + 4 + k * 2.2, Y + H - 4); g.lineTo(X + 4 + k * 2.2, Y + H - 6 - r() * 6); } }
      else { for (const o of [0, 7]) { g.moveTo(X + 8 + o, Y + 7); g.lineTo(X + 15 + o, Y + 15); g.lineTo(X + 8 + o, Y + 23); } g.moveTo(X + 25, Y + 8); g.lineTo(X + 31, Y + 8); g.moveTo(X + 25, Y + 13); g.lineTo(X + 31, Y + 13); g.moveTo(X + 25, Y + 18); g.lineTo(X + 29, Y + 18); }
      g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,255,255,.06)'; for (let yy = Y + 1; yy < Y + H; yy += 1.6) g.fillRect(X, yy, W, 0.45);
      const gy = Y + 9 + r() * 12; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(c2, 0.25); g.fillRect(X + 2, gy, W - 2, 1.8); g.restore();
    },
    maquina(c) {
      const { g, r, P, x, by, v } = c, body = v ? C3('#9ec4ff', '#3a5ec8', '#14204a') : C3('#ffa0a8', '#d23a4c', '#4a0e18');
      glow(g, x - 2, by, 20, P.white, 0.25, 0.3);
      const f = box3(g, x - 12, by - 44, 21, 44, 6, body, { bounce: P.cyan });
      g.save(); g.shadowColor = rgba(P.white, 1); g.shadowBlur = 4 * PS; g.fillStyle = rgba(P.white); g.fill(rrect(x - 10.5, by - 42.5, 18, 5, 1)); g.restore();
      const win = rrect(x - 10.5, by - 35, 13, 19, 1); g.fillStyle = 'rgba(10,20,40,.9)'; g.fill(win);
      g.save(); g.clip(win); const wg = g.createLinearGradient(x - 10, by - 35, x + 2, by - 16); wg.addColorStop(0, 'rgba(160,220,255,.25)'); wg.addColorStop(1, 'rgba(160,220,255,.05)'); g.fillStyle = wg; g.fill(win);
      const cols = [P.pink, P.cyan, P.amber, P.green, P.white];
      for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) { const cx = x - 9 + k * 3.1, cy = by - 33 + row * 6.2; g.fillStyle = rgba(cols[(row * 4 + k + v) % cols.length], 0.9); g.fillRect(cx, cy, 2, 4); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(cx + 0.3, cy + 0.4, 0.5, 2.4); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(cx - 0.5, cy + 4.4, 3.2, 0.6); }
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - 9, by - 34); g.lineTo(x - 2, by - 22); g.stroke(); g.restore();
      for (let k = 0; k < 4; k++) orb(g, x + 5, by - 33 + k * 3.6, 0.55, k === 1 ? P.green : P.amber, 2.6);
      g.fillStyle = 'rgba(4,6,10,.85)'; g.fill(rrect(x - 9.5, by - 11, 11, 4, 0.8));
    },
    barreraLed(c) {
      const { g, r, P, x, by, v } = c, col = v % 2 ? P.cyan : P.pink;
      contact(g, x, by, 22, 0.4);
      const p = poly([[x - 20, by], [x + 20, by], [x + 17, by - 8], [x + 14, by - 20], [x - 14, by - 20], [x - 17, by - 8]]);
      vol(g, p, x - 20, by - 20, 40, 20, P.concrete, { bounce: col, ba: 0.6 });
      g.save(); g.clip(p); for (let k = -2; k < 8; k++) { const sx = x - 20 + k * 7; g.fillStyle = k % 2 ? 'rgba(255,255,255,.85)' : rgba(P.red, 0.85); g.beginPath(); g.moveTo(sx, by - 10); g.lineTo(sx + 3.5, by - 10); g.lineTo(sx + 7, by - 15); g.lineTo(sx + 3.5, by - 15); g.closePath(); g.fill(); } g.restore();
      g.save(); g.shadowColor = rgba(col, 1); g.shadowBlur = 5 * PS; g.fillStyle = rgba(lift(col, 0.4)); g.fill(rrect(x - 13.5, by - 20.8, 27, 1.4, 0.6)); g.restore();
      orb(g, x + 10, by - 22.4, 1, P.amber, 3.2);
    },
    escombro(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 28);
      const slabs = [[[-24, 0], [-22, -14], [-6, -18], [-2, 0]], [[-6, 0], [-3, -22], [14, -26], [16, -8], [12, 0]], [[10, 0], [13, -12], [24, -9], [25, 0]]];
      g.strokeStyle = rgba(lift(P.red, -0.4)); g.lineWidth = 0.9; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const sx = x - 4 + k * 4, sy = by - 20 + k * 2; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + 2, sy - 6, sx + 6 + r() * 4, sy - 8 - r() * 4); g.stroke(); }
      for (const s of slabs) { const pp = poly(s.map(([a, b]) => [x + a, by + b])); vol(g, pp, x + Math.min(...s.map((q) => q[0])), by + Math.min(...s.map((q) => q[1])), 22, 24, P.concrete, { light: 0.25 }); g.save(); g.clip(pp); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + s[0][0] + r() * 18, by - r() * 18, 0.6, 0, TAU); g.fill(); } g.restore(); }
      g.save(); g.shadowColor = rgba(P.pink, 1); g.shadowBlur = 5 * PS; g.strokeStyle = rgba(lift(P.pink, 0.45)); g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 18, by - 3); g.quadraticCurveTo(x - 4, by - 6, x + 8, by - 2.5); g.stroke(); g.restore();
      glow(g, x - 5, by - 3, 14, P.pink, 0.3, 0.5);
    },
    conoLed(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 7);
      g.fillStyle = rgba(P.dark.mid); g.fill(rrect(x - 6, by - 2, 12, 2, 0.6));
      const p = P2(); p.moveTo(x - 5, by - 2); p.lineTo(x - 1.3, by - 16); p.quadraticCurveTo(x, by - 17, x + 1.3, by - 16); p.lineTo(x + 5, by - 2); p.closePath();
      vol(g, p, x - 5, by - 17, 10, 15, C3('#ffc890', '#ff6a1e', '#7a2208'), { light: 0.3 });
      g.save(); g.clip(p); g.shadowColor = '#ffffff'; g.shadowBlur = 3 * PS; g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(x - 6, by - 11, 12, 1.8); g.fillRect(x - 6, by - 6.6, 12, 1.6); g.restore();
    },
    // (los pasos de cebra no son un elemento suelto: los pinta el suelo en los cruces de las calles; ver js/cristal.js, roads)
    charcoNeon(c) {
      // Un charco de lluvia: una mancha de agua irregular (varias elipses juntas), con su canto mojado, el cielo de la
      // noche reflejado, los reflejos suaves y alargados de los neones y unas ondas
      const { g, r, P, w, h, v } = c, cx = w / 2, cy = h / 2;
      const blobs = []; for (let k = 0; k < 4; k++) blobs.push([cx + (k - 1.5) * w * 0.17 + (r() - 0.5) * 3, cy + (r() - 0.5) * h * 0.25, w * (0.2 + r() * 0.08), h * (0.28 + r() * 0.12)]);
      const shape = (s) => { const p = P2(); for (const [bx, bY, rx, ry] of blobs) { const ex = cx + (bx - cx) * s, ey = cy + (bY - cy) * s; p.moveTo(ex + rx * s, ey); p.ellipse(ex, ey, rx * s, ry * s, 0, 0, TAU); } return p; };
      const outer = shape(1), inner = shape(0.86);
      g.fillStyle = 'rgba(150,170,225,.14)'; g.fill(outer); // el canto mojado
      let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(34,28,64,.88)'); gr.addColorStop(1, 'rgba(8,10,22,.9)'); g.fillStyle = gr; g.fill(inner);
      g.save(); g.clip(inner); g.globalCompositeOperation = 'lighter';
      for (const [col, rx] of [[P.pink, cx - w * 0.2], [P.cyan, cx + w * 0.17], [v ? P.amber : P.pink, cx + w * 0.01]]) {
        g.save(); g.translate(rx + (r() - 0.5) * 3, cy); g.scale(1.7, 0.6);
        const rg = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.55); rg.addColorStop(0, rgba(col, 0.42)); rg.addColorStop(1, rgba(col, 0));
        g.fillStyle = rg; g.fillRect(-h, -h, 2 * h, 2 * h); g.restore();
      }
      g.strokeStyle = 'rgba(220,232,255,.22)'; g.lineWidth = 0.4; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const yy = cy - h * 0.16 + k * h * 0.16, x0 = cx - w * (0.26 - k * 0.06) + (r() - 0.5) * 3; g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(x0 + w * 0.12, yy - 0.8, x0 + w * 0.24, yy); g.stroke(); }
      g.restore();
    },
    // ---------- Palacio de sombras ----------
    obelisco(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 14);
      box3(g, x - 10, by - 5, 18, 5, 5, P.stone); box3(g, x - 8, by - 9, 14, 4, 4, P.stone);
      const sh = poly([[x - 6.5, by - 9], [x - 4.6, by - 54], [x, by - 61], [x + 4.6, by - 54], [x + 6.5, by - 9]]);
      vol(g, sh, x - 7, by - 61, 14, 52, P.stone, { bounce: P.acc });
      g.save(); g.clip(sh); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill(poly([[x + 1, by - 9], [x + 0.6, by - 56], [x, by - 61], [x + 4.6, by - 54], [x + 6.5, by - 9]])); g.restore();
      g.strokeStyle = rgba(P.gold.mid); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 6, by - 32); g.lineTo(x + 6, by - 32); g.moveTo(x - 5.8, by - 36); g.lineTo(x + 5.8, by - 36); g.stroke();
      for (const k of [-2.6, 0, 2.6]) orb(g, x + k, by - 34, 0.6, P.acc, 3);
      g.save(); g.shadowColor = rgba(P.acc, 1); g.shadowBlur = 4 * PS; g.strokeStyle = rgba(lift(P.acc, 0.4), 0.9); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - 1, by - 50); g.lineTo(x - 1, by - 40); g.moveTo(x - 1, by - 28); g.lineTo(x - 1, by - 15); g.stroke(); g.restore();
      glow(g, x, by - 72, 12, P.acc, 0.5);
      crystal(g, x, by - 66, 5, 6, 0, P.amethyst, P.acc);
      const inv = P2(); inv.moveTo(x - 2.5, by - 66); inv.lineTo(x, by - 63); inv.lineTo(x + 2.5, by - 66); inv.closePath(); g.fillStyle = rgba(P.amethyst.mid, 0.9); g.fill(inv);
      for (let k = 0; k < 3; k++) { const a = r() * TAU; orb(g, x + Math.cos(a) * 7, by - 70 + Math.sin(a) * 3, 0.5, P.acc, 3); }
    },
    amatista(c) {
      const { g, r, P, x, by } = c;
      glow(g, x, by - 16, 22, P.acc, 0.3);
      const geo = P2(); geo.moveTo(x - 17, by); geo.bezierCurveTo(x - 18, by - 10, x - 8, by - 14, x, by - 13); geo.bezierCurveTo(x + 9, by - 14, x + 18, by - 9, x + 16, by); geo.closePath(); vol(g, geo, x - 18, by - 14, 34, 14, P.stone);
      for (const [dx, L, bw, a] of [[-9, 18, 6, -0.5], [9, 16, 6, 0.55], [-3, 26, 8, -0.1], [5, 22, 7, 0.2], [0, 12, 5, 0.85]]) crystal(g, x + dx, by - 8, bw, L, a + (r() - 0.5) * 0.1, P.amethyst, P.acc);
      sparkle(g, x - 2, by - 38, 2.6, P.amethyst.hi);
    },
    braseroVioleta(c) {
      const { g, r, P, x, by } = c;
      glow(g, x, by - 2, 14, P.flame, 0.3, 0.3);
      box3(g, x - 6, by - 20, 10, 20, 4, P.stone, { bounce: P.acc });
      const bowl = P2(); bowl.moveTo(x - 9, by - 24); bowl.quadraticCurveTo(x - 7, by - 19, x - 1, by - 19); bowl.quadraticCurveTo(x + 6, by - 19, x + 8, by - 24); bowl.closePath(); vol(g, bowl, x - 9, by - 25, 17, 6, P.gold);
      g.strokeStyle = rgba(P.gold.hi); g.lineWidth = 0.8; g.beginPath(); g.ellipse(x - 0.5, by - 24, 8.6, 1.4, 0, 0, TAU); g.stroke();
      flame(g, x - 0.5, by - 24, 11, 17, [P.flame, lift(P.flame, 0.35), hex('#f6ecff')], r, 4);
    },
    guardian(c) {
      const { g, r, P, x, by, v } = c, s = v ? -1 : 1;
      contact(g, x, by, 18);
      box3(g, x - 14, by - 11, 26, 11, 5, P.stone);
      g.save(); if (s < 0) { g.translate(2 * x, 0); g.scale(-1, 1); }
      const robe = P2(); robe.moveTo(x - 9, by - 49); robe.bezierCurveTo(x - 11, by - 36, x - 13, by - 22, x - 13, by - 12); for (let k = 0; k <= 6; k++) robe.lineTo(x - 13 + k * (26 / 6), by - 12 + (k % 2 ? -1.6 : 0)); robe.bezierCurveTo(x + 13, by - 22, x + 11, by - 36, x + 9, by - 49); robe.closePath();
      vol(g, robe, x - 13, by - 50, 26, 39, P.stone, { bounce: P.acc });
      g.save(); g.clip(robe); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.7; for (const o of [-7, -2, 4, 8]) { g.beginPath(); g.moveTo(x + o * 0.6, by - 46); g.quadraticCurveTo(x + o, by - 30, x + o * 1.15, by - 13); g.stroke(); } g.restore();
      const hood = P2(); hood.moveTo(x - 9.5, by - 47); hood.bezierCurveTo(x - 10.5, by - 60, x - 4, by - 68, x + 1, by - 70); hood.bezierCurveTo(x + 5, by - 66, x + 10.5, by - 60, x + 9.5, by - 47); hood.quadraticCurveTo(x, by - 44, x - 9.5, by - 47); hood.closePath();
      vol(g, hood, x - 11, by - 70, 22, 26, P.stone, { bounce: P.acc });
      const face = ell(x + 0.5, by - 55, 5, 6); g.fillStyle = 'rgba(6,4,14,.92)'; g.fill(face);
      orb(g, x - 1.4, by - 56, 0.75, P.eye, 4); orb(g, x + 2.4, by - 56, 0.75, P.eye, 4);
      const blade = poly([[x - 1, by - 41], [x + 1, by - 41], [x + 1, by - 16], [x, by - 13.5], [x - 1, by - 16]]); vol(g, blade, x - 1, by - 41, 2, 28, P.steel, { ow: 1.2 });
      g.save(); g.shadowColor = rgba(P.eye, 1); g.shadowBlur = 3 * PS; g.strokeStyle = rgba(P.eye, 0.7); g.lineWidth = 0.4; g.beginPath(); g.moveTo(x, by - 40); g.lineTo(x, by - 17); g.stroke(); g.restore();
      g.fillStyle = rgba(P.gold.mid); g.fill(rrect(x - 5.5, by - 43, 11, 2, 0.8)); g.fill(rrect(x - 0.9, by - 48, 1.8, 5, 0.6)); orb(g, x, by - 48.6, 0.9, P.gold.hi, 2);
      vol(g, ell(x - 2.6, by - 44.5, 2.6, 2), x - 5, by - 47, 5, 4, P.stone, { ow: 1.1 }); vol(g, ell(x + 2.6, by - 44.5, 2.6, 2), x, by - 47, 5, 4, P.stone, { ow: 1.1 });
      g.restore();
    },
    columnaRota(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 14);
      box3(g, x - 10, by - 5, 18, 5, 4, P.stone);
      const top = [[x - 8, by - 34], [x - 4, by - 39 - r() * 3], [x - 1, by - 35], [x + 3, by - 41 - r() * 2], [x + 8, by - 36]];
      const sh = poly([[x - 8, by - 5], ...top, [x + 8, by - 5]]);
      vol(g, sh, x - 8, by - 42, 16, 37, P.stone, { bounce: P.acc });
      g.save(); g.clip(sh); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 0.6; for (const o of [-4.5, -1.5, 1.5, 4.5]) { g.beginPath(); g.moveTo(x + o, by - 5); g.lineTo(x + o, by - 42); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.1)'; for (const o of [-4, -1, 2]) { g.beginPath(); g.moveTo(x + o, by - 5); g.lineTo(x + o, by - 42); g.stroke(); } g.restore();
      g.fillStyle = rgba(P.gold.mid); g.fill(rrect(x - 8.3, by - 17, 16.6, 1.6, 0.6));
      crystal(g, x + 5, by - 30, 3.4, 6, 0.6, P.amethyst, P.acc); crystal(g, x + 6.5, by - 28, 2.4, 3.6, 1.1, P.amethyst, P.acc);
      rock(g, r, x - 12, by, 6, 3, P.stone, null); rock(g, r, x + 11, by + 0.5, 5, 2.6, P.stone, null);
    },
    altar(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 26);
      glow(g, x, by - 20, 24, P.acc, 0.3);
      box3(g, x - 22, by - 8, 40, 8, 6, P.stone, { bounce: P.acc }); box3(g, x - 15, by - 17, 27, 9, 5, P.stone, { bounce: P.acc });
      g.fillStyle = rgba(P.gold.mid); g.fill(rrect(x - 22, by - 8.2, 40, 1.2, 0.5)); g.fill(rrect(x - 15, by - 17.2, 27, 1.2, 0.5));
      for (const cx of [x - 19, x + 15]) { cyl(g, cx, by - 13, by - 8.5, 1.1, P.stem || C3('#f6eedc', '#c8b898', '#5a4c38'), { cap: false }); flame(g, cx, by - 13, 2, 3.6, [P.flame, lift(P.flame, 0.4), hex('#ffffff')], r, 0); }
      const oy = by - 31;
      g.strokeStyle = rgba(P.gold.hi, 0.75); g.lineWidth = 0.7; g.beginPath(); g.ellipse(x - 1.5, oy, 8.5, 2.6, -0.2, Math.PI, TAU); g.stroke();
      orb(g, x - 1.5, oy, 4.2, P.acc, 3);
      g.beginPath(); g.ellipse(x - 1.5, oy, 8.5, 2.6, -0.2, 0, Math.PI); g.stroke();
    },
    runas(c) {
      const { g, r, P, w, h } = c, cx = w / 2, cy = h / 2;
      g.save(); g.shadowColor = rgba(P.acc, 0.9); g.shadowBlur = 4 * PS; g.strokeStyle = rgba(lift(P.acc, 0.3), 0.5); g.lineWidth = 0.8;
      g.beginPath(); g.ellipse(cx, cy, w * 0.46, h * 0.44, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(cx, cy, w * 0.3, h * 0.28, 0, 0, TAU); g.stroke();
      g.setLineDash([1.5, 2.5]); g.beginPath(); g.ellipse(cx, cy, w * 0.38, h * 0.36, 0, 0, TAU); g.stroke(); g.setLineDash([]);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; g.beginPath(); g.arc(cx + Math.cos(a) * w * 0.38, cy + Math.sin(a) * h * 0.36, 1.2, 0, TAU); g.stroke(); }
      g.restore();
    },
    losasRotas(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 3; k++) { const x0 = w * (0.05 + k * 0.31), j = () => (r() - 0.5) * 2.4; const p = poly([[x0 + j(), h * 0.2 + j()], [x0 + w * 0.28 + j(), h * 0.15 + j()], [x0 + w * 0.29 + j(), h * 0.85 + j()], [x0 + j(), h * 0.9 + j()]]); vol(g, p, x0, h * 0.15, w * 0.3, h * 0.75, P.stone, { a: 0.6, ow: 1, oa: 0.35, light: 0.12 }); }
    },
    // ---------- Selva bioluminiscente (Continente) ----------
    setaGigante(c) {
      const { g, r, P, x, by, v } = c, cap = v ? P.capB : P.capA, gc = v ? P.cyan : P.coral;
      contact(g, x, by, 22);
      glow(g, x, by - 2, 30, gc, 0.25, 0.3);
      const st = P2(); st.moveTo(x - 8, by); st.bezierCurveTo(x - 6, by - 20, x - 7 + v * 3, by - 40, x - 4.6 + v * 2, by - 58); st.lineTo(x + 4.6 + v * 2, by - 58); st.bezierCurveTo(x + 7 + v * 3, by - 40, x + 6, by - 20, x + 8, by); st.closePath();
      vol(g, st, x - 8, by - 58, 16, 58, P.stem, { bounce: gc, ba: 0.6 });
      g.save(); g.clip(st); g.strokeStyle = 'rgba(80,60,40,.25)'; g.lineWidth = 0.5; for (const o of [-4, -1, 2, 5]) { g.beginPath(); g.moveTo(x + o, by); g.bezierCurveTo(x + o, by - 20, x + o * 0.7 + v * 3, by - 40, x + o * 0.55 + v * 2, by - 58); g.stroke(); } g.restore();
      const ring = P2(); ring.moveTo(x - 7.5 + v * 2, by - 38); ring.quadraticCurveTo(x + v * 2, by - 40.5, x + 7.5 + v * 2, by - 38); ring.lineTo(x + 9 + v * 2, by - 33); ring.quadraticCurveTo(x + v * 2, by - 31, x - 9 + v * 2, by - 33); ring.closePath(); vol(g, ring, x - 9, by - 41, 18, 10, P.stem, { light: 0.3 });
      const cx = x + v * 2, cb = by - 56, ct = by - 94;
      const gills = P2(); gills.moveTo(cx - 37, cb); gills.quadraticCurveTo(cx, cb - 10, cx + 37, cb); gills.quadraticCurveTo(cx, cb + 6, cx - 37, cb); gills.closePath();
      g.fillStyle = rgba(lift(cap.lo, -0.3)); g.fill(gills); g.save(); g.clip(gills); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(gc, 0.5); g.lineWidth = 0.6; for (let k = -10; k <= 10; k++) { g.beginPath(); g.moveTo(cx, cb - 3); g.lineTo(cx + k * 3.8, cb + 4); g.stroke(); } g.restore();
      const cp = P2(); cp.moveTo(cx - 38, cb); cp.bezierCurveTo(cx - 40, ct + 4, cx + 40, ct + 4, cx + 38, cb); cp.quadraticCurveTo(cx, cb - 9, cx - 38, cb); cp.closePath();
      g.save(); g.shadowColor = rgba(gc, 0.8); g.shadowBlur = 10 * PS; g.fillStyle = rgba(gc, 0.2); g.fill(cp); g.restore();
      vol(g, cp, cx - 39, ct, 78, cb - ct, cap, { bounce: gc, light: 0.3 });
      for (let k = 0; k < 9; k++) { const t = r(), px = cx - 30 + t * 60, py = cb - 6 - (1 - Math.abs(t - 0.5) * 2) * (cb - ct - 14) * (0.3 + r() * 0.7), sr = 1.2 + r() * 2.4; glow(g, px, py, sr * 2.6, cap.hi, 0.4); const sp = ell(px, py, sr, sr * 0.75); g.fillStyle = rgba(lift(cap.hi, 0.3), 0.92); g.fill(sp); }
      for (let k = 0; k < 4; k++) { const dx = cx - 30 + r() * 60, dy = cb + 1 + r() * 2; orb(g, dx, dy + 2, 0.8, gc, 3); }
    },
    plantaCarnivora(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 16);
      for (const s of [-1, 1]) { const lf = P2(); lf.moveTo(x, by); lf.quadraticCurveTo(x + s * 10, by - 6, x + s * 17, by - 2); lf.quadraticCurveTo(x + s * 9, by + 0.5, x, by); lf.closePath(); vol(g, lf, x + Math.min(0, s * 17), by - 6, 17, 6, P.plant); }
      for (const [dx, hh, pw, a] of [[-8, 26, 7, -0.25], [8, 22, 6.5, 0.28], [0, 34, 8, 0]]) {
        g.save(); g.translate(x + dx, by); g.rotate(a);
        const tube = P2(); tube.moveTo(-pw * 0.45, 0); tube.bezierCurveTo(-pw * 0.8, -hh * 0.4, -pw * 0.7, -hh * 0.75, -pw * 0.5, -hh); tube.lineTo(pw * 0.5, -hh); tube.bezierCurveTo(pw * 0.7, -hh * 0.75, pw * 0.8, -hh * 0.4, pw * 0.45, 0); tube.closePath();
        vol(g, tube, -pw * 0.8, -hh, pw * 1.6, hh, P.plant, { bounce: P.lime });
        g.save(); g.clip(tube); g.strokeStyle = rgba(P.coral, 0.55); g.lineWidth = 0.6; for (const o of [-0.25, 0.05, 0.3]) { g.beginPath(); g.moveTo(o * pw, -1); g.quadraticCurveTo(o * pw * 1.6, -hh * 0.5, o * pw, -hh); g.stroke(); } g.restore();
        const mouth = ell(0, -hh, pw * 0.55, pw * 0.2); outline(g, mouth, 1.2); g.fillStyle = rgba(lift(P.lime, -0.2)); g.fill(mouth); glow(g, 0, -hh, pw * 1.2, P.lime, 0.6);
        const lid = P2(); lid.moveTo(-pw * 0.5, -hh - 0.5); lid.quadraticCurveTo(-pw * 0.2, -hh - pw * 0.9, pw * 0.5, -hh - pw * 0.6); lid.quadraticCurveTo(0, -hh - 0.8, -pw * 0.5, -hh - 0.5); lid.closePath(); vol(g, lid, -pw * 0.5, -hh - pw, pw, pw, { hi: lift(P.coral, 0.3), mid: P.coral, lo: lift(P.coral, -0.5) });
        g.restore();
      }
    },
    coralLuz(c) {
      const { g, r, P, x, by } = c, col = P.capB;
      contact(g, x, by, 14);
      const tips = [];
      const branch = (bx, byy, a, L, w, d) => {
        const ex = bx + Math.cos(a) * L, ey = byy + Math.sin(a) * L;
        g.strokeStyle = 'rgba(4,6,10,.5)'; g.lineWidth = w + 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, byy); g.quadraticCurveTo(bx + Math.cos(a - 0.3) * L * 0.5, byy + Math.sin(a - 0.3) * L * 0.5, ex, ey); g.stroke();
        const gr = g.createLinearGradient(bx, byy, ex, ey); gr.addColorStop(0, rgba(col.lo)); gr.addColorStop(1, rgba(col.mid)); g.strokeStyle = gr; g.lineWidth = w; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = Math.max(0.4, w * 0.25); g.stroke();
        if (d > 0) { branch(ex, ey, a - 0.45 - r() * 0.2, L * 0.72, w * 0.68, d - 1); branch(ex, ey, a + 0.4 + r() * 0.2, L * 0.7, w * 0.68, d - 1); } else tips.push([ex, ey]);
      };
      branch(x - 2, by, -Math.PI / 2 - 0.35, 14, 3.4, 2); branch(x + 2, by, -Math.PI / 2 + 0.3, 13, 3.2, 2);
      for (const [tx, ty] of tips) orb(g, tx, ty, 1.1, P.cyan, 3.2);
      rock(g, r, x, by, 14, 4, P.root, null);
    },
    vainas(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 15);
      g.strokeStyle = rgba(P.root.mid); g.lineWidth = 1.2; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 12 + k * 8, by); g.quadraticCurveTo(x - 10 + k * 7, by - 3, x - 6 + k * 5, by - 2); g.stroke(); }
      for (const [dx, ew, eh] of [[-8, 8, 11], [8, 7.5, 10], [0, 9.5, 14], [-2, 6, 7]]) {
        const ex = x + dx, ey = by - eh / 2 - 0.5, p = ell(ex, ey, ew / 2, eh / 2);
        vol(g, p, ex - ew / 2, ey - eh / 2, ew, eh, P.egg, { a: 0.9, bounce: P.lime, light: 0.35 });
        g.save(); g.clip(p); g.globalCompositeOperation = 'lighter'; const cg = g.createRadialGradient(ex, ey + eh * 0.08, 0, ex, ey + eh * 0.08, ew * 0.45); cg.addColorStop(0, rgba(P.coral, 0.75)); cg.addColorStop(1, rgba(P.coral, 0)); g.fillStyle = cg; g.fill(p);
        g.strokeStyle = rgba(P.egg.lo, 0.35); g.lineWidth = 0.4; g.beginPath(); g.moveTo(ex - ew * 0.3, ey - eh * 0.3); g.quadraticCurveTo(ex, ey, ex + ew * 0.1, ey + eh * 0.4); g.stroke(); g.restore();
      }
    },
    fosil(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 42, 0.4);
      const bone = (path, lw) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(4,6,10,.55)'; g.lineWidth = lw + 1.7; g.stroke(path); g.strokeStyle = rgba(P.bone.lo); g.lineWidth = lw; g.stroke(path); g.strokeStyle = rgba(P.bone.mid); g.lineWidth = lw * 0.7; g.stroke(path); g.save(); g.translate(-0.5, -0.6); g.strokeStyle = rgba(P.bone.hi, 0.9); g.lineWidth = lw * 0.28; g.stroke(path); g.restore(); };
      for (let k = 0; k < 5; k++) { const bx = x - 26 + k * 12, H = 44 - Math.abs(k - 1.5) * 5; const p = P2(); p.moveTo(bx, by - 4); p.bezierCurveTo(bx - 7, by - H * 0.8, bx + 8, by - H, bx + 15, by - H * 0.82); p.quadraticCurveTo(bx + 19, by - H * 0.65, bx + 18, by - H * 0.52); bone(p, 3.6 - k * 0.25); }
      const sp = P2(); sp.moveTo(x - 38, by - 3); sp.lineTo(x + 34, by - 4); bone(sp, 4.2);
      for (let k = 0; k < 12; k++) { const vx = x - 34 + k * 6; vol(g, rrect(vx - 2, by - 7, 4, 4.6, 1.4), vx - 2, by - 7, 4, 4.6, P.bone, { ow: 1, rim: false }); }
      const sk = P2(); sk.moveTo(x - 46, by - 2); sk.bezierCurveTo(x - 50, by - 13, x - 42, by - 20, x - 33, by - 17); sk.quadraticCurveTo(x - 28, by - 12, x - 31, by - 2); sk.closePath(); vol(g, sk, x - 50, by - 20, 22, 18, P.bone);
      const eye = ell(x - 40, by - 11, 2.6, 2.2); g.fillStyle = 'rgba(10,8,6,.9)'; g.fill(eye); orb(g, x - 40, by - 11, 0.8, P.lime, 3.4);
      for (let k = 0; k < 7; k++) orb(g, x - 28 + r() * 60, by - 6 - r() * 34, 0.5, k % 2 ? P.lime : P.cyan, 3);
      const moss = P2(); moss.moveTo(x - 20, by - 1); moss.quadraticCurveTo(x - 10, by - 7, x + 2, by - 3); moss.quadraticCurveTo(x + 14, by - 8, x + 22, by - 1); moss.closePath(); vol(g, moss, x - 20, by - 8, 42, 7, P.plant, { outline: false });
    },
    florGigante(c) {
      const { g, r, P, x, by, v } = c, pc = v ? C3('#e8c8ff', '#a86ef0', '#3a1468') : C3('#ffd0c4', '#ff6a5a', '#6a1410'), cy = by - 14;
      contact(g, x, by, 18);
      for (const s of [-1, 1]) { const lf = P2(); lf.moveTo(x, by); lf.quadraticCurveTo(x + s * 12, by - 9, x + s * 20, by - 4); lf.quadraticCurveTo(x + s * 10, by + 0.5, x, by); lf.closePath(); vol(g, lf, x + Math.min(0, s * 20), by - 9, 20, 9, P.plant); }
      const n = 7; const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => Math.sin((a / n) * TAU) - Math.sin((b / n) * TAU));
      for (const k of order) { const a = (k / n) * TAU + v * 0.3, ex = x + Math.cos(a) * 16, ey = cy + Math.sin(a) * 7.5; g.save(); g.translate(x, cy); const pp = P2(); pp.moveTo(0, 0); pp.bezierCurveTo(Math.cos(a - 0.5) * 10, Math.sin(a - 0.5) * 5, (ex - x) + Math.cos(a - 1.2) * 3, (ey - cy) + Math.sin(a - 1.2) * 2, ex - x, ey - cy); pp.bezierCurveTo((ex - x) + Math.cos(a + 1.2) * 3, (ey - cy) + Math.sin(a + 1.2) * 2, Math.cos(a + 0.5) * 10, Math.sin(a + 0.5) * 5, 0, 0); pp.closePath(); vol(g, pp, Math.min(0, ex - x), Math.min(0, ey - cy) - 2, Math.abs(ex - x) + 2, Math.abs(ey - cy) + 4, pc, { light: 0.3 }); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0, 0); g.lineTo((ex - x) * 0.8, (ey - cy) * 0.8); g.stroke(); g.restore(); }
      glow(g, x, cy, 10, P.lime, 0.6);
      const ctr = ell(x, cy, 4, 2.4); vol(g, ctr, x - 4, cy - 2.4, 8, 4.8, { hi: lift(P.lime, 0.4), mid: P.lime, lo: lift(P.lime, -0.5) }, { ow: 1.1 });
      for (let k = 0; k < 7; k++) { const a = r() * TAU; orb(g, x + Math.cos(a) * 3, cy - 2 + Math.sin(a) * 1.2 - r() * 3, 0.45, P.lime, 2.6); }
    },
    raices(c) {
      const { g, r, P, w, h } = c;
      g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const p = P2(); let px = w * (0.1 + r() * 0.2), py = h * (0.2 + r() * 0.6); p.moveTo(px, py); for (let q = 0; q < 4; q++) { const nx = px + w * (0.14 + r() * 0.08), ny = py + (r() - 0.5) * h * 0.4; p.quadraticCurveTo((px + nx) / 2, py + (r() - 0.5) * 4, nx, ny); px = nx; py = ny; } g.strokeStyle = 'rgba(4,6,10,.45)'; g.lineWidth = 2.4; g.stroke(p); g.strokeStyle = rgba(P.root.mid); g.lineWidth = 1.4; g.stroke(p); g.strokeStyle = rgba(P.root.hi, 0.5); g.lineWidth = 0.5; g.stroke(p); orb(g, px, py, 0.6, P.lime, 3); }
    },
    esporas(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 8; k++) { const sx = w * (0.1 + r() * 0.8), sy = h * (0.3 + r() * 0.5), sr = 1 + r() * 1.8, col = r() < 0.5 ? P.lime : P.cyan; glow(g, sx, sy, sr * 3, col, 0.4); const p = ell(sx, sy, sr, sr * 0.85); vol(g, p, sx - sr, sy - sr, sr * 2, sr * 2, { hi: lift(col, 0.5), mid: col, lo: lift(col, -0.5) }, { ow: 0.8, oa: 0.4 }); }
    },
    // ---------- Arena del ocaso (Coliseo) ----------
    portico(c) {
      const { g, r, P, x, by } = c, ox0 = x - 38, ox1 = x + 38, at = by - 86, R = (ox1 - ox0) / 2, sp = at + R;
      contact(g, x, by, 76, 0.4);
      // el velo dorado del portal
      const portal = P2(); portal.moveTo(ox0, by); portal.lineTo(ox0, sp); portal.arc(x, sp, R, Math.PI, 0); portal.lineTo(ox1, by); portal.closePath();
      const pg = g.createLinearGradient(0, at, 0, by); pg.addColorStop(0, 'rgba(255,210,122,.15)'); pg.addColorStop(0.6, 'rgba(255,190,90,.45)'); pg.addColorStop(1, 'rgba(255,230,170,.7)');
      g.fillStyle = 'rgba(20,10,4,.85)'; g.fill(portal); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = pg; g.fill(portal);
      g.clip(portal); for (let k = 0; k < 14; k++) { const lx = ox0 + 3 + r() * (ox1 - ox0 - 6); const lg = g.createLinearGradient(0, by, 0, at); lg.addColorStop(0, rgba(P.gold, 0.5)); lg.addColorStop(1, rgba(P.gold, 0)); g.strokeStyle = lg; g.lineWidth = 0.6 + r(); g.beginPath(); g.moveTo(lx, by); g.lineTo(lx + (r() - 0.5) * 4, at + r() * 20); g.stroke(); } g.restore();
      for (let k = 0; k < 8; k++) sparkle(g, ox0 + 6 + r() * (ox1 - ox0 - 12), by - 8 - r() * 60, 1.4, P.gold);
      // los dos pilonos
      for (const s of [-1, 1]) {
        const cx = x + s * 56, p = poly([[cx - 18, by], [cx - 14, by - 96], [cx + 14, by - 96], [cx + 18, by]]);
        vol(g, p, cx - 18, by - 96, 36, 96, P.sand, { bounce: P.acc, light: 0.16 });
        g.save(); g.clip(p); for (let k = 1; k < 9; k++) { const yy = by - k * 11; g.strokeStyle = 'rgba(60,30,10,.32)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(cx - 20, yy); g.lineTo(cx + 20, yy); g.stroke(); g.strokeStyle = 'rgba(255,235,200,.1)'; g.beginPath(); g.moveTo(cx - 20, yy + 0.8); g.lineTo(cx + 20, yy + 0.8); g.stroke(); } g.restore();
        box3(g, cx - 17, by - 102, 31, 6, 5, P.sand);
        const bowl = P2(); bowl.moveTo(cx - 6, by - 106); bowl.quadraticCurveTo(cx, by - 101, cx + 6, by - 106); bowl.closePath(); vol(g, bowl, cx - 6, by - 107, 12, 6, P.bronze);
        flame(g, cx, by - 106, 9, 14, P.fire, r, 3);
      }
      // el arco con su dovela de oro
      const arch = P2(); arch.moveTo(ox0 - 4, by - 66); arch.lineTo(ox0 - 4, sp); arch.arc(x, sp, R + 6, Math.PI, 0); arch.lineTo(ox1 + 4, by - 66); arch.lineTo(ox1, by - 66); arch.lineTo(ox1, sp); arch.arc(x, sp, R, 0, Math.PI, true); arch.lineTo(ox0, by - 66); arch.closePath();
      vol(g, arch, ox0 - 4, at - 6, ox1 - ox0 + 8, 30, P.sand, { bounce: P.acc });
      const lint = rrect(x - 44, at - 16, 88, 9, 2); vol(g, lint, x - 44, at - 16, 88, 9, P.sand, { light: 0.25 });
      const key = poly([[x - 4.5, at - 8], [x + 4.5, at - 8], [x + 3, at + 5], [x - 3, at + 5]]); g.save(); g.shadowColor = rgba(P.gold, 0.9); g.shadowBlur = 4 * PS; vol(g, key, x - 4.5, at - 8, 9, 13, { hi: lift(P.gold, 0.4), mid: P.gold, lo: lift(P.gold, -0.5) }); g.restore();
      // estandartes colgando del dintel
      for (const s of [-1, 1]) { const bx = x + s * 24, ban = poly([[bx - 6, at - 7], [bx + 6, at - 7], [bx + 6, at + 18], [bx, at + 23], [bx - 6, at + 18]]); vol(g, ban, bx - 6, at - 7, 12, 30, P.cloth, { light: 0.25 }); g.strokeStyle = rgba(P.gold, 0.85); g.lineWidth = 0.7; g.stroke(ban); g.beginPath(); g.arc(bx, at + 7, 2.6, 0, TAU); g.stroke(); }
      box3(g, x - 74, by - 5, 144, 5, 6, P.sand);
    },
    brasero(c) {
      const { g, r, P, x, by } = c;
      glow(g, x, by - 1, 18, P.fire[1], 0.3, 0.3);
      box3(g, x - 8, by - 6, 14, 6, 5, P.sand);
      g.lineCap = 'round'; for (const [x1, x2] of [[-6, -3], [6, 3], [0, 0]]) { g.strokeStyle = 'rgba(4,6,10,.55)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + x1, by - 6); g.quadraticCurveTo(x + x1 * 1.4, by - 20, x + x2, by - 34); g.stroke(); g.strokeStyle = rgba(P.bronze.mid); g.lineWidth = 1.4; g.stroke(); g.strokeStyle = rgba(P.bronze.hi, 0.6); g.lineWidth = 0.4; g.stroke(); }
      const bowl = P2(); bowl.moveTo(x - 11, by - 38); bowl.quadraticCurveTo(x - 9, by - 31, x, by - 31); bowl.quadraticCurveTo(x + 9, by - 31, x + 11, by - 38); bowl.closePath(); vol(g, bowl, x - 11, by - 39, 22, 8, P.bronze, { bounce: P.fire[1] });
      g.strokeStyle = rgba(P.gold); g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, by - 38, 10.8, 1.8, 0, 0, TAU); g.stroke();
      flame(g, x, by - 38, 15, 22, P.fire, r, 6);
    },
    estatua(c) {
      const { g, r, P, x, by, v } = c, s = v ? -1 : 1;
      contact(g, x, by, 22);
      box3(g, x - 16, by - 8, 30, 8, 6, P.sand); box3(g, x - 13, by - 16, 24, 8, 5, P.sand);
      g.fillStyle = rgba(P.gold); g.fill(rrect(x - 13, by - 16.2, 24, 1, 0.4));
      g.save(); if (s < 0) { g.translate(2 * x, 0); g.scale(-1, 1); }
      const stone = P.sand;
      // la lanza (detrás)
      const sh = rrect(x + 8.4, by - 84, 1.6, 68, 0.6); vol(g, sh, x + 8.4, by - 84, 1.6, 68, P.bronze, { ow: 1.1, rim: false }); const head = poly([[x + 9.2, by - 92], [x + 11.4, by - 84], [x + 7, by - 84]]); vol(g, head, x + 7, by - 92, 4.4, 8, P.steel, { ow: 1.1 });
      // piernas, cuerpo, brazos y cabeza con su casco de cresta
      for (const o of [-1, 1]) { const lg = poly([[x + o * 1.2, by - 40], [x + o * 6, by - 40], [x + o * 5, by - 17], [x + o * 1.6, by - 17]]); vol(g, lg, x + Math.min(o * 1.2, o * 6), by - 40, 5, 23, stone, { bounce: P.acc }); }
      const torso = poly([[x - 8, by - 64], [x + 8, by - 64], [x + 6.5, by - 46], [x + 7, by - 38], [x - 7, by - 38], [x - 6.5, by - 46]]); vol(g, torso, x - 8, by - 64, 16, 26, stone, { bounce: P.acc });
      g.save(); g.clip(torso); g.strokeStyle = 'rgba(60,30,10,.3)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, by - 62); g.lineTo(x, by - 46); g.moveTo(x - 5, by - 52); g.quadraticCurveTo(x, by - 50, x + 5, by - 52); g.stroke(); g.restore();
      const skirt = poly([[x - 7.5, by - 41], [x + 7.5, by - 41], [x + 8.5, by - 33], [x - 8.5, by - 33]]); vol(g, skirt, x - 8.5, by - 41, 17, 8, P.bronze, { light: 0.2 });
      const arm = P2(); arm.moveTo(x + 7, by - 62); arm.quadraticCurveTo(x + 11, by - 58, x + 9.6, by - 50); arm.lineTo(x + 7.4, by - 51); arm.quadraticCurveTo(x + 8.4, by - 57, x + 5.6, by - 60); arm.closePath(); vol(g, arm, x + 5.6, by - 62, 6, 12, stone);
      const shield = ell(x - 9, by - 52, 7, 8.4); vol(g, shield, x - 16, by - 60.4, 14, 16.8, P.bronze, { bounce: P.acc }); g.strokeStyle = rgba(P.gold, 0.9); g.lineWidth = 0.8; g.beginPath(); g.ellipse(x - 9, by - 52, 5.6, 7, 0, 0, TAU); g.stroke(); orb(g, x - 9, by - 52, 1.3, P.gold, 2);
      const headP = ell(x, by - 69, 4.4, 5); vol(g, headP, x - 4.4, by - 74, 8.8, 10, stone);
      const helm = P2(); helm.moveTo(x - 5, by - 68); helm.bezierCurveTo(x - 5.4, by - 77, x + 5.4, by - 77, x + 5, by - 68); helm.lineTo(x + 3.4, by - 66); helm.lineTo(x + 2.4, by - 70); helm.lineTo(x - 2.4, by - 70); helm.lineTo(x - 3.4, by - 66); helm.closePath(); vol(g, helm, x - 5.4, by - 77, 10.8, 11, P.bronze);
      const crest = P2(); crest.moveTo(x - 6, by - 73); crest.bezierCurveTo(x - 4, by - 82, x + 5, by - 83, x + 8, by - 76); crest.quadraticCurveTo(x + 2, by - 79, x - 6, by - 73); crest.closePath(); vol(g, crest, x - 6, by - 83, 14, 10, P.cloth, { light: 0.25 });
      g.restore();
    },
    estandarte(c) {
      const { g, r, P, x, by, v } = c;
      contact(g, x, by, 8);
      cyl(g, x, by - 58, by, 1.3, P.bronze, { cap: false, bounce: P.acc });
      orb(g, x, by - 60, 1.6, P.gold, 2.4);
      const bar = rrect(x - 10, by - 56, 20, 1.8, 0.8); vol(g, bar, x - 10, by - 56, 20, 1.8, P.bronze, { ow: 1, rim: false });
      const ban = P2(); ban.moveTo(x - 9, by - 54.5); ban.lineTo(x + 9, by - 54.5); ban.bezierCurveTo(x + 10, by - 40, x + 8, by - 30, x + 9, by - 22); ban.lineTo(x + 4.5, by - 25); ban.lineTo(x, by - 20.5); ban.lineTo(x - 4.5, by - 25); ban.lineTo(x - 9, by - 22); ban.bezierCurveTo(x - 8, by - 30, x - 10, by - 40, x - 9, by - 54.5); ban.closePath();
      vol(g, ban, x - 10, by - 55, 20, 35, P.cloth, { bounce: P.acc, light: 0.25 });
      g.save(); g.clip(ban); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.6; for (const o of [-4, 1, 5]) { g.beginPath(); g.moveTo(x + o, by - 54); g.quadraticCurveTo(x + o + 1.4, by - 38, x + o, by - 22); g.stroke(); } g.restore();
      g.strokeStyle = rgba(P.gold, 0.9); g.lineWidth = 0.8; g.stroke(ban);
      g.save(); g.shadowColor = rgba(P.gold, 0.8); g.shadowBlur = 3 * PS; g.strokeStyle = rgba(lift(P.gold, 0.2)); g.lineWidth = 1; g.beginPath(); g.arc(x, by - 41, 4.2, 0, TAU); if (v) { g.moveTo(x - 4.2, by - 41); g.lineTo(x + 4.2, by - 41); } else { g.moveTo(x + 2, by - 41); g.arc(x, by - 41, 2, 0, TAU); } g.stroke(); g.restore();
    },
    emblema(c) {
      const { g, r, P, w, h } = c, cx = w / 2, cy = h / 2;
      const base = ell(cx, cy, w * 0.47, h * 0.45); const bg = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.47); bg.addColorStop(0, 'rgba(255,220,170,.16)'); bg.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = bg; g.fill(base);
      g.save(); g.translate(cx, cy); g.scale(1, (h * 0.45) / (w * 0.47)); const R = w * 0.47;
      g.shadowColor = rgba(P.gold, 0.8); g.shadowBlur = 4 * PS; g.strokeStyle = rgba(P.gold, 0.55); g.lineWidth = 1.2;
      for (const k of [1, 0.78, 0.4]) { g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke(); }
      g.lineWidth = 0.7; g.beginPath(); for (let k = 0; k < 32; k++) { const a = (k / 32) * TAU, q = k % 4 === 0 ? 0.68 : 0.72; g.moveTo(Math.cos(a) * R * q, Math.sin(a) * R * q); g.lineTo(Math.cos(a) * R * 0.76, Math.sin(a) * R * 0.76); } g.stroke();
      g.setLineDash([3, 4]); g.beginPath(); g.arc(0, 0, R * 0.9, 0, TAU); g.stroke(); g.setLineDash([]);
      g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.4, Math.sin(a) * R * 0.4); g.lineTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); g.stroke(); }
      g.restore();
      orb(g, cx, cy, 2, P.gold, 4);
    },
    armas(c) {
      const { g, r, P, x, by, v } = c;
      const mound = P2(); mound.moveTo(x - 15, by); mound.bezierCurveTo(x - 12, by - 6, x + 12, by - 7, x + 15, by); mound.closePath();
      const sword = (sx, a, L) => {
        g.save(); g.translate(sx, by - 3); g.rotate(a);
        const bl = poly([[-1.6, 0], [-1.6, -L], [0, -L - 3.4], [1.6, -L], [1.6, 0]]); vol(g, bl, -1.6, -L - 3.4, 3.2, L + 3.4, P.steel, { ow: 1.2 });
        g.strokeStyle = 'rgba(80,90,110,.6)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -L); g.stroke();
        const gd = rrect(-5, -1.2, 10, 2, 0.8); vol(g, gd, -5, -1.2, 10, 2, P.bronze, { ow: 1, rim: false });
        g.restore();
      };
      const spear = (sx, a) => { g.save(); g.translate(sx, by - 3); g.rotate(a); vol(g, rrect(-0.8, -38, 1.6, 38, 0.6), -0.8, -38, 1.6, 38, P.bronze, { ow: 1, rim: false }); vol(g, poly([[0, -46], [2.2, -38], [-2.2, -38]]), -2.2, -46, 4.4, 8, P.steel, { ow: 1 }); const cl = P2(); cl.moveTo(0.6, -34); cl.quadraticCurveTo(5, -31, 6, -25); cl.lineTo(4.4, -24); cl.quadraticCurveTo(3.4, -29, 0.6, -31); cl.closePath(); vol(g, cl, 0, -34, 6, 10, P.cloth, { ow: 1 }); g.restore(); };
      if (v) { spear(x + 4, 0.18); sword(x - 6, -0.3, 22); } else { sword(x - 5, -0.22, 24); sword(x + 6, 0.26, 20); spear(x, -0.04); }
      vol(g, mound, x - 15, by - 7, 30, 7, P.sand, { light: 0.15 });
    },
    escudo(c) {
      const { g, r, P, x, by } = c;
      const sh = ell(x, by - 8, 10, 8.5, -0.35); vol(g, sh, x - 10, by - 16.5, 20, 17, P.bronze, { bounce: P.acc });
      g.save(); g.clip(sh); g.strokeStyle = rgba(P.gold, 0.85); g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, by - 8, 7.8, 6.4, -0.35, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(40,20,5,.35)'; g.lineWidth = 0.4; for (let k = 0; k < 4; k++) { g.beginPath(); const sx = x - 6 + r() * 12, sy = by - 13 + r() * 9; g.moveTo(sx, sy); g.lineTo(sx + 2 + r() * 3, sy + 1 + r() * 2); g.stroke(); } g.restore();
      vol(g, ell(x, by - 8, 2.2, 2), x - 2.2, by - 10, 4.4, 4, P.bronze, { ow: 1 });
      const mound = P2(); mound.moveTo(x - 13, by); mound.bezierCurveTo(x - 9, by - 5.5, x + 9, by - 5.5, x + 13, by); mound.closePath(); vol(g, mound, x - 13, by - 5, 26, 5, P.sand, { light: 0.15 });
    },
    columnaCaida(c) {
      const { g, r, P, x, by } = c;
      contact(g, x, by, 34, 0.45);
      const seg = (x0, x1, rr) => {
        const p = P2(); p.moveTo(x0, by - 1); p.lineTo(x0 + 2, by - rr * 2 + 0.5); p.lineTo(x0 - 1, by - rr * 1.4); p.lineTo(x0 + 1.5, by - rr * 0.8); p.closePath(); p.moveTo(x0, by - 1); p.lineTo(x1, by - 1); p.lineTo(x1, by - rr * 2 - 1); p.lineTo(x0 + 2, by - rr * 2 + 0.5); p.closePath();
        const body = rrect(x0, by - rr * 2 - 1, x1 - x0, rr * 2, 1); vol(g, body, x0, by - rr * 2 - 1, x1 - x0, rr * 2, P.sand, { bounce: P.acc });
        g.save(); g.clip(body); for (let k = 1; k < 5; k++) { const yy = by - 1 - (rr * 2 * k) / 5; g.strokeStyle = 'rgba(60,30,10,.3)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); g.strokeStyle = 'rgba(255,240,210,.12)'; g.beginPath(); g.moveTo(x0, yy + 0.7); g.lineTo(x1, yy + 0.7); g.stroke(); } g.restore();
        const end = ell(x1, by - rr - 1, rr * 0.38, rr); vol(g, end, x1 - rr * 0.38, by - rr * 2 - 1, rr * 0.76, rr * 2, { hi: lift(P.sand.hi, 0.1), mid: P.sand.hi, lo: P.sand.mid }, { ow: 1.2 });
        g.fillStyle = rgba(P.gold, 0.8); g.fillRect(x0 + (x1 - x0) * 0.6, by - rr * 2 - 1, 1.4, rr * 2);
      };
      seg(x - 31, x - 3, 10); seg(x + 2, x + 28, 9);
      rock(g, r, x - 1, by, 6, 3, P.sand, null);
    },
    rocaArena(c) {
      const { g, r, P, x, by, w, h } = c;
      contact(g, x, by, w * 0.55);
      rock(g, r, x - w * 0.14, by, w * 0.66, h * 0.92, P.sand, P.acc); rock(g, r, x + w * 0.24, by, w * 0.42, h * 0.55, P.sand, P.acc);
    },
    marcas(c) {
      const { g, r, P, w, h } = c;
      g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y0 = h * (0.25 + k * 0.17), p = P2(); p.moveTo(w * 0.08, y0); p.bezierCurveTo(w * 0.35, y0 - 3 + r() * 6, w * 0.65, y0 - 3 + r() * 6, w * 0.92, y0 + (r() - 0.5) * 4); g.strokeStyle = 'rgba(60,30,10,.28)'; g.lineWidth = 1.4; g.stroke(p); g.save(); g.translate(0, -0.9); g.strokeStyle = 'rgba(255,230,190,.12)'; g.lineWidth = 0.8; g.stroke(p); g.restore(); }
    },
    piedrecitas(c) {
      const { g, r, P, w, h } = c;
      for (let k = 0; k < 6; k++) { const px = w * (0.1 + r() * 0.8), py = h * (0.35 + r() * 0.45), pr = 1 + r() * 1.6; vol(g, ell(px, py, pr, pr * 0.7), px - pr, py - pr * 0.7, pr * 2, pr * 1.4, P.sand, { ow: 0.8, oa: 0.4, rim: false }); }
    },
  };

  // ================= LOS CATÁLOGOS =================
  // Por escenario: density (cuántos obstáculos, como DENSITY de js/terrain.js), one (los mismos pesos en todo el mapa),
  // flatK (cuánta decoración plana) y sus elementos: id (también su tipo: los pesos y la regla de los grandes van por
  // tipo), draw (su dibujo), n (variantes), w × h (su recuadro, px del juego; los pies en el centro de abajo, salvo los
  // planos, en su centro), box (su caja de colisión respecto a los pies), big (no se pega a otro grande), brk (se rompe
  // con las técnicas), grass / dirt (peso en cada tipo de zona), row (en fila), flat + freq (decoración tumbada que se
  // pisa: probabilidad por casilla), sw (ancho de su sombra)
  const CAT = {
    bosque: { density: 0.36, items: [
      { id: 'arbol_luz', draw: 'arbolLuz', n: 3, w: 92, h: 128, box: [-7, -6, 7, 0], big: true, grass: 3, dirt: 0.4, sw: 54 },
      { id: 'roca_musgo', draw: 'rocaMusgo', n: 2, w: 50, h: 34, box: [-21, -12, 21, 0], brk: true, grass: 0.8, dirt: 1.3 },
      { id: 'setas', draw: 'setasFarol', n: 2, w: 28, h: 26, box: [-9, -6, 9, 0], brk: true, grass: 1.4, dirt: 0.6 },
      { id: 'monolito', draw: 'monolito', n: 1, w: 28, h: 64, box: [-10, -8, 10, 0], big: true, grass: 0.25, dirt: 0.7 },
      { id: 'tronco', draw: 'troncoCaido', n: 1, w: 60, h: 26, box: [-26, -10, 22, 0], brk: true, grass: 0.5, dirt: 0.9 },
      { id: 'flores', draw: 'flores', n: 2, w: 32, h: 18, flat: true, freq: 0.12, grass: 1, dirt: 0.25 },
      { id: 'hojas', draw: 'hojas', n: 2, w: 30, h: 16, flat: true, freq: 0.1, grass: 0.4, dirt: 1 },
      { id: 'helecho', draw: 'helecho', n: 2, w: 30, h: 22, flat: true, freq: 0.08, grass: 1, dirt: 0.4 },
    ] },
    marineford: { density: 0.3, one: true, items: [
      { id: 'farol', draw: 'farolPuerto', n: 1, w: 22, h: 68, box: [-5, -5, 5, 0], big: true, dirt: 0.6 },
      { id: 'cristal_hielo', draw: 'cristalHielo', n: 2, w: 48, h: 60, box: [-16, -10, 16, 0], big: true, dirt: 0.7 },
      { id: 'bloque_hielo', draw: 'bloqueHielo', n: 1, w: 42, h: 36, box: [-18, -12, 18, 0], brk: true, dirt: 1.1 },
      { id: 'bolardo', draw: 'bolardo', n: 1, w: 22, h: 22, box: [-7, -6, 7, 0], brk: true, dirt: 1 },
      { id: 'muro', draw: 'muroNevado', n: 1, w: 88, h: 52, box: [-41, -14, 41, 0], big: true, dirt: 0.6 },
      { id: 'barril', draw: 'barril', n: 1, w: 20, h: 26, box: [-7, -6, 7, 0], brk: true, dirt: 1 },
      { id: 'nieve', draw: 'nieve', n: 2, w: 46, h: 22, flat: true, freq: 0.12, dirt: 1 },
      { id: 'grieta_hielo', draw: 'grietasHielo', n: 2, w: 38, h: 22, flat: true, freq: 0.06, dirt: 1 },
    ] },
    namek: { density: 0.34, items: [
      { id: 'arbol_esfera', draw: 'arbolEsfera', n: 3, w: 56, h: 100, box: [-4, -5, 4, 0], big: true, grass: 2.6, dirt: 0.4, sw: 32 },
      { id: 'pilar_roca', draw: 'pilarRoca', n: 1, w: 50, h: 80, box: [-18, -12, 18, 0], big: true, grass: 0.4, dirt: 0.9 },
      { id: 'cristal', draw: 'cristalTurquesa', n: 2, w: 32, h: 36, box: [-11, -8, 11, 0], brk: true, grass: 0.8, dirt: 0.9 },
      { id: 'vaina', draw: 'vaina', n: 1, w: 74, h: 68, box: [-29, -14, 29, 0], big: true, grass: 0.22, dirt: 0.12 },
      { id: 'roca', draw: 'rocaNaranja', n: 2, w: 42, h: 28, box: [-17, -9, 17, 0], brk: true, grass: 0.6, dirt: 1.3 },
      { id: 'hierba', draw: 'hierbaAlta', n: 2, w: 26, h: 22, flat: true, freq: 0.14, grass: 1, dirt: 0.3 },
      { id: 'musgo', draw: 'musgoLuz', n: 2, w: 36, h: 18, flat: true, freq: 0.08, grass: 0.6, dirt: 1 },
    ] },
    shibuya: { density: 0.32, flatK: 1.2, items: [
      { id: 'farola', draw: 'farolaLed', n: 1, w: 40, h: 78, box: [-4, -5, 4, 0], big: true, grass: 0.8, dirt: 0.5 },
      { id: 'semaforo', draw: 'semaforo', n: 3, w: 22, h: 70, box: [-4, -5, 4, 0], big: true, grass: 0.5, dirt: 0.4 },
      { id: 'cartel', draw: 'cartelHolo', n: 2, w: 42, h: 62, box: [-15, -6, 15, 0], big: true, grass: 0.6, dirt: 0.3 },
      { id: 'maquina', draw: 'maquina', n: 2, w: 30, h: 50, box: [-12, -10, 12, 0], brk: true, grass: 0.8, dirt: 0.2 },
      { id: 'barrera', draw: 'barreraLed', n: 2, w: 42, h: 26, box: [-20, -8, 20, 0], brk: true, big: true, grass: 0.3, dirt: 1, row: { step: 1, n: [1, 3] } },
      { id: 'escombro', draw: 'escombro', n: 2, w: 56, h: 34, box: [-23, -10, 23, 0], brk: true, grass: 0.4, dirt: 1.2 },
      { id: 'cono', draw: 'conoLed', n: 1, w: 14, h: 18, box: [-5, -5, 5, 0], brk: true, grass: 0.4, dirt: 1 },
      { id: 'charco', draw: 'charcoNeon', n: 2, w: 46, h: 18, flat: true, freq: 0.08, grass: 0.6, dirt: 1 },
    ] },
    palacio: { density: 0.32, one: true, items: [
      { id: 'obelisco', draw: 'obelisco', n: 1, w: 26, h: 84, box: [-9, -8, 9, 0], big: true, dirt: 0.6 },
      { id: 'amatista', draw: 'amatista', n: 2, w: 42, h: 46, box: [-15, -9, 15, 0], brk: true, dirt: 1 },
      { id: 'brasero_violeta', draw: 'braseroVioleta', n: 1, w: 26, h: 46, box: [-8, -7, 8, 0], brk: true, dirt: 0.8 },
      { id: 'guardian', draw: 'guardian', n: 2, w: 34, h: 74, box: [-12, -10, 12, 0], big: true, dirt: 0.45 },
      { id: 'columna', draw: 'columnaRota', n: 2, w: 30, h: 46, box: [-11, -9, 11, 0], brk: true, dirt: 1 },
      { id: 'altar', draw: 'altar', n: 1, w: 50, h: 44, box: [-22, -12, 22, 0], big: true, dirt: 0.25 },
      { id: 'runas', draw: 'runas', n: 1, w: 44, h: 26, flat: true, freq: 0.06, dirt: 1 },
      { id: 'losas', draw: 'losasRotas', n: 2, w: 38, h: 20, flat: true, freq: 0.08, dirt: 1 },
    ] },
    continente: { density: 0.38, items: [
      { id: 'seta_gigante', draw: 'setaGigante', n: 2, w: 84, h: 100, box: [-8, -7, 8, 0], big: true, grass: 2.2, dirt: 0.8, sw: 44 },
      { id: 'planta', draw: 'plantaCarnivora', n: 1, w: 36, h: 44, box: [-12, -8, 12, 0], brk: true, grass: 1, dirt: 0.4 },
      { id: 'coral', draw: 'coralLuz', n: 2, w: 40, h: 46, box: [-12, -8, 12, 0], brk: true, grass: 0.9, dirt: 0.6 },
      { id: 'vainas', draw: 'vainas', n: 1, w: 32, h: 26, box: [-12, -7, 12, 0], brk: true, grass: 0.6, dirt: 1 },
      { id: 'fosil', draw: 'fosil', n: 1, w: 100, h: 56, box: [-40, -12, 36, 0], big: true, grass: 0.15, dirt: 0.6 },
      { id: 'flor', draw: 'florGigante', n: 2, w: 46, h: 30, box: [-14, -8, 14, 0], brk: true, grass: 1, dirt: 0.3 },
      { id: 'raices', draw: 'raices', n: 2, w: 48, h: 22, flat: true, freq: 0.1, grass: 0.5, dirt: 1 },
      { id: 'esporas', draw: 'esporas', n: 2, w: 34, h: 20, flat: true, freq: 0.1, grass: 1, dirt: 0.5 },
    ] },
    coliseo: { density: 0.14, one: true, flatK: 0.8, items: [
      // (el borde de la arena y su centro: los pone su generador, con estos nombres; no se reparten)
      { id: 'portico', draw: 'portico', n: 1, w: 156, h: 116, box: [-72, -16, 72, 0], big: true },
      { id: 'brasero', draw: 'brasero', n: 1, w: 30, h: 62, box: [-8, -7, 8, 0], big: true },
      { id: 'estatua', draw: 'estatua', n: 2, w: 42, h: 96, box: [-15, -10, 15, 0], big: true },
      { id: 'estandarte', draw: 'estandarte', n: 2, w: 28, h: 66, box: [-6, -5, 6, 0], big: true },
      { id: 'emblema', draw: 'emblema', n: 1, w: 170, h: 136, flat: true, freq: 0 },
      // (los de dentro)
      { id: 'armas', draw: 'armas', n: 2, w: 36, h: 52, box: [-12, -6, 12, 0], brk: true, dirt: 1 },
      { id: 'escudo', draw: 'escudo', n: 1, w: 28, h: 20, box: [-10, -6, 10, 0], brk: true, dirt: 0.8 },
      { id: 'columna_caida', draw: 'columnaCaida', n: 1, w: 66, h: 24, box: [-30, -10, 28, 0], big: true, dirt: 0.6 },
      { id: 'roca', draw: 'rocaArena', n: 2, w: 44, h: 26, box: [-18, -8, 18, 0], brk: true, dirt: 1 },
      { id: 'marcas', draw: 'marcas', n: 2, w: 52, h: 20, flat: true, freq: 0.12, dirt: 1 },
      { id: 'piedrecitas', draw: 'piedrecitas', n: 2, w: 26, h: 12, flat: true, freq: 0.12, dirt: 1 },
    ] },
  };
  // el catálogo de un escenario, con sus variantes desplegadas: [{ key, kind, draw, v, w, h, ax, ay, box, … }]
  const expanded = {};
  function catalog(id) {
    if (expanded[id]) return expanded[id];
    const C = CAT[id]; if (!C) return null;
    const items = [];
    for (const e of C.items) for (let v = 0; v < (e.n || 1); v++) items.push(Object.assign({}, e, { key: e.id + v, kind: e.id, v, ax: e.w / 2, ay: e.flat ? e.h / 2 : e.h }));
    return (expanded[id] = { density: C.density, one: !!C.one, flatK: C.flatK || 1, items });
  }
  // el dibujo de un elemento (un lienzo a PS px por px del juego, con su margen; se dibuja con suavizado)
  function element(sid, e) {
    const P = PAL[sid] || PAL.bosque;
    const cv = canvas((e.w + 2 * PAD) * PS, (e.h + 2 * PAD) * PS), g = cv.getContext('2d');
    g.setTransform(PS, 0, 0, PS, PAD * PS, PAD * PS); g.lineJoin = 'round'; g.lineCap = 'round';
    cv.k = 1 / PS; cv.ax = (e.ax + PAD) * PS; cv.ay = (e.ay + PAD) * PS; cv.smooth = true;
    const c = { g, w: e.w, h: e.h, x: e.w / 2, by: e.h, P, r: PX.rng(strHash(sid + ':' + e.key)), v: e.v };
    try { DRAW[e.draw](c); } catch (err) { if (window.console) console.warn('cristal-elementos', sid, e.key, err); }
    return cv;
  }
  CR.catalog = catalog;
  CR.element = element;
})();
