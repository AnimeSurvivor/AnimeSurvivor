/* Anime Survivor — FONDO «AURORA» DE LA PANTALLA DE INICIO (08-12-2026)
   Una prueba que pidió el usuario: un fondo nuevo para el inicio, pensado para el estilo glass (el cristal de los
   recuadros lo desenfoca y se ve a través). Va por capas, de atrás adelante:
   - Aurora (lienzo .mf-aura, pequeño: un sexto del tamaño de la ventana, estirado con suavizado, así cuesta casi nada
     y queda difuminado): una noche oscura con manchas de luz grandes que derivan despacio, cada una por su camino
     (verde azulado, azul, violeta, rosa y ámbar), dos cortinas de aurora que ondulan y, detrás del protagonista, un
     resplandor del color de su rareza que respira.
   - El sello (.sello, en index.html dentro de #hero; lo dibuja seal()): un círculo mágico de líneas finas, geométrico
     (anillos, marcas, un triángulo y un cuadrado; sin estrellas de varias puntas ni símbolos de ningún anime ni
     religión: desde la noche del 08-12-2026 sin el hexagrama ni el octograma), en tres capas que giran a distinto
     ritmo con CSS (la tarjeta gráfica, sin volver a pintar). Va detrás del marco del protagonista y se mueve con él.
   - Chispas y luces (lienzo .mf-sparks, a la resolución de la pantalla): chispas que suben y parpadean y luces
     desenfocadas grandes que flotan, cada una a su profundidad: con el ratón, las cercanas se desplazan más
     (paralaje), y las manchas de la aurora también, un poco.
   - Grano (.mf-grain, css/glass.css): una textura de ruido muy suave encima, para que los degradados no hagan bandas.
   Se pinta en cada fotograma del menú (frame, desde uiFrame en js/ui.js). Quieto (still): con el fondo en pausa (botón
   de la barra superior), con la Colección abierta o mientras se abre una caja, no avanza (se pinta una vez) y el sello
   deja de girar (body.fondo-still). El fondo de antes (el mapa pixel art con personajes paseando) se puede elegir en
   Ajustes → Gráficos → Fondo del inicio (settings.menuBg: 'aurora' o 'mundo'). */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  const TAU = Math.PI * 2;
  let root = null, aura = null, ax = null, sparks = null, sx = null;
  let t = 0, W = 0, H = 0, dpr = 1, aw = 0, ah = 0;
  let lo = null, lx = null, lw = 0, lh = 0, auraAcc = 0; const AW = () => aw, AH = () => ah; // (Pixel Glass: el lienzo pequeño de la aurora)
  const mouse = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 }; // dónde está el ratón (0-1) y hacia dónde va, suavizado
  let heroCol = [224, 56, 62], heroAt = null, heroCheck = 0; // el color de la rareza del protagonista y dónde está
  // manchas de luz: color, tamaño (respecto al lado mayor), centro y cuánto se aleja de él en cada eje, con sus ritmos
  const BLOBS = [
    { c: [46, 140, 120], a: 0.55, r: 0.62, x: 0.18, y: 0.30, dx: 0.16, dy: 0.12, fx: 0.031, fy: 0.023, p: 0.0 },
    { c: [42, 92, 170], a: 0.45, r: 0.55, x: 0.82, y: 0.22, dx: 0.14, dy: 0.10, fx: 0.019, fy: 0.027, p: 1.7 },
    { c: [104, 66, 184], a: 0.50, r: 0.58, x: 0.70, y: 0.78, dx: 0.18, dy: 0.10, fx: 0.025, fy: 0.017, p: 3.1 },
    { c: [176, 70, 128], a: 0.32, r: 0.45, x: 0.30, y: 0.85, dx: 0.15, dy: 0.08, fx: 0.022, fy: 0.029, p: 4.4 },
    { c: [201, 138, 50], a: 0.30, r: 0.38, x: 0.95, y: 0.60, dx: 0.10, dy: 0.16, fx: 0.016, fy: 0.021, p: 2.3 },
    { c: [40, 160, 150], a: 0.30, r: 0.40, x: 0.45, y: 0.05, dx: 0.20, dy: 0.06, fx: 0.027, fy: 0.033, p: 5.2 },
  ];
  // cortinas de aurora: altura de su borde (0-1), grosor, color, transparencia y sus ondas
  const RIBBONS = [
    { y: 0.28, th: 0.22, c: [80, 210, 170], a: 0.20, k1: 2.2, s1: 0.11, k2: 5.1, s2: -0.07, amp: 0.07, p: 0.4 },
    { y: 0.20, th: 0.16, c: [130, 110, 230], a: 0.16, k1: 1.6, s1: -0.08, k2: 4.3, s2: 0.12, amp: 0.06, p: 2.6 },
  ];
  let parts = [], bokeh = [], spark = null, disc = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // dibujos que se reutilizan: una chispa (punto con resplandor) y una luz desenfocada (disco suave con el borde algo
  // más claro), en blanco: se tiñen al pintar con la transparencia y el modo «lighter»… o con su propio lienzo de color
  function sprite(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
  function tinted(base, rgb) {
    const c = document.createElement('canvas'); c.width = base.width; c.height = base.height;
    const g = c.getContext('2d'); g.drawImage(base, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  // (la primera, el azul claro del acento de la web, --acc-ink en css/glass.css: desde la noche del 08-12-2026; antes, su
  // verde azulado, 166,227,209. Las luces y las cortinas de la aurora conservan sus colores)
  const SPARK_COLS = ['143,192,234', '242,207,106', '255,255,255', '150,190,255'];
  const BOKEH_COLS = ['120,220,190', '150,130,240', '242,190,110', '255,255,255'];
  let sparkT = {}, discT = {};
  function makeSprites() {
    spark = sprite(32, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.85)'); r.addColorStop(0.42, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
    disc = sprite(128, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(0.72, 'rgba(255,255,255,.62)'); r.addColorStop(0.86, 'rgba(255,255,255,.9)'); r.addColorStop(0.93, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
    for (const c of SPARK_COLS) sparkT[c] = tinted(spark, c);
    for (const c of BOKEH_COLS) discT[c] = tinted(disc, c);
  }
  function newPart(p, fromBottom) {
    p.z = rnd(0.35, 1); // profundidad: 1, cerca (más grande, rápida y con más paralaje)
    p.x = Math.random(); p.y = fromBottom ? 1.05 + Math.random() * 0.1 : Math.random();
    p.vy = rnd(0.018, 0.05) * p.z; p.ph = rnd(0, TAU); p.sw = rnd(0.004, 0.014); p.fs = rnd(0.4, 1.2);
    p.s = rnd(5, 11) * p.z; p.c = SPARK_COLS[Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? 1 : Math.random() < 0.6 ? 2 : 3];
    p.tw = rnd(1.5, 4); p.a = rnd(0.45, 0.95);
    return p;
  }
  function newBokeh(b) {
    b.z = rnd(0.25, 0.8); b.x = Math.random(); b.y = Math.random();
    b.r = rnd(30, 110) * (0.6 + b.z * 0.6); b.vx = rnd(-0.004, 0.004); b.vy = rnd(-0.006, 0.002);
    b.c = BOKEH_COLS[Math.floor(Math.random() * BOKEH_COLS.length)]; b.a = rnd(0.035, 0.085); b.ph = rnd(0, TAU);
    return b;
  }
  // el sello: tres capas de SVG (fuera, en medio y dentro), cada una gira por su cuenta (css/glass.css)
  function seal() {
    const ring = (r, w, o, dash) => `<circle r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${o}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    const pt = (r, a) => [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)];
    const poly = (r, n, rot, w, o) => `<polygon points="${Array.from({ length: n }, (_, i) => pt(r, rot + (i * TAU) / n).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`;
    let ticks = '';
    for (let i = 0; i < 120; i++) { const a = (i * TAU) / 120, big = i % 5 === 0, [x1, y1] = pt(big ? 428 : 440, a), [x2, y2] = pt(big ? 458 : 452, a); ticks += `M${x1} ${y1}L${x2} ${y2}`; }
    let dots = '';
    for (let i = 0; i < 24; i++) { const [x, y] = pt(478, (i * TAU) / 24 + TAU / 48); dots += `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.2 : 4}" fill="currentColor" opacity=".55"/>`; }
    let beads = '';
    for (let i = 0; i < 12; i++) { const [x, y] = pt(345, (i * TAU) / 12); beads += `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".6"/>`; }
    for (let i = 0; i < 6; i++) { const [x, y] = pt(400, -Math.PI / 2 + (i * TAU) / 6); beads += `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".7"/><circle cx="${x}" cy="${y}" r="4" fill="currentColor" opacity=".7"/>`; }
    let spokes = '';
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, [x1, y1] = pt(66, a), [x2, y2] = pt(118, a); spokes += `M${x1} ${y1}L${x2} ${y2}`; }
    const svg = (cls, body) => `<svg class="sl ${cls}" viewBox="-500 -500 1000 1000" aria-hidden="true">${body}</svg>`;
    return svg('sl-out', ring(492, 1.2, 0.5) + ring(470, 2.4, 0.55, '2 11') + `<path d="${ticks}" stroke="currentColor" stroke-width="1.3" opacity=".55"/>` + dots + ring(418, 1, 0.45))
      + svg('sl-mid', poly(400, 3, -Math.PI / 2, 1.4, 0.55) + ring(400, 1, 0.35) + ring(300, 1.2, 0.5) + ring(288, 2, 0.4, '16 9') + beads)
      + svg('sl-in', ring(205, 1.6, 0.7) + poly(205, 4, Math.PI / 4, 1.2, 0.55) + ring(122, 1.2, 0.6) + ring(62, 2, 0.6, '5 7') + `<path d="${spokes}" stroke="currentColor" stroke-width="1.2" opacity=".55"/>` + ring(16, 1.6, 0.8));
  }
  function init() {
    root = document.getElementById('menu-fondo'); if (!root) return false;
    aura = root.querySelector('.mf-aura'); sparks = root.querySelector('.mf-sparks');
    ax = aura.getContext('2d', PIX ? { willReadFrequently: true } : undefined); sx = sparks.getContext('2d');
    if (PIX) { lo = document.createElement('canvas'); lx = lo.getContext('2d', { willReadFrequently: true }); }
    if (PIX) sx.imageSmoothingEnabled = false;
    makeSprites();
    parts = Array.from({ length: 70 }, () => newPart({}, false));
    bokeh = Array.from({ length: 16 }, () => newBokeh({}));
    for (const el of document.querySelectorAll('.sello')) if (!el.firstChild) el.innerHTML = seal();
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / Math.max(1, window.innerWidth); mouse.ty = e.clientY / Math.max(1, window.innerHeight); } }, { passive: true });
    return true;
  }
  // Pixel Glass (13-12-2026, a petición: «aplica este estilo Pixel Glass a toda la web»; js/pixelglass.js): el fondo,
  // en píxeles de 3 px. La aurora, a un tercio del tamaño de la ventana (antes, un sexto con suavizado) y estirada sin
  // suavizar (css/pixelglass.css), con un tramado ordenado (Bayer) que la deja en pocos tonos, como un cielo de pixel
  // art; y las chispas y las luces, en otro lienzo de un tercio: cruces de píxeles y discos pixelados
  const PIX = !!(SS.PG);
  const PU = PIX ? SS.PG.U : 1;
  function size() {
    const w = window.innerWidth, h = window.innerHeight, d = PIX ? 1 / PU : Math.min(1.5, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    // (con Pixel Glass, el lienzo mide un 4 % más que la ventana, como su caja: ver #menu-fondo .mf-aura)
    aw = Math.max(32, Math.ceil(PIX ? (W * 1.04) / PU : W / 6)); ah = Math.max(24, Math.ceil(PIX ? (H * 1.04) / PU : H / 6));
    aura.width = aw; aura.height = ah;
    // (con Pixel Glass, el dibujo, en otro lienzo 3 veces más pequeño, que luego se estira y se trama: así cuesta poco)
    if (PIX) { lw = Math.max(16, Math.ceil(aw / 3)); lh = Math.max(12, Math.ceil(ah / 3)); lo.width = lw; lo.height = lh; }
    sparks.width = Math.round(W * dpr); sparks.height = Math.round(H * dpr);
  }
  // el tramado: cada canal, a escalones de DQ, con el umbral de la matriz de Bayer de su celda (8 x 8); en una tabla
  // (LUT: para cada celda de la matriz y cada valor, el valor ya tramado), que sale mucho más barato que calcularlo
  const DQ = 13, LUT = (() => {
    const m = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
    const L = new Uint8ClampedArray(64 * 256);
    for (let c = 0; c < 64; c++) { const o = ((m[c] + 0.5) / 64 - 0.5) * DQ; for (let v = 0; v < 256; v++) L[(c << 8) | v] = Math.round((v + o) / DQ) * DQ; }
    return L;
  })();
  function dither() {
    const img = ax.getImageData(0, 0, aw, ah), d = img.data;
    for (let y = 0, i = 0; y < ah; y++) {
      const row = (y & 7) << 3;
      for (let x = 0; x < aw; x++, i += 4) {
        const c = (row | (x & 7)) << 8;
        d[i] = LUT[c | d[i]]; d[i + 1] = LUT[c | d[i + 1]]; d[i + 2] = LUT[c | d[i + 2]];
      }
    }
    ax.putImageData(img, 0, 0);
  }
  // el color y el sitio del protagonista (cada medio segundo: su rareza puede cambiar al elegir otro, y la columna se
  // desliza al abrir una pantalla)
  function readHero() {
    const fr = document.querySelector('#hero-card .frame');
    if (!fr || !fr.offsetWidth) { heroAt = null; return; }
    const r = fr.getBoundingClientRect(); heroAt = [(r.left + r.right) / 2 / W, (r.top + r.bottom) / 2 / H];
    const v = getComputedStyle(fr).getPropertyValue('--fx').trim(), m = /^#?([0-9a-f]{6})$/i.exec(v);
    if (m) { const n = parseInt(m[1], 16); heroCol = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  }
  function drawAura() {
    const g = PIX ? lx : ax, aw = PIX ? lw : AW(), ah = PIX ? lh : AH(), M = Math.max(aw, ah), px = (mouse.x - 0.5) * 0.04, py = (mouse.y - 0.5) * 0.03;
    g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    const base = g.createRadialGradient(aw * 0.5, ah * 0.42, 0, aw * 0.5, ah * 0.5, M * 0.8);
    base.addColorStop(0, '#141b20'); base.addColorStop(0.55, '#0c1114'); base.addColorStop(1, '#06080a');
    g.fillStyle = base; g.fillRect(0, 0, aw, ah);
    g.globalCompositeOperation = 'screen';
    for (const b of BLOBS) {
      const x = (b.x + Math.sin(t * b.fx * TAU + b.p) * b.dx - px) * aw, y = (b.y + Math.cos(t * b.fy * TAU + b.p * 1.3) * b.dy - py) * ah;
      const r = b.r * M * (0.92 + 0.08 * Math.sin(t * 0.13 + b.p));
      const gr = g.createRadialGradient(x, y, 0, x, y, r), c = b.c.join(',');
      gr.addColorStop(0, `rgba(${c},${b.a})`); gr.addColorStop(0.45, `rgba(${c},${b.a * 0.42})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, aw, ah);
    }
    // el resplandor del protagonista, que respira
    if (heroAt) {
      const x = heroAt[0] * aw, y = heroAt[1] * ah, r = M * (0.3 + 0.03 * Math.sin(t * 0.9)), c = heroCol.join(',');
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${c},0.42)`); gr.addColorStop(0.5, `rgba(${c},0.14)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, aw, ah);
    }
    // cortinas de aurora: una franja ondulada con su luz más fuerte en el borde de arriba, que se apaga hacia abajo
    g.filter = PIX ? 'blur(1.3px)' : 'blur(2px)';
    for (const rb of RIBBONS) {
      const top = [], N = 28;
      for (let i = 0; i <= N; i++) {
        const u = i / N, w = Math.sin(u * rb.k1 * TAU * 0.5 + t * rb.s1 * TAU + rb.p) * 0.6 + Math.sin(u * rb.k2 * TAU * 0.5 + t * rb.s2 * TAU) * 0.4;
        top.push([u * aw, (rb.y + w * rb.amp - py) * ah]);
      }
      const th = rb.th * ah, c = rb.c.join(',');
      const lg = g.createLinearGradient(0, (rb.y - rb.amp) * ah, 0, (rb.y + rb.amp) * ah + th);
      lg.addColorStop(0, `rgba(${c},0)`); lg.addColorStop(0.18, `rgba(${c},${rb.a})`); lg.addColorStop(0.55, `rgba(${c},${rb.a * 0.35})`); lg.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = lg; g.beginPath(); g.moveTo(top[0][0], top[0][1] - 2);
      for (const [x, y] of top) g.lineTo(x, y);
      for (let i = top.length - 1; i >= 0; i--) g.lineTo(top[i][0], top[i][1] + th * (0.75 + 0.25 * Math.sin(i * 0.7 + t * 0.6)));
      g.closePath(); g.fill();
    }
    g.filter = 'none'; g.globalCompositeOperation = 'source-over';
    if (PIX) { ax.imageSmoothingEnabled = true; ax.drawImage(lo, 0, 0, AW(), AH()); dither(); }
  }
  // (Pixel Glass) una chispa: una cruz de píxeles (las cercanas, con los brazos más largos) con el centro más claro
  function pxSpark(g, x, y, s, a, c) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = `rgb(${c})`;
    g.globalAlpha = a; g.fillRect(x, y, 1, 1);
    g.globalAlpha = a * 0.5; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
    if (s > 2.4) { g.globalAlpha = a * 0.22; g.fillRect(x - 2, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x, y - 2, 1, 1); g.fillRect(x, y + 2, 1, 1); }
  }
  function drawSparks(dt) {
    const g = sx, w = sparks.width, h = sparks.height, k = dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter';
    const mx = (mouse.x - 0.5), my = (mouse.y - 0.5);
    for (const b of bokeh) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -0.2) b.x = 1.2; if (b.x > 1.2) b.x = -0.2; if (b.y < -0.2) b.y = 1.2; if (b.y > 1.2) b.y = -0.2;
      const x = (b.x - mx * 0.05 * b.z) * w, y = (b.y - my * 0.04 * b.z) * h, r = b.r * k;
      g.globalAlpha = b.a * (0.75 + 0.25 * Math.sin(t * 0.5 + b.ph));
      g.drawImage(discT[b.c], x - r, y - r, r * 2, r * 2);
    }
    for (const p of parts) {
      p.y -= p.vy * dt; p.ph += p.fs * dt;
      if (p.y < -0.05) newPart(p, true);
      const x = (p.x + Math.sin(p.ph) * p.sw - mx * 0.03 * p.z) * w, y = (p.y - my * 0.025 * p.z) * h, s = p.s * k;
      // (aparecen al subir desde abajo y se apagan al acercarse arriba; y parpadean)
      const life = Math.min(1, (1.05 - p.y) * 4) * Math.min(1, p.y * 3);
      const al = Math.max(0, p.a * life * (0.6 + 0.4 * Math.sin(t * p.tw + p.ph * 2)));
      if (PIX) { pxSpark(g, x, y, s, al, p.c); continue; }
      g.globalAlpha = al;
      g.drawImage(sparkT[p.c], x - s, y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  // un fotograma: dt, lo que ha pasado (s); still: quieto (no avanza; solo se pinta si hace falta, force)
  function frame(dt, still, force) {
    if (!root && !init()) return;
    if (root.classList.contains('hidden') || !root.offsetWidth) return;
    document.body.classList.toggle('fondo-still', !!still);
    const resized = (() => { const w0 = W, h0 = H; size(); return w0 !== W || h0 !== H; })();
    if (still && !force && !resized) return;
    if (still) dt = 0;
    t += dt;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.5); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.5);
    heroCheck -= dt; if (heroCheck <= 0 || force || resized) { heroCheck = 0.5; readHero(); }
    // (con Pixel Glass, la aurora, a 30 fotogramas por segundo: se mueve despacio y el tramado cuesta algo más)
    auraAcc += dt;
    if (!PIX || still || force || resized || auraAcc >= 1 / 31) { auraAcc = 0; drawAura(); }
    drawSparks(dt);
  }
  SS.Fondo = { frame, init };
})();
